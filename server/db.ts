import { eq, desc, and, gte, lte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  futuresPrices, 
  fundamentalFactors, 
  pricePredictions, 
  priceAnomalies, 
  tradingAdvices,
  FuturesPrice,
  FundamentalFactor,
  PricePrediction,
  PriceAnomaly,
  TradingAdvice
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ===== Futures Prices Queries =====

/**
 * Get latest price for a specific contract
 */
export async function getLatestPrice(contractCode: string): Promise<FuturesPrice | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(futuresPrices)
    .where(eq(futuresPrices.contractCode, contractCode))
    .orderBy(desc(futuresPrices.tradingDate))
    .limit(1);

  return result[0];
}

/**
 * Get historical prices for a contract within a date range
 */
export async function getHistoricalPrices(
  contractCode: string,
  startDate: Date,
  endDate: Date
): Promise<FuturesPrice[]> {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(futuresPrices)
    .where(
      and(
        eq(futuresPrices.contractCode, contractCode),
        gte(futuresPrices.tradingDate, startDate),
        lte(futuresPrices.tradingDate, endDate)
      )
    )
    .orderBy(desc(futuresPrices.tradingDate));
}

/**
 * Get all active contracts with their latest prices
 */
export async function getAllActiveContracts(): Promise<FuturesPrice[]> {
  const db = await getDb();
  if (!db) return [];

  // Get latest price for each contract
  const result = await db
    .select()
    .from(futuresPrices)
    .where(
      sql`${futuresPrices.tradingDate} = (
        SELECT MAX(${futuresPrices.tradingDate}) 
        FROM ${futuresPrices} AS fp2 
        WHERE fp2.contract_code = ${futuresPrices.contractCode}
      )`
    )
    .orderBy(futuresPrices.contractCode);

  return result;
}

// ===== Fundamental Factors Queries =====

/**
 * Get fundamental factors by type and date range
 */
export async function getFundamentalFactors(
  factorType?: string,
  startDate?: Date,
  endDate?: Date
): Promise<FundamentalFactor[]> {
  const db = await getDb();
  if (!db) return [];

  const conditions = [];
  if (factorType) {
    conditions.push(eq(fundamentalFactors.factorType, factorType));
  }
  if (startDate) {
    conditions.push(gte(fundamentalFactors.recordDate, startDate));
  }
  if (endDate) {
    conditions.push(lte(fundamentalFactors.recordDate, endDate));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  return await db
    .select()
    .from(fundamentalFactors)
    .where(whereClause)
    .orderBy(desc(fundamentalFactors.recordDate));
}

// ===== Price Predictions Queries =====

/**
 * Get latest prediction for a contract
 */
export async function getLatestPrediction(contractCode: string): Promise<PricePrediction | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(pricePredictions)
    .where(eq(pricePredictions.contractCode, contractCode))
    .orderBy(desc(pricePredictions.predictionDate))
    .limit(1);

  return result[0];
}

/**
 * Get predictions for a contract within a date range
 */
export async function getPredictions(
  contractCode: string,
  startDate?: Date,
  endDate?: Date
): Promise<PricePrediction[]> {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(pricePredictions.contractCode, contractCode)];
  if (startDate) {
    conditions.push(gte(pricePredictions.targetDate, startDate));
  }
  if (endDate) {
    conditions.push(lte(pricePredictions.targetDate, endDate));
  }

  return await db
    .select()
    .from(pricePredictions)
    .where(and(...conditions))
    .orderBy(desc(pricePredictions.predictionDate));
}

// ===== Price Anomalies Queries =====

/**
 * Get recent anomalies for a contract
 */
export async function getRecentAnomalies(
  contractCode?: string,
  limit: number = 10
): Promise<PriceAnomaly[]> {
  const db = await getDb();
  if (!db) return [];

  const whereClause = contractCode 
    ? eq(priceAnomalies.contractCode, contractCode)
    : undefined;

  return await db
    .select()
    .from(priceAnomalies)
    .where(whereClause)
    .orderBy(desc(priceAnomalies.detectedAt))
    .limit(limit);
}

/**
 * Get unresolved anomalies
 */
export async function getUnresolvedAnomalies(): Promise<PriceAnomaly[]> {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(priceAnomalies)
    .where(eq(priceAnomalies.resolved, false))
    .orderBy(desc(priceAnomalies.detectedAt));
}

// ===== Trading Advices Queries =====

/**
 * Get latest trading advice for a contract
 */
export async function getLatestAdvice(contractCode: string): Promise<TradingAdvice | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(tradingAdvices)
    .where(
      and(
        eq(tradingAdvices.contractCode, contractCode),
        eq(tradingAdvices.status, 'active')
      )
    )
    .orderBy(desc(tradingAdvices.adviceDate))
    .limit(1);

  return result[0];
}

/**
 * Get active trading advices
 */
export async function getActiveAdvices(): Promise<TradingAdvice[]> {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(tradingAdvices)
    .where(eq(tradingAdvices.status, 'active'))
    .orderBy(desc(tradingAdvices.adviceDate));
}
