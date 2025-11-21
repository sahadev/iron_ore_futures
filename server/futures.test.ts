import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import * as db from "./db";

// Create a mock context for testing
function createTestContext(): TrpcContext {
  return {
    user: undefined,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("Futures API", () => {
  const ctx = createTestContext();
  const caller = appRouter.createCaller(ctx);

  it("should get latest price for a contract", async () => {
    const result = await caller.futures.getLatestPrice({ contractCode: "I2601" });
    
    expect(result).toBeDefined();
    if (result) {
      expect(result.contractCode).toBe("I2601");
      expect(result.closePrice).toBeTypeOf("number");
      expect(result.volume).toBeTypeOf("number");
      expect(result.openInterest).toBeTypeOf("number");
    }
  });

  it("should get all active contracts", async () => {
    const result = await caller.futures.getAllActiveContracts();
    
    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0]).toHaveProperty("contractCode");
      expect(result[0]).toHaveProperty("closePrice");
    }
  });

  it("should get historical prices for a date range", async () => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);

    const result = await caller.futures.getHistoricalPrices({
      contractCode: "I2601",
      startDate,
      endDate,
    });

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("Fundamental Factors API", () => {
  const ctx = createTestContext();
  const caller = appRouter.createCaller(ctx);

  it("should get fundamental factors", async () => {
    const result = await caller.fundamental.getFactors({});
    
    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0]).toHaveProperty("factorType");
      expect(result[0]).toHaveProperty("factorName");
      expect(result[0]).toHaveProperty("factorValue");
    }
  });

  it("should filter factors by type", async () => {
    const result = await caller.fundamental.getFactors({
      factorType: "supply_demand",
    });

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0].factorType).toBe("supply_demand");
    }
  });
});

describe("Price Predictions API", () => {
  const ctx = createTestContext();
  const caller = appRouter.createCaller(ctx);

  it("should get latest prediction for a contract", async () => {
    const result = await caller.prediction.getLatestPrediction({ contractCode: "I2601" });
    
    if (result) {
      expect(result.contractCode).toBe("I2601");
      expect(result.predictedPrice).toBeTypeOf("number");
      expect(result.confidenceLevel).toBeTypeOf("number");
      expect(result.modelType).toBeTypeOf("string");
    }
  });

  it("should get predictions for a contract", async () => {
    const result = await caller.prediction.getPredictions({
      contractCode: "I2601",
    });

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("Price Anomalies API", () => {
  const ctx = createTestContext();
  const caller = appRouter.createCaller(ctx);

  it("should get recent anomalies", async () => {
    const result = await caller.anomaly.getRecentAnomalies({ limit: 5 });
    
    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0]).toHaveProperty("anomalyType");
      expect(result[0]).toHaveProperty("severity");
      expect(result[0]).toHaveProperty("contractCode");
    }
  });

  it("should get unresolved anomalies", async () => {
    const result = await caller.anomaly.getUnresolvedAnomalies();
    
    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0].resolved).toBe(false);
    }
  });
});

describe("Trading Advices API", () => {
  const ctx = createTestContext();
  const caller = appRouter.createCaller(ctx);

  it("should get latest advice for a contract", async () => {
    const result = await caller.advice.getLatestAdvice({ contractCode: "I2601" });
    
    if (result) {
      expect(result.contractCode).toBe("I2601");
      expect(result.adviceType).toMatch(/buy|sell|hold/);
      expect(result.riskLevel).toMatch(/high|medium|low/);
      expect(result.status).toBe("active");
    }
  });

  it("should get active advices", async () => {
    const result = await caller.advice.getActiveAdvices();
    
    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0].status).toBe("active");
      expect(result[0]).toHaveProperty("adviceType");
      expect(result[0]).toHaveProperty("reasoning");
    }
  });
});
