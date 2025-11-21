import mysql from "mysql2/promise";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("DATABASE_URL environment variable is required");
  process.exit(1);
}

const connection = await mysql.createConnection(DATABASE_URL);

console.log("Starting enhanced data seeding...");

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

// Seed futures prices data with more realistic patterns
console.log("Seeding futures prices (120 days of data)...");
const contracts = ["I2601", "I2605", "I2603", "I2609", "I2602", "I2512"];
const basePrice = 78550; // 785.50 in cents

for (const contractCode of contracts) {
  // Different base price for different contracts
  let contractBasePrice = basePrice;
  if (contractCode === "I2605") contractBasePrice = basePrice - 2950;
  if (contractCode === "I2603") contractBasePrice = basePrice + 820;
  if (contractCode === "I2609") contractBasePrice = basePrice - 5500;
  if (contractCode === "I2602") contractBasePrice = basePrice + 1200;
  if (contractCode === "I2512") contractBasePrice = basePrice - 8000;
  
  let price = contractBasePrice;
  
  // Generate 120 days of historical data
  for (let i = 120; i >= 0; i--) {
    const tradingDate = formatDate(getDaysAgo(i));
    
    // Add trend and volatility
    const trend = Math.sin(i / 20) * 50; // Long-term trend
    const volatility = (Math.random() - 0.5) * 400; // Daily volatility
    const priceChange = Math.floor(trend + volatility);
    price += priceChange;
    
    const openPrice = price + Math.floor(Math.random() * 200) - 100;
    const closePrice = price;
    const highPrice = Math.max(openPrice, closePrice) + Math.floor(Math.random() * 150);
    const lowPrice = Math.min(openPrice, closePrice) - Math.floor(Math.random() * 150);
    const settlePrice = Math.floor((openPrice + closePrice) / 2);
    
    // More realistic volume patterns
    const baseVolume = 150000 + Math.floor(Math.random() * 200000);
    const volumeMultiplier = i < 5 ? 1.5 : 1; // Higher volume for recent days
    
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
        Math.floor(baseVolume * volumeMultiplier),
        Math.floor(Math.random() * 500000) + 300000,
        Math.floor(Math.random() * 500000000) + 100000000,
        priceChange,
        Math.floor((priceChange / price) * 10000)
      ]
    );
  }
}

