import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import {
  FileText, TrendingUp, Calendar, Target, AlertTriangle,
  CheckCircle2, DollarSign, BarChart3, Lightbulb, Clock,
  ArrowUpRight, ArrowDownRight, Info, Sparkles, Bell
} from "lucide-react";
import { Link } from "wouter";
import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';

export default function Insights() {
  const { user, isAuthenticated, loading } = useAuth();
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);

  // Fetch data
  const { data: clients, isLoading: clientsLoading } = trpc.clients.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: taxSavings, isLoading: savingsLoading } = trpc.insights.taxSavings.useQuery(
    { clientId: selectedClientId! },
    { enabled: !!selectedClientId }
  );

  const { data: deadlines } = trpc.insights.deadlines.useQuery(
    { clientId: selectedClientId! },
    { enabled: !!selectedClientId }
  );

  const { data: benchmarks } = trpc.insights.benchmarks.useQuery(
    { clientId: selectedClientId! },
    { enabled: !!selectedClientId }
  );

  const { data: checklist } = trpc.insights.yearEndChecklist.useQuery(
    { clientId: selectedClientId! },
    { enabled: !!selectedClientId }
  );

  const { data: alerts } = trpc.insights.quickAlerts.useQuery(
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
          <p className="text-muted-foreground">Loading insights...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    window.location.href = getLoginUrl();
    return null;
  }

  // Mock cash flow forecast data
  const cashFlowData = [
    { month: 'Jan', income: 45000, expenses: 32000, net: 13000 },
    { month: 'Feb', income: 48000, expenses: 31000, net: 17000 },
    { month: 'Mar', income: 52000, expenses: 33000, net: 19000 },
    { month: 'Apr', income: 55000, expenses: 34000, net: 21000 },
    { month: 'May', income: 58000, expenses: 35000, net: 23000 },
    { month: 'Jun', income: 60000, expenses: 36000, net: 24000 },
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
      case 'urgent':
        return 'destructive';
      case 'medium':
      case 'upcoming':
        return 'default';
      default:
        return 'secondary';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'error':
        return 'destructive';
      case 'warning':
        return 'default';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/30 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <FileText className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold">TaxPro</span>
              </div>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/dashboard">
                <a className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Dashboard</a>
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
                <a className="text-sm font-medium hover:text-primary transition-colors">Insights</a>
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
            <h1 className="text-4xl font-bold mb-2">Strategic Insights</h1>
            <p className="text-muted-foreground text-lg">AI-powered tax planning and financial intelligence</p>
          </div>
          {clients && clients.length > 0 && (
            <select
              className="px-4 py-2 rounded-lg border border-border bg-background text-foreground"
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
          )}
        </div>

        {/* Quick Alerts */}
        {alerts && alerts.length > 0 && (
          <div className="grid gap-4">
            {alerts.map((alert) => (
              <Card key={alert.id} className={`border-l-4 ${
                alert.severity === 'error' ? 'border-l-red-500' :
                alert.severity === 'warning' ? 'border-l-amber-500' :
                'border-l-blue-500'
              }`}>
                <CardContent className="py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <Bell className={`w-5 h-5 mt-0.5 ${
                        alert.severity === 'error' ? 'text-red-600' :
                        alert.severity === 'warning' ? 'text-amber-600' :
                        'text-blue-600'
                      }`} />
                      <div>
                        <h4 className="font-semibold text-foreground">{alert.title}</h4>
                        <p className="text-sm text-muted-foreground mt-1">{alert.message}</p>
                      </div>
                    </div>
                    {alert.actionUrl && (
                      <Link href={alert.actionUrl}>
                        <Button variant="outline" size="sm">
                          {alert.actionLabel || 'View'}
                        </Button>
                      </Link>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Tax Savings Opportunities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="w-6 h-6 text-accent" />
              Tax Savings Opportunities
            </CardTitle>
            <CardDescription>Potential deductions and strategies identified from your data</CardDescription>
          </CardHeader>
          <CardContent>
            {savingsLoading ? (
              <div className="text-center py-8">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
              </div>
            ) : taxSavings && taxSavings.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-4">
                {taxSavings.map((opportunity) => (
                  <Card key={opportunity.id} className="border-2">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg text-foreground">{opportunity.title}</CardTitle>
                          <Badge variant={getPriorityColor(opportunity.priority)} className="mt-2">
                            {opportunity.priority} priority
                          </Badge>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-green-600">
                            ${(opportunity.potentialSavings / 100).toLocaleString()}
                          </div>
                          <div className="text-xs text-muted-foreground">potential savings</div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-4">{opportunity.description}</p>
                      <div className="space-y-2">
                        <div className="text-sm font-semibold text-foreground">Action Items:</div>
                        {opportunity.actionItems.map((item, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-sm">
                            <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                            <span className="text-foreground">{item}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No tax savings opportunities identified yet</p>
                <p className="text-sm mt-1">Upload more documents to unlock AI insights</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Cash Flow Forecast */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-primary" />
              6-Month Cash Flow Forecast
            </CardTitle>
            <CardDescription>Projected income vs expenses based on historical trends</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={cashFlowData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--foreground))" />
                <YAxis stroke="hsl(var(--foreground))" />
                <RechartsTooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    color: 'hsl(var(--foreground))'
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} name="Income" />
                <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} name="Expenses" />
                <Line type="monotone" dataKey="net" stroke="#3b82f6" strokeWidth={2} name="Net Cash Flow" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Upcoming Deadlines */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-6 h-6 text-accent" />
                Upcoming Deadlines
              </CardTitle>
              <CardDescription>Important tax dates and filing deadlines</CardDescription>
            </CardHeader>
            <CardContent>
              {deadlines && deadlines.length > 0 ? (
                <div className="space-y-3">
                  {deadlines.slice(0, 5).map((deadline) => (
                    <div key={deadline.id} className="flex items-center justify-between p-3 rounded-lg border border-border">
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                          deadline.priority === 'urgent' ? 'bg-red-100 dark:bg-red-950' :
                          deadline.priority === 'upcoming' ? 'bg-amber-100 dark:bg-amber-950' :
                          'bg-blue-100 dark:bg-blue-950'
                        }`}>
                          <Clock className={`w-6 h-6 ${
                            deadline.priority === 'urgent' ? 'text-red-600' :
                            deadline.priority === 'upcoming' ? 'text-amber-600' :
                            'text-blue-600'
                          }`} />
                        </div>
                        <div>
                          <div className="font-semibold text-foreground">{deadline.title}</div>
                          <div className="text-sm text-muted-foreground">{deadline.description}</div>
                        </div>
                      </div>
                      <Badge variant={getPriorityColor(deadline.priority)}>
                        {deadline.daysUntil > 0 ? `${deadline.daysUntil} days` : 'Overdue'}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No upcoming deadlines</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Industry Benchmarks */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-6 h-6 text-primary" />
                Industry Benchmarks
              </CardTitle>
              <CardDescription>Compare your performance to industry averages</CardDescription>
            </CardHeader>
            <CardContent>
              {benchmarks && benchmarks.length > 0 ? (
                <div className="space-y-4">
                  {benchmarks.map((benchmark, idx) => (
                    <div key={idx} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-foreground">{benchmark.metric}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-foreground">
                            {benchmark.clientValue.toFixed(1)}%
                          </span>
                          {benchmark.status === 'above' ? (
                            <ArrowUpRight className="w-4 h-4 text-green-600" />
                          ) : benchmark.status === 'below' ? (
                            <ArrowDownRight className="w-4 h-4 text-red-600" />
                          ) : (
                            <span className="w-4 h-4" />
                          )}
                        </div>
                      </div>
                      <Progress value={benchmark.percentile} className="h-2" />
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{benchmark.description}</span>
                        <span>Industry avg: {benchmark.industryAverage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No benchmark data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Year-End Planning Checklist */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-6 h-6 text-accent" />
              Year-End Planning Checklist
            </CardTitle>
            <CardDescription>Recommended actions before tax year ends</CardDescription>
          </CardHeader>
          <CardContent>
            {checklist && checklist.length > 0 ? (
              <div className="space-y-4">
                {['Tax Planning', 'Bookkeeping', 'Compliance', 'Tax Preparation'].map((category) => {
                  const items = checklist.filter(item => item.category === category);
                  if (items.length === 0) return null;
                  
                  return (
                    <div key={category}>
                      <h4 className="font-semibold text-foreground mb-3">{category}</h4>
                      <div className="space-y-2">
                        {items.map((item) => (
                          <div key={item.id} className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-accent/5 transition-colors">
                            <Checkbox id={item.id} checked={item.completed} />
                            <div className="flex-1">
                              <label htmlFor={item.id} className="text-sm font-medium text-foreground cursor-pointer">
                                {item.title}
                              </label>
                              <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
                              {item.deadline && (
                                <div className="flex items-center gap-1 mt-2">
                                  <Clock className="w-3 h-3 text-muted-foreground" />
                                  <span className="text-xs text-muted-foreground">
                                    Due: {item.deadline.toLocaleDateString()}
                                  </span>
                                </div>
                              )}
                            </div>
                            <Badge variant={getPriorityColor(item.priority)}>
                              {item.priority}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Target className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No checklist items available</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
