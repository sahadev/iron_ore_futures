import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * 期货价格数据表 - 存储铁矿石期货的历史和实时价格数据
 */
export const futuresPrices = mysqlTable("futures_prices", {
  id: int("id").autoincrement().primaryKey(),
  contractCode: varchar("contract_code", { length: 32 }).notNull(), // 合约代码，如 I2601
  tradingDate: timestamp("trading_date").notNull(), // 交易日期
  openPrice: int("open_price").notNull(), // 开盘价（以分为单位，避免小数）
  highPrice: int("high_price").notNull(), // 最高价
  lowPrice: int("low_price").notNull(), // 最低价
  closePrice: int("close_price").notNull(), // 收盘价
  settlePrice: int("settle_price").notNull(), // 结算价
  volume: int("volume").notNull(), // 成交量（手）
  openInterest: int("open_interest").notNull(), // 持仓量（手）
  turnover: int("turnover").notNull(), // 成交额（元）
  priceChange: int("price_change").notNull(), // 涨跌额
  priceChangePercent: int("price_change_percent").notNull(), // 涨跌幅（百分比*100）
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type FuturesPrice = typeof futuresPrices.$inferSelect;
export type InsertFuturesPrice = typeof futuresPrices.$inferInsert;

/**
 * 基本面因素数据表 - 存储影响铁矿石价格的各类基本面数据
 */
export const fundamentalFactors = mysqlTable("fundamental_factors", {
  id: int("id").autoincrement().primaryKey(),
  recordDate: timestamp("record_date").notNull(), // 记录日期
  factorType: varchar("factor_type", { length: 64 }).notNull(), // 因素类型：supply_demand, macro_economy, policy, foreign_futures, spot_price
  factorName: varchar("factor_name", { length: 128 }).notNull(), // 因素名称
  factorValue: varchar("factor_value", { length: 512 }).notNull(), // 因素值（可以是数值或文本）
  unit: varchar("unit", { length: 32 }), // 单位
  impact: varchar("impact", { length: 32 }), // 影响程度：high, medium, low
  description: text("description"), // 描述
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type FundamentalFactor = typeof fundamentalFactors.$inferSelect;
export type InsertFundamentalFactor = typeof fundamentalFactors.$inferInsert;

/**
 * 价格预测结果表 - 存储AI模型的价格预测结果
 */
export const pricePredictions = mysqlTable("price_predictions", {
  id: int("id").autoincrement().primaryKey(),
  predictionDate: timestamp("prediction_date").notNull(), // 预测生成日期
  targetDate: timestamp("target_date").notNull(), // 预测目标日期
  contractCode: varchar("contract_code", { length: 32 }).notNull(), // 合约代码
  predictedPrice: int("predicted_price").notNull(), // 预测价格（以分为单位）
  confidenceLevel: int("confidence_level").notNull(), // 置信度（百分比*100）
  modelType: varchar("model_type", { length: 64 }).notNull(), // 模型类型：transformer, lstm, etc
  mae: int("mae"), // 平均绝对误差（MAE）*100
  rmse: int("rmse"), // 均方根误差（RMSE）*100
  actualPrice: int("actual_price"), // 实际价格（回测用）
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PricePrediction = typeof pricePredictions.$inferSelect;
export type InsertPricePrediction = typeof pricePredictions.$inferInsert;

/**
 * 价格异常监测记录表 - 存储价格异常波动的监测记录
 */
export const priceAnomalies = mysqlTable("price_anomalies", {
  id: int("id").autoincrement().primaryKey(),
  detectedAt: timestamp("detected_at").notNull(), // 检测时间
  contractCode: varchar("contract_code", { length: 32 }).notNull(), // 合约代码
  anomalyType: varchar("anomaly_type", { length: 64 }).notNull(), // 异常类型：sudden_jump, sudden_drop, abnormal_volatility
  severity: varchar("severity", { length: 32 }).notNull(), // 严重程度：high, medium, low
  priceAtDetection: int("price_at_detection").notNull(), // 检测时价格
  changePercent: int("change_percent").notNull(), // 变化幅度（百分比*100）
  possibleCause: text("possible_cause"), // 可能原因
  relatedFactors: text("related_factors"), // 相关因素（JSON格式）
  resolved: boolean("resolved").default(false).notNull(), // 是否已解决
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type PriceAnomaly = typeof priceAnomalies.$inferSelect;
export type InsertPriceAnomaly = typeof priceAnomalies.$inferInsert;

/**
 * 交易建议表 - 存储基于分析的交易指导建议
 */
export const tradingAdvices = mysqlTable("trading_advices", {
  id: int("id").autoincrement().primaryKey(),
  adviceDate: timestamp("advice_date").notNull(), // 建议生成日期
  contractCode: varchar("contract_code", { length: 32 }).notNull(), // 合约代码
  adviceType: varchar("advice_type", { length: 32 }).notNull(), // 建议类型：buy, sell, hold
  targetPrice: int("target_price"), // 目标价格
  stopLoss: int("stop_loss"), // 止损价格
  takeProfit: int("take_profit"), // 止盈价格
  riskLevel: varchar("risk_level", { length: 32 }).notNull(), // 风险等级：high, medium, low
  confidence: int("confidence").notNull(), // 置信度（百分比*100）
  reasoning: text("reasoning").notNull(), // 建议理由
  validUntil: timestamp("valid_until"), // 有效期至
  status: varchar("status", { length: 32 }).default("active").notNull(), // 状态：active, expired, executed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type TradingAdvice = typeof tradingAdvices.$inferSelect;
export type InsertTradingAdvice = typeof tradingAdvices.$inferInsert;