// Seed fundamental factors with more variety
console.log("Seeding fundamental factors (60 days of data)...");
const factorData = [
  // Supply-Demand factors
  {
    type: "supply_demand",
    name: "港口库存",
    getValue: (day) => `${(1.15 + Math.sin(day / 10) * 0.15).toFixed(2)}亿吨`,
    unit: "吨",
    impact: "high",
    getDescription: (val) => `当前港口库存${val}，${parseFloat(val) > 1.2 ? '库存压力较大' : '库存处于合理水平'}`
  },
  {
    type: "supply_demand",
    name: "钢厂开工率",
    getValue: (day) => `${(72 + Math.random() * 8).toFixed(1)}%`,
    unit: "%",
    impact: "medium",
    getDescription: (val) => `钢厂开工率${val}，需求${parseFloat(val) > 75 ? '较为旺盛' : '相对稳定'}`
  },
  {
    type: "supply_demand",
    name: "铁矿石进口量",
    getValue: (day) => `${(9500 + Math.random() * 1500).toFixed(0)}万吨`,
    unit: "万吨",
    impact: "high",
    getDescription: (val) => `月度进口量${val}，同比${Math.random() > 0.5 ? '增长' : '下降'}${(Math.random() * 10).toFixed(1)}%`
  },
  // Macro economy factors
  {
    type: "macro_economy",
    name: "基建投资",
    getValue: (day) => `${Math.random() > 0.5 ? '增长' : '下降'}${(5 + Math.random() * 5).toFixed(1)}%`,
    unit: "%",
    impact: "high",
    getDescription: (val) => `政府基建投资${val}，${val.includes('增长') ? '预计拉动钢材需求' : '对钢材需求形成压力'}`
  },
  {
    type: "macro_economy",
    name: "房地产投资",
    getValue: (day) => `${Math.random() > 0.3 ? '下降' : '增长'}${(1 + Math.random() * 5).toFixed(1)}%`,
    unit: "%",
    impact: "high",
    getDescription: (val) => `房地产投资${val}，${val.includes('下降') ? '钢材需求疲软' : '需求有所回暖'}`
  },
  {
    type: "macro_economy",
    name: "制造业PMI",
    getValue: (day) => `${(49 + Math.random() * 3).toFixed(1)}`,
    unit: "",
    impact: "medium",
    getDescription: (val) => `制造业PMI为${val}，${parseFloat(val) > 50 ? '制造业扩张' : '制造业收缩'}，影响钢材需求`
  },
  // Policy factors
  {
    type: "policy",
    name: "环保限产政策",
    getValue: (day) => Math.random() > 0.5 ? "趋严" : "稳定",
    unit: "",
    impact: "medium",
    getDescription: (val) => `环保限产政策${val}，${val === '趋严' ? '影响钢厂生产' : '生产环境相对宽松'}`
  },
  {
    type: "policy",
    name: "进口关税政策",
    getValue: (day) => "维持不变",
    unit: "",
    impact: "low",
    getDescription: (val) => `铁矿石进口关税政策${val}，对进口成本影响有限`
  },
  // Foreign futures
  {
    type: "foreign_futures",
    name: "新加坡铁矿石期货",
    getValue: (day) => `${(80 + Math.random() * 8).toFixed(1)}美元/吨`,
    unit: "美元/吨",
    impact: "medium",
    getDescription: (val) => `新加坡铁矿石期货价格${val}，对国内市场有一定影响`
  },
  {
    type: "foreign_futures",
    name: "普氏指数",
    getValue: (day) => `${(85 + Math.random() * 10).toFixed(1)}美元/吨`,
    unit: "美元/吨",
    impact: "high",
    getDescription: (val) => `普氏62%铁矿石指数${val}，是重要的价格参考指标`
  },
  // Spot price
  {
    type: "spot_price",
    name: "青岛港现货价",
    getValue: (day) => `${(780 + Math.random() * 30).toFixed(0)}元/吨`,
    unit: "元/吨",
    impact: "high",
    getDescription: (val) => `青岛港现货价格${val}，${parseFloat(val) > 790 ? '高于期货价格' : '略低于期货价格'}`
  },
  {
    type: "spot_price",
    name: "唐山钢坯价格",
    getValue: (day) => `${(3400 + Math.random() * 200).toFixed(0)}元/吨`,
    unit: "元/吨",
    impact: "medium",
    getDescription: (val) => `唐山钢坯价格${val}，反映下游需求情况`
  }
];

for (let i = 60; i >= 0; i--) {
  const recordDate = formatDate(getDaysAgo(i));
  for (const factor of factorData) {
    const value = factor.getValue(i);
    await connection.execute(
      `INSERT INTO fundamental_factors (record_date, factor_type, factor_name, factor_value, unit, impact, description)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [recordDate, factor.type, factor.name, value, factor.unit, factor.impact, factor.getDescription(value)]
    );
  }
}

// Seed price predictions with more data
console.log("Seeding price predictions (60 days of predictions)...");
for (const contractCode of contracts.slice(0, 4)) {
  for (let i = 60; i >= 0; i--) {
    const predictionDate = formatDate(getDaysAgo(i));
    const targetDate = formatDate(getDaysAgo(i - 7));
    
    // Different models
    const models = ["transformer", "lstm", "gru", "arima"];
    const modelType = models[i % models.length];
    
    await connection.execute(
      `INSERT INTO price_predictions (prediction_date, target_date, contract_code, predicted_price, confidence_level, model_type, mae, rmse, actual_price)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        predictionDate,
        targetDate,
        contractCode,
        basePrice + Math.floor(Math.random() * 4000) - 2000,
        Math.floor(Math.random() * 2000) + 7000,
        modelType,
        Math.floor(Math.random() * 1500) + 500,
        Math.floor(Math.random() * 2000) + 800,
        i < 7 ? basePrice + Math.floor(Math.random() * 4000) - 2000 : null
      ]
    );
  }
}

