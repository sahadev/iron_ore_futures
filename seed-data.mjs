import mysql from "mysql2/promise";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("DATABASE_URL environment variable is required");
  process.exit(1);
}

const connection = await mysql.createConnection(DATABASE_URL);

console.log("Starting data seeding...");

// Helper function to generate dates
function getDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

// Helper to format date for MySQL
function formatDate(date) {
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

// Seed futures prices data
console.log("Seeding futures prices...");
const contracts = ["I2601", "I2605", "I2603", "I2609"];
const basePrice = 78550; // 785.50 in cents

for (const contractCode of contracts) {
  let price = basePrice + Math.floor(Math.random() * 5000) - 2500;
  
  for (let i = 60; i >= 0; i--) {
    const tradingDate = formatDate(getDaysAgo(i));
    const priceChange = Math.floor(Math.random() * 600) - 300;
    price += priceChange;
    
    const openPrice = price + Math.floor(Math.random() * 200) - 100;
    const closePrice = price;
    const highPrice = Math.max(openPrice, closePrice) + Math.floor(Math.random() * 150);
    const lowPrice = Math.min(openPrice, closePrice) - Math.floor(Math.random() * 150);
    const settlePrice = Math.floor((openPrice + closePrice) / 2);
    
    await connection.execute(
      `INSERT INTO futures_prices (contract_code, trading_date, open_price, high_price, low_price, close_price, settle_price, volume, open_interest, turnover, price_change, price_change_percent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        contractCode,
        tradingDate,
        openPrice,
        highPrice,
        lowPrice,
        closePrice,
        settlePrice,
        Math.floor(Math.random() * 300000) + 100000,
        Math.floor(Math.random() * 500000) + 300000,
        Math.floor(Math.random() * 500000000) + 100000000,
        priceChange,
        Math.floor((priceChange / price) * 10000)
      ]
    );
  }
}

// Seed fundamental factors
console.log("Seeding fundamental factors...");
const factorData = [
  {
    type: "supply_demand",
    name: "港口库存",
    value: "1.2亿吨",
    unit: "吨",
    impact: "high",
    description: "当前港口库存1.2亿吨，较上月增加5%，库存压力较大"
  },
  {
    type: "supply_demand",
    name: "钢厂开工率",
    value: "75%",
    unit: "%",
    impact: "medium",
    description: "钢厂开工率维持在75%左右，需求相对稳定"
  },
  {
    type: "macro_economy",
    name: "基建投资",
    value: "增长8.5%",
    unit: "%",
    impact: "high",
    description: "政府加大基建投资力度，预计拉动钢材需求"
  },
  {
    type: "macro_economy",
    name: "房地产投资",
    value: "下降3.2%",
    unit: "%",
    impact: "high",
    description: "房地产市场持续低迷，钢材需求疲软"
  },
  {
    type: "policy",
    name: "环保限产政策",
    value: "趋严",
    unit: "",
    impact: "medium",
    description: "环保限产政策趋严，影响钢厂生产"
  },
  {
    type: "foreign_futures",
    name: "新加坡铁矿石期货",
    value: "82.5美元/吨",
    unit: "美元/吨",
    impact: "medium",
    description: "新加坡铁矿石期货价格走势对国内市场有一定影响"
  },
  {
    type: "spot_price",
    name: "青岛港现货价",
    value: "790元/吨",
    unit: "元/吨",
    impact: "high",
    description: "青岛港现货价格相对稳定，略高于期货价格"
  }
];

for (let i = 30; i >= 0; i--) {
  const recordDate = formatDate(getDaysAgo(i));
  for (const factor of factorData) {
    await connection.execute(
      `INSERT INTO fundamental_factors (record_date, factor_type, factor_name, factor_value, unit, impact, description)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [recordDate, factor.type, factor.name, factor.value, factor.unit, factor.impact, factor.description]
    );
  }
}

// Seed price predictions
console.log("Seeding price predictions...");
for (const contractCode of contracts) {
  for (let i = 30; i >= 0; i--) {
    const predictionDate = formatDate(getDaysAgo(i));
    const targetDate = formatDate(getDaysAgo(i - 7));
    
    await connection.execute(
      `INSERT INTO price_predictions (prediction_date, target_date, contract_code, predicted_price, confidence_level, model_type, mae, rmse, actual_price)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        predictionDate,
        targetDate,
        contractCode,
        basePrice + Math.floor(Math.random() * 4000) - 2000,
        Math.floor(Math.random() * 2000) + 7000,
        "transformer",
        Math.floor(Math.random() * 1500) + 500,
        Math.floor(Math.random() * 2000) + 800,
        i < 7 ? basePrice + Math.floor(Math.random() * 4000) - 2000 : null
      ]
    );
  }
}

// Seed price anomalies
console.log("Seeding price anomalies...");
const anomalyTypes = ["sudden_jump", "sudden_drop", "abnormal_volatility"];
const severities = ["high", "medium", "low"];

for (let i = 0; i < 10; i++) {
  const detectedAt = formatDate(getDaysAgo(Math.floor(Math.random() * 30)));
  const anomalyType = anomalyTypes[Math.floor(Math.random() * anomalyTypes.length)];
  const severity = severities[Math.floor(Math.random() * severities.length)];
  
  await connection.execute(
    `INSERT INTO price_anomalies (detected_at, contract_code, anomaly_type, severity, price_at_detection, change_percent, possible_cause, related_factors, resolved)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      detectedAt,
      contracts[Math.floor(Math.random() * contracts.length)],
      anomalyType,
      severity,
      basePrice + Math.floor(Math.random() * 4000) - 2000,
      Math.floor(Math.random() * 500) + 100,
      anomalyType === "sudden_drop" 
        ? "港口库存数据公布，库存量超预期" 
        : anomalyType === "sudden_jump"
        ? "钢厂补库需求增加，市场情绪转好"
        : "市场波动加剧，投机资金活跃",
      JSON.stringify([
        { type: "supply_demand", impact: "high" },
        { type: "macro_economy", impact: "medium" }
      ]),
      i > 5 ? 1 : 0
    ]
  );
}

// Seed trading advices
console.log("Seeding trading advices...");
const adviceTypes = ["buy", "sell", "hold"];
const riskLevels = ["high", "medium", "low"];

for (const contractCode of contracts) {
  for (let i = 10; i >= 0; i--) {
    const adviceDate = formatDate(getDaysAgo(i));
    const adviceType = adviceTypes[Math.floor(Math.random() * adviceTypes.length)];
    const riskLevel = riskLevels[Math.floor(Math.random() * riskLevels.length)];
    const validUntil = formatDate(getDaysAgo(i - 7));
    
    await connection.execute(
      `INSERT INTO trading_advices (advice_date, contract_code, advice_type, target_price, stop_loss, take_profit, risk_level, confidence, reasoning, valid_until, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        adviceDate,
        contractCode,
        adviceType,
        adviceType !== "hold" ? basePrice + Math.floor(Math.random() * 3000) - 1500 : null,
        adviceType === "buy" ? basePrice - 1500 : adviceType === "sell" ? basePrice + 1500 : null,
        adviceType === "buy" ? basePrice + 2000 : adviceType === "sell" ? basePrice - 2000 : null,
        riskLevel,
        Math.floor(Math.random() * 2000) + 6500,
        adviceType === "buy"
          ? "技术面显示价格处于低位，基本面支撑较强，建议逢低买入"
          : adviceType === "sell"
          ? "价格已达高位，库存压力增大，建议获利了结"
          : "市场震荡，方向不明，建议观望等待",
        validUntil,
        i > 3 ? "expired" : "active"
      ]
    );
  }
}

console.log("Data seeding completed successfully!");
await connection.end();
