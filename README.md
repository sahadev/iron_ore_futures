# 铁矿石期货智能分析平台

基于AI的铁矿石期货数据分析和交易决策支持系统，提供价格预测、基本面分析、异常监测和智能交易建议。

## 功能特性

### 📊 实时行情展示
- 主力合约最新价格、涨跌幅实时更新
- 成交量、持仓量等关键指标展示
- 多个月份合约行情对比

### 📈 价格预测模型
- 基于深度学习的价格趋势预测
- 支持多种AI模型（Transformer、LSTM、GRU、ARIMA）
- 提供预测置信度和准确度指标（MAE、RMSE）

### 🔍 基本面因素分析
- **供需关系分析**：港口库存、钢厂开工率、进口量等
- **宏观经济因素**：基建投资、房地产投资、制造业PMI等
- **政策影响**：环保限产、进口关税等政策分析
- **国际市场**：新加坡期货、普氏指数等外盘参考
- **现货市场**：青岛港现货价、唐山钢坯价等现货数据

### ⚠️ 价格异常监测
- 实时监测价格异常波动
- 智能识别急涨、急跌和异常波动模式
- 提供风险等级评估和可能原因分析

### 💡 智能交易建议
- 基于AI分析生成买入/卖出/观望建议
- 提供目标价位、止损位和止盈位
- 风险评估和置信度评分
- 详细的交易理由说明

## 技术栈

### 前端
- **React 19** - 现代化UI框架
- **TypeScript** - 类型安全
- **Tailwind CSS 4** - 实用优先的CSS框架
- **shadcn/ui** - 高质量UI组件库
- **tRPC** - 端到端类型安全的API调用

### 后端
- **Node.js 22** - 服务器运行时
- **Express 4** - Web框架
- **tRPC 11** - 类型安全的RPC框架
- **Drizzle ORM** - 轻量级ORM
- **MySQL/TiDB** - 数据库

### 开发工具
- **pnpm** - 快速的包管理器
- **Vite** - 极速的构建工具
- **Vitest** - 单元测试框架

## 数据说明

本项目使用模拟数据进行演示，包含：
- **期货价格数据**：120天历史数据，6个合约，共720+条记录
- **基本面因素**：60天数据，12种因素类型，共720+条记录
- **价格预测**：60天预测数据，4个合约，共240+条记录
- **异常监测**：30条异常事件记录
- **交易建议**：20天建议数据，6个合约，共120+条记录

## 快速开始

### 环境要求
- Node.js 22+
- pnpm 8+
- MySQL 8+ 或 TiDB

### 安装依赖
```bash
pnpm install
```

### 配置环境变量
创建 `.env` 文件并配置数据库连接：
```env
DATABASE_URL=mysql://user:password@host:port/database
```

### 数据库迁移
```bash
pnpm db:push
```

### 填充模拟数据
```bash
node seed-enhanced-data.mjs
```

### 启动开发服务器
```bash
pnpm dev
```

访问 http://localhost:3000 查看应用

### 运行测试
```bash
pnpm test
```

## 项目结构

```
iron_ore_futures/
├── client/                 # 前端代码
│   ├── src/
│   │   ├── pages/         # 页面组件
│   │   ├── components/    # UI组件
│   │   ├── lib/           # 工具库
│   │   └── App.tsx        # 应用入口
│   └── public/            # 静态资源
├── server/                # 后端代码
│   ├── routers.ts         # tRPC路由
│   ├── db.ts              # 数据库查询
│   └── *.test.ts          # 单元测试
├── drizzle/               # 数据库Schema
│   └── schema.ts          # 表结构定义
└── shared/                # 共享代码
```

## API接口

### 期货价格
- `futures.getLatestPrice` - 获取最新价格
- `futures.getAllActiveContracts` - 获取所有活跃合约
- `futures.getHistoricalPrices` - 获取历史价格

### 基本面分析
- `fundamental.getFactors` - 获取基本面因素
- 支持按类型筛选（供需、宏观、政策、外盘、现货）

### 价格预测
- `prediction.getLatestPrediction` - 获取最新预测
- `prediction.getPredictions` - 获取预测历史

### 异常监测
- `anomaly.getRecentAnomalies` - 获取最近异常
- `anomaly.getUnresolvedAnomalies` - 获取未解决异常

### 交易建议
- `advice.getLatestAdvice` - 获取最新建议
- `advice.getActiveAdvices` - 获取所有活跃建议

## 开发说明

### 添加新功能
1. 在 `drizzle/schema.ts` 中定义数据表
2. 运行 `pnpm db:push` 推送Schema变更
3. 在 `server/db.ts` 中添加数据库查询函数
4. 在 `server/routers.ts` 中添加tRPC路由
5. 在前端使用 `trpc.*.useQuery/useMutation` 调用API
6. 编写单元测试验证功能

### 数据库操作
```bash
# 推送Schema变更
pnpm db:push

# 生成迁移文件
pnpm db:generate

# 执行迁移
pnpm db:migrate
```

## 未来规划

- [ ] 集成真实K线图表库（Lightweight Charts/ECharts）
- [ ] 实现数据自动更新机制（定时任务/WebSocket）
- [ ] 添加用户自选合约功能
- [ ] 实现数据筛选和时间范围选择器
- [ ] 支持合约对比功能
- [ ] 增加数据导出功能（CSV/Excel）
- [ ] 接入真实期货数据API
- [ ] 优化AI预测模型准确度
- [ ] 添加移动端适配

## 许可证

MIT License

## 作者

本项目由 Manus AI 辅助开发完成

## 致谢

感谢新浪财经提供的期货数据参考
