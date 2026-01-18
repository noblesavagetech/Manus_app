import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { 
  FileText, Users, TrendingUp, DollarSign, AlertTriangle, 
  CheckCircle, Info, ArrowUpRight, ArrowDownRight, Zap,
  Activity, Target, Shield, Sparkles, BarChart3
} from "lucide-react";
import { Link } from "wouter";
import { Footer } from "@/components/Footer";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const { user, isAuthenticated, loading } = useAuth();
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);

  // Fetch data
  const { data: clients, isLoading: clientsLoading } = trpc.clients.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: documents } = trpc.documents.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: taxReturns } = trpc.taxReturns.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: kpis, isLoading: kpisLoading } = trpc.bookkeeping.kpis.getLatest.useQuery(
    { clientId: selectedClientId! },
    { enabled: !!selectedClientId }
  );

  const { data: cashFlow } = trpc.bookkeeping.cashFlow.getLatest.useQuery(
    { clientId: selectedClientId! },
    { enabled: !!selectedClientId }
  );

  // Auto-select first client
  useEffect(() => {
    if (clients && clients.length > 0 && !selectedClientId) {
      setSelectedClientId(clients[0].id);
    }
  }, [clients, selectedClientId]);

  if (loading || clientsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-muted-foreground">Loading your financial command center...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    window.location.href = getLoginUrl();
    return null;
  }

  // Parse KPI data
  const netProfitMargin = kpis ? (kpis.netProfitMargin || 0) / 100 : 0;
  const cashRunway = kpis ? (kpis.cashRunwayMonths || 0) / 100 : 0;
  const operatingExpenseRatio = kpis ? (kpis.operatingExpenseRatio || 0) / 100 : 0;
  const revenueGrowth = kpis ? (kpis.revenueGrowthRate || 0) / 100 : 0;
  const ownerPayCapacity = kpis ? (kpis.ownerPayCapacity || 0) / 100 : 0;
  const taxExposure = kpis ? kpis.taxExposureScore || 0 : 0;
  const healthScore = kpis ? kpis.financialHealthScore || 0 : 0;

  const insights = kpis?.aiInsights ? JSON.parse(kpis.aiInsights) : [];
  const warnings = kpis?.warnings ? JSON.parse(kpis.warnings) : [];
  const recommendations = kpis?.recommendations ? JSON.parse(kpis.recommendations) : [];

  // Color helpers
  const getRunwayColor = (months: number) => {
    if (months < 3) return "text-red-600";
    if (months < 6) return "text-amber-600";
    return "text-green-600";
  };

  const getTaxExposureColor = (score: number) => {
    if (score > 70) return "text-red-600";
    if (score > 40) return "text-amber-600";
    return "text-green-600";
  };

  const getHealthScoreColor = (score: number) => {
    if (score < 40) return "text-red-600";
    if (score < 70) return "text-amber-600";
    return "text-green-600";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/30 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="px-3.5 py-2 rounded-lg bg-white border-2 border-slate-200 shadow-md transition-all duration-300 group-hover:shadow-lg group-hover:border-slate-300 group-hover:-translate-y-0.5">
                <img 
                  src="/bba-logo.png" 
                  alt="BBA Services" 
                  className="h-8 w-auto transition-all duration-300 group-hover:scale-105" 
                  style={{ filter: 'contrast(1.1) saturate(1.05)' }}
                />
              </div>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/dashboard">
                <a className="text-sm font-medium hover:text-primary transition-colors">Dashboard</a>
              </Link>
              <Link href="/clients">
                <a className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Clients</a>
              </Link>
              <Link href="/documents">
                <a className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Documents</a>
              </Link>
              <Link href="/returns">
                <a className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Tax Returns</a>
              </Link>
              <Link href="/insights">
                <a className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Insights</a>
              </Link>
              <Link href="/reports">
                <a className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Reports</a>
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Welcome, {user?.name}</span>
          </div>
        </div>
      </header>

      <main className="container py-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Financial Command Center</h1>
            <p className="text-muted-foreground text-lg">Your business intelligence at a glance</p>
          </div>
          {clients && clients.length > 0 && (
            <div className="flex items-center gap-4">
              <select
                className="px-4 py-2 rounded-lg border border-border bg-background"
                value={selectedClientId || ""}
                onChange={(e) => setSelectedClientId(Number(e.target.value))}
              >
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.clientType === "individual"
                      ? `${client.firstName} ${client.lastName}`
                      : client.businessName}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Warnings & Insights */}
        {warnings.length > 0 && (
          <Card className="border-amber-500/50 bg-amber-50 dark:bg-amber-950/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2 text-amber-700 dark:text-amber-500">
                <AlertTriangle className="w-5 h-5" />
                Attention Required
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {warnings.map((warning: any, idx: number) => (
                <div key={idx} className="flex items-start gap-2 text-sm">
                  <span className="text-amber-600 dark:text-amber-500">•</span>
                  <span className="text-amber-900 dark:text-amber-300">{warning.message}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* 7 Core KPIs */}
        {kpis ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* 1. Financial Health Score */}
            <Card className="col-span-full lg:col-span-2 border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <Sparkles className="w-6 h-6 text-primary" />
                  Financial Health Score
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="w-4 h-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p>Composite score combining profitability, liquidity, growth, and compliance readiness</p>
                    </TooltipContent>
                  </Tooltip>
                </CardTitle>
                <CardDescription>Your overall financial sovereignty</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-end gap-4">
                    <div className={`text-6xl font-bold ${getHealthScoreColor(healthScore)}`}>
                      {healthScore}
                    </div>
                    <div className="text-2xl text-muted-foreground pb-2">/100</div>
                  </div>
                  <Progress value={healthScore} className="h-3" />
                  <p className="text-sm text-muted-foreground">
                    {healthScore >= 70 ? "✨ Strong financial position" : 
                     healthScore >= 40 ? "⚠️ Moderate health - room for improvement" :
                     "🚨 Needs immediate attention"}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* 2. Net Profit Margin */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  Net Profit Margin
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="w-4 h-4" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p>How much profit you keep from every dollar earned. Healthy businesses aim for 10-20%+</p>
                    </TooltipContent>
                  </Tooltip>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-baseline gap-2">
                    <div className="text-3xl font-bold">{netProfitMargin.toFixed(1)}%</div>
                    {netProfitMargin >= 10 ? (
                      <ArrowUpRight className="w-5 h-5 text-green-600" />
                    ) : (
                      <ArrowDownRight className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {netProfitMargin >= 15 ? "Excellent profitability" :
                     netProfitMargin >= 10 ? "Healthy margin" :
                     "Below target - review pricing"}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* 3. Cash Runway */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  Cash Runway
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="w-4 h-4" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p>How many months you can operate without new revenue. Aim for 6+ months</p>
                    </TooltipContent>
                  </Tooltip>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className={`text-3xl font-bold ${getRunwayColor(cashRunway)}`}>
                    {cashRunway.toFixed(1)} mo
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {cashRunway >= 6 ? "Strong liquidity position" :
                     cashRunway >= 3 ? "Adequate runway" :
                     "⚠️ Critical - boost cash reserves"}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* 4. Revenue Growth Rate */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  Revenue Growth
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="w-4 h-4" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p>Month-over-month revenue change. Positive growth indicates business expansion</p>
                    </TooltipContent>
                  </Tooltip>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-baseline gap-2">
                    <div className={`text-3xl font-bold ${revenueGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {revenueGrowth > 0 ? '+' : ''}{revenueGrowth.toFixed(1)}%
                    </div>
                    {revenueGrowth >= 0 ? (
                      <TrendingUp className="w-5 h-5 text-green-600" />
                    ) : (
                      <ArrowDownRight className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {revenueGrowth > 10 ? "Exceptional growth" :
                     revenueGrowth > 0 ? "Positive momentum" :
                     "Review sales strategy"}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* 5. Operating Expense Ratio */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  Operating Expense Ratio
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="w-4 h-4" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p>What percentage of revenue goes to expenses. Lower is better</p>
                    </TooltipContent>
                  </Tooltip>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-3xl font-bold">{operatingExpenseRatio.toFixed(1)}%</div>
                  <Progress value={Math.min(100, operatingExpenseRatio)} className="h-2" />
                  <p className="text-xs text-muted-foreground">
                    {operatingExpenseRatio < 60 ? "Lean operations" :
                     operatingExpenseRatio < 80 ? "Moderate efficiency" :
                     "⚠️ High expenses - optimize costs"}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* 6. Owner Pay Capacity */}
            <Card className="border-green-500/30 bg-green-50/50 dark:bg-green-950/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  Owner Pay Capacity
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="w-4 h-4" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p>Safe amount you can pay yourself after taxes and reinvestment</p>
                    </TooltipContent>
                  </Tooltip>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-3xl font-bold text-green-700 dark:text-green-500">
                    ${ownerPayCapacity.toFixed(0).toLocaleString()}
                  </div>
                  <p className="text-xs text-green-700 dark:text-green-400">
                    {ownerPayCapacity > 0 ? "✅ Safe to take distributions" : "🚫 Focus on profitability first"}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* 7. Tax Exposure Indicator */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  Tax Exposure
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="w-4 h-4" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p>Risk level of tax liability. Green = safe, Red = reserve funds now</p>
                    </TooltipContent>
                  </Tooltip>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      taxExposure > 70 ? 'bg-red-100 dark:bg-red-950' :
                      taxExposure > 40 ? 'bg-amber-100 dark:bg-amber-950' :
                      'bg-green-100 dark:bg-green-950'
                    }`}>
                      <Shield className={`w-6 h-6 ${getTaxExposureColor(taxExposure)}`} />
                    </div>
                    <div>
                      <div className={`text-2xl font-bold ${getTaxExposureColor(taxExposure)}`}>
                        {taxExposure > 70 ? 'High' : taxExposure > 40 ? 'Medium' : 'Low'}
                      </div>
                      <div className="text-xs text-muted-foreground">Risk Level</div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {taxExposure > 70 ? "⚠️ Set aside tax reserves now" :
                     taxExposure > 40 ? "Monitor estimated taxes" :
                     "Tax position looks good"}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <BarChart3 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Financial Data Yet</h3>
              <p className="text-muted-foreground mb-6">
                Upload documents and add transactions to activate your financial intelligence
              </p>
              <div className="flex items-center justify-center gap-4">
                <Link href="/documents/upload">
                  <Button>
                    <FileText className="w-4 h-4 mr-2" />
                    Upload Documents
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* AI Insights & Recommendations */}
        {(insights.length > 0 || recommendations.length > 0) && (
          <div className="grid md:grid-cols-2 gap-6">
            {insights.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-primary" />
                    AI Insights
                  </CardTitle>
                  <CardDescription>What the data is telling you</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {insights.map((insight: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                      <Activity className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm">{insight}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {recommendations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-accent" />
                    Strategic Actions
                  </CardTitle>
                  <CardDescription>Recommended next steps</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {recommendations.map((rec: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-accent/10">
                      <CheckCircle className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                      <p className="text-sm">{rec}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Clients</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <div className="text-3xl font-bold">{clients?.length || 0}</div>
                  <p className="text-xs text-muted-foreground">Active clients</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Documents Processed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <div className="text-3xl font-bold">{documents?.length || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    {documents?.filter(d => d.status === 'completed').length || 0} completed
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Tax Returns</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <div className="text-3xl font-bold">{taxReturns?.length || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    {taxReturns?.filter(r => r.status === 'filed').length || 0} filed
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks to keep your finances on track</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-4">
              <Link href="/clients/new">
                <Button variant="outline" className="w-full justify-start">
                  <Users className="w-4 h-4 mr-2" />
                  Add Client
                </Button>
              </Link>
              <Link href="/documents/upload">
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="w-4 h-4 mr-2" />
                  Upload Document
                </Button>
              </Link>
              <Link href="/returns/create">
                <Button variant="outline" className="w-full justify-start">
                  <DollarSign className="w-4 h-4 mr-2" />
                  Create Return
                </Button>
              </Link>
              <Link href="/reports">
                <Button variant="outline" className="w-full justify-start">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  View Reports
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