// Seed price anomalies with more variety
console.log("Seeding price anomalies (30 anomaly events)...");
const anomalyTypes = ["sudden_jump", "sudden_drop", "abnormal_volatility"];
const severities = ["high", "medium", "low"];
const causes = [
  "港口库存数据公布，库存量超预期",
  "钢厂补库需求增加，市场情绪转好",
  "市场波动加剧，投机资金活跃",
  "宏观经济数据公布，超出市场预期",
  "政策调整消息传出，市场反应强烈",
  "国际铁矿石价格大幅波动",
  "主力资金大量流入/流出",
  "突发事件影响市场情绪",
  "技术面突破关键点位",
  "供需关系出现明显变化"
];

for (let i = 0; i < 30; i++) {
  const detectedAt = formatDate(getDaysAgo(Math.floor(Math.random() * 60)));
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
      causes[Math.floor(Math.random() * causes.length)],
      JSON.stringify([
        { type: "supply_demand", impact: Math.random() > 0.5 ? "high" : "medium" },
        { type: "macro_economy", impact: Math.random() > 0.5 ? "medium" : "low" }
      ]),
      i > 20 ? 1 : 0
    ]
  );
}

// Seed trading advices with more variety
console.log("Seeding trading advices (80 advice records)...");
const adviceTypes = ["buy", "sell", "hold"];
const riskLevels = ["high", "medium", "low"];
const reasonings = {
  buy: [
    "技术面显示价格处于低位，基本面支撑较强，建议逢低买入",
    "多项指标显示超卖，反弹概率较大，可适量建仓",
    "供需关系改善，价格有望上涨，建议分批买入",
    "政策利好预期增强，建议提前布局多单",
    "技术面突破关键阻力位，趋势向好，可追涨买入"
  ],
  sell: [
    "价格已达高位，库存压力增大，建议获利了结",
    "技术指标显示超买，回调风险增加，建议减仓",
    "基本面转弱，需求疲软，建议逢高卖出",
    "政策面存在不确定性，建议降低仓位",
    "价格跌破关键支撑位，趋势转弱，建议止损离场"
  ],
  hold: [
    "市场震荡，方向不明，建议观望等待",
    "多空力量均衡，暂无明确趋势，持仓观望",
    "等待关键数据公布，暂时保持现有仓位",
    "技术面处于整理阶段，建议持仓待变",
    "市场情绪谨慎，建议维持现有策略"
  ]
};

for (const contractCode of contracts) {
  for (let i = 20; i >= 0; i--) {
    const adviceDate = formatDate(getDaysAgo(i));
    const adviceType = adviceTypes[Math.floor(Math.random() * adviceTypes.length)];
    const riskLevel = riskLevels[Math.floor(Math.random() * riskLevels.length)];
    const validUntil = formatDate(getDaysAgo(i - 7));
    const reasoning = reasonings[adviceType][Math.floor(Math.random() * reasonings[adviceType].length)];
    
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
        reasoning,
        validUntil,
        i > 5 ? "expired" : "active"
      ]
    );
  }
}

console.log("Enhanced data seeding completed successfully!");
console.log("Summary:");
console.log("- Futures prices: 120 days × 6 contracts = 720+ records");
console.log("- Fundamental factors: 60 days × 12 factors = 720+ records");
console.log("- Price predictions: 60 days × 4 contracts = 240+ records");
console.log("- Price anomalies: 30 records");
console.log("- Trading advices: 20 days × 6 contracts = 120+ records");
await connection.end();
