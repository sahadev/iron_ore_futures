import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Activity, AlertTriangle, LineChart, Brain, Loader2 } from "lucide-react";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";

export default function Home() {
  const mainContract = "I2601";
  
  // Fetch data using tRPC
  const { data: latestPrice, isLoading: priceLoading } = trpc.futures.getLatestPrice.useQuery({ contractCode: mainContract });
  const { data: allContracts, isLoading: contractsLoading } = trpc.futures.getAllActiveContracts.useQuery();
  const { data: fundamentalFactors } = trpc.fundamental.getFactors.useQuery({});
  const { data: latestPrediction } = trpc.prediction.getLatestPrediction.useQuery({ contractCode: mainContract });
  const { data: recentAnomalies } = trpc.anomaly.getRecentAnomalies.useQuery({ limit: 5 });
  const { data: latestAdvice } = trpc.advice.getLatestAdvice.useQuery({ contractCode: mainContract });

  // Helper function to convert cents to yuan
  const toYuan = (cents: number | null | undefined) => {
    if (cents === null || cents === undefined) return 0;
    return cents / 100;
  };

  // Helper function to format percentage
  const toPercent = (value: number | null | undefined) => {
    if (value === null || value === undefined) return 0;
    return value / 100;
  };

  // Calculate derived values
  const currentPrice = latestPrice ? toYuan(latestPrice.closePrice) : 0;
  const priceChange = latestPrice ? toYuan(latestPrice.priceChange) : 0;
  const priceChangePercent = latestPrice ? toPercent(latestPrice.priceChangePercent) : 0;
  const volume = latestPrice?.volume || 0;
  const openInterest = latestPrice?.openInterest || 0;

  // Group fundamental factors by type
  const supplyDemandFactors = fundamentalFactors?.filter(f => f.factorType === 'supply_demand').slice(0, 2) || [];
  const macroFactors = fundamentalFactors?.filter(f => f.factorType === 'macro_economy').slice(0, 2) || [];

  // Get advice badge info
  const getAdviceBadge = () => {
    if (!latestAdvice) return { text: "暂无建议", variant: "outline" as const, className: "" };
    
    const adviceMap = {
      buy: { text: "买入", variant: "default" as const, className: "gradient-green text-white border-0" },
      sell: { text: "卖出", variant: "destructive" as const, className: "gradient-red text-white border-0" },
      hold: { text: "观望", variant: "secondary" as const, className: "" },
    };
    
    return adviceMap[latestAdvice.adviceType as keyof typeof adviceMap] || adviceMap.hold;
  };

  const adviceBadge = getAdviceBadge();

  if (priceLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">{APP_TITLE}</h1>
              <p className="text-sm text-muted-foreground mt-1">铁矿石期货(I0)智能分析与交易决策平台</p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="text-xs">
                <Activity className="w-3 h-3 mr-1" />
                实时数据
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-6">
        {/* Price Overview Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardDescription>最新价</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold font-numbers">{currentPrice.toFixed(2)}</span>
                <span className="text-sm text-muted-foreground">元/吨</span>
              </div>
              <div className={`flex items-center gap-1 mt-2 ${priceChange >= 0 ? 'price-up' : 'price-down'}`}>
                {priceChange >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                <span className="text-sm font-numbers">{priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}</span>
                <span className="text-sm font-numbers">({priceChangePercent >= 0 ? '+' : ''}{priceChangePercent.toFixed(2)}%)</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardDescription>成交量</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold font-numbers">{(volume / 10000).toFixed(2)}</span>
                <span className="text-sm text-muted-foreground">万手</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">主力合约</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardDescription>持仓量</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold font-numbers">{(openInterest / 10000).toFixed(2)}</span>
                <span className="text-sm text-muted-foreground">万手</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">主力合约</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardDescription>交易建议</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Badge className={adviceBadge.className} variant={adviceBadge.variant}>{adviceBadge.text}</Badge>
                <span className="text-sm text-muted-foreground">风险: {latestAdvice?.riskLevel === 'high' ? '高' : latestAdvice?.riskLevel === 'medium' ? '中' : '低'}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">基于AI模型分析</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Tabs Section */}
        <Tabs defaultValue="chart" className="space-y-4">
          <TabsList className="bg-muted">
            <TabsTrigger value="chart">
              <LineChart className="w-4 h-4 mr-2" />
              价格走势
            </TabsTrigger>
            <TabsTrigger value="fundamental">
              <Activity className="w-4 h-4 mr-2" />
              基本面分析
            </TabsTrigger>
            <TabsTrigger value="prediction">
              <Brain className="w-4 h-4 mr-2" />
              价格预测
            </TabsTrigger>
            <TabsTrigger value="anomaly">
              <AlertTriangle className="w-4 h-4 mr-2" />
              异常监测
            </TabsTrigger>
          </TabsList>

          {/* Chart Tab */}
          <TabsContent value="chart" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <Card className="lg:col-span-2 bg-card border-border">
                <CardHeader>
                  <CardTitle>价格走势图</CardTitle>
                  <CardDescription>铁矿石2601主力合约K线图</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-96 flex items-center justify-center bg-secondary/20 rounded-lg">
                    <div className="text-center">
                      <LineChart className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">K线图表功能</p>
                      <p className="text-sm text-muted-foreground mt-1">支持日K、周K、月K等多种时间周期</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle>各月份合约</CardTitle>
                  <CardDescription>主力合约行情</CardDescription>
                </CardHeader>
                <CardContent>
                  {contractsLoading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {allContracts?.slice(0, 4).map((contract) => (
                        <div key={contract.contractCode} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors">
                          <div>
                            <p className="font-medium">{contract.contractCode}</p>
                            <p className="text-sm text-muted-foreground">主力</p>
                          </div>
                          <div className="text-right">
                            <p className="font-numbers font-semibold">{toYuan(contract.closePrice).toFixed(2)}</p>
                            <p className={`text-sm font-numbers ${toPercent(contract.priceChangePercent) >= 0 ? 'price-up' : toPercent(contract.priceChangePercent) < 0 ? 'price-down' : 'price-neutral'}`}>
                              {toPercent(contract.priceChangePercent) >= 0 ? '+' : ''}{toPercent(contract.priceChangePercent).toFixed(2)}%
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Fundamental Analysis Tab */}
          <TabsContent value="fundamental" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle>供需关系分析</CardTitle>
                  <CardDescription>当前市场供需状况</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {supplyDemandFactors.map((factor) => (
                      <div key={factor.id} className="p-4 rounded-lg bg-secondary/30">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">{factor.factorName}</span>
                          <Badge variant="outline">{factor.impact === 'high' ? '重要' : factor.impact === 'medium' ? '一般' : '较低'}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{factor.description}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle>宏观经济因素</CardTitle>
                  <CardDescription>影响价格的宏观因素</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {macroFactors.map((factor) => (
                      <div key={factor.id} className="p-4 rounded-lg bg-secondary/30">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">{factor.factorName}</span>
                          <Badge className={factor.factorValue.includes('增长') || factor.factorValue.includes('加大') ? "gradient-green text-white border-0" : "gradient-red text-white border-0"}>
                            {factor.factorValue.includes('增长') || factor.factorValue.includes('加大') ? '利好' : '利空'}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{factor.description}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Price Prediction Tab */}
          <TabsContent value="prediction" className="space-y-4">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle>AI价格预测模型</CardTitle>
                <CardDescription>基于深度学习的价格趋势预测</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="p-4 rounded-lg bg-secondary/30">
                    <p className="text-sm text-muted-foreground mb-1">未来7日预测</p>
                    {latestPrediction ? (
                      <>
                        <p className={`text-2xl font-bold font-numbers ${toYuan(latestPrediction.predictedPrice) < currentPrice ? 'price-down' : 'price-up'}`}>
                          {toYuan(latestPrediction.predictedPrice) < currentPrice ? '↓' : '↑'} {toYuan(latestPrediction.predictedPrice).toFixed(2)}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">置信度: {toPercent(latestPrediction.confidenceLevel).toFixed(0)}%</p>
                      </>
                    ) : (
                      <p className="text-2xl font-bold font-numbers">--</p>
                    )}
                  </div>
                  <div className="p-4 rounded-lg bg-secondary/30">
                    <p className="text-sm text-muted-foreground mb-1">预测准确度(MAE)</p>
                    {latestPrediction?.mae ? (
                      <>
                        <p className="text-2xl font-bold font-numbers">±{toYuan(latestPrediction.mae).toFixed(1)}</p>
                        <p className="text-xs text-muted-foreground mt-1">元/吨</p>
                      </>
                    ) : (
                      <p className="text-2xl font-bold font-numbers">--</p>
                    )}
                  </div>
                  <div className="p-4 rounded-lg bg-secondary/30">
                    <p className="text-sm text-muted-foreground mb-1">模型类型</p>
                    <p className="text-2xl font-bold">{latestPrediction?.modelType || 'Transformer'}</p>
                    <p className="text-xs text-muted-foreground mt-1">深度学习模型</p>
                  </div>
                </div>
                <div className="h-64 flex items-center justify-center bg-secondary/20 rounded-lg">
                  <div className="text-center">
                    <Brain className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">预测趋势图表</p>
                    <p className="text-sm text-muted-foreground mt-1">展示历史预测准确度和未来趋势</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Anomaly Detection Tab */}
          <TabsContent value="anomaly" className="space-y-4">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle>价格异常监测</CardTitle>
                <CardDescription>实时监测价格异常波动</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentAnomalies && recentAnomalies.length > 0 ? (
                    recentAnomalies.map((anomaly) => (
                      <div key={anomaly.id} className={`p-4 rounded-lg border ${anomaly.severity === 'high' ? 'border-destructive/50 bg-destructive/10' : 'border-border bg-secondary/30'}`}>
                        <div className="flex items-start gap-3">
                          <AlertTriangle className={`w-5 h-5 mt-0.5 ${anomaly.severity === 'high' ? 'text-destructive' : 'text-muted-foreground'}`} />
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <p className="font-medium">
                                {anomaly.anomalyType === 'sudden_drop' ? '价格急跌预警' : 
                                 anomaly.anomalyType === 'sudden_jump' ? '价格急涨预警' : 
                                 '异常波动预警'}
                              </p>
                              <Badge variant={anomaly.severity === 'high' ? 'destructive' : 'outline'}>
                                {anomaly.severity === 'high' ? '高风险' : anomaly.severity === 'medium' ? '中风险' : '低风险'}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              检测到{anomaly.contractCode}合约价格异常波动{toPercent(anomaly.changePercent).toFixed(2)}%
                            </p>
                            <p className="text-xs text-muted-foreground">
                              可能原因: {anomaly.possibleCause}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              检测时间: {new Date(anomaly.detectedAt).toLocaleString('zh-CN')}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Activity className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">暂无异常监测记录</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
