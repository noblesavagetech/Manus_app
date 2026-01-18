import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { FileText, Plus, Eye, Edit, Calendar } from "lucide-react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";

export default function TaxReturns() {
  const { isAuthenticated, loading } = useAuth();

  const { data: returns, isLoading } = trpc.taxReturns.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    window.location.href = getLoginUrl();
    return null;
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      draft: 'outline',
      in_progress: 'secondary',
      review: 'default',
      completed: 'default',
      filed: 'default',
      amended: 'outline',
    };
    return colors[status] || 'outline';
  };

  const formatCurrency = (amount: number | null) => {
    if (amount === null) return '-';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount / 100);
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
              <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                Dashboard
              </Link>
              <Link href="/clients" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                Clients
              </Link>
              <Link href="/documents" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                Documents
              </Link>
              <Link href="/returns" className="text-sm font-medium hover:text-primary transition-colors">
                Tax Returns
              </Link>
              <Link href="/insights" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                Insights
              </Link>
              <Link href="/reports" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                Reports
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="container py-8 space-y-8">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Tax Returns</h1>
            <p className="text-muted-foreground text-lg">Create and manage tax returns for your clients</p>
          </div>
          <Link href="/returns/create">
            <Button size="lg" className="shadow-md">
              <Plus className="w-5 h-5 mr-2" />
              Create Return
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-sm text-muted-foreground mb-1">Total Returns</div>
              <div className="text-3xl font-bold">{returns?.length || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-sm text-muted-foreground mb-1">In Progress</div>
              <div className="text-3xl font-bold text-blue-600">
                {returns?.filter(r => r.status === 'in_progress' || r.status === 'draft').length || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-sm text-muted-foreground mb-1">Completed</div>
              <div className="text-3xl font-bold text-green-600">
                {returns?.filter(r => r.status === 'completed' || r.status === 'filed').length || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-sm text-muted-foreground mb-1">Needs Review</div>
              <div className="text-3xl font-bold text-yellow-600">
                {returns?.filter(r => r.status === 'review').length || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Returns List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">All Tax Returns</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-muted-foreground mt-4">Loading returns...</p>
              </div>
            ) : !returns || returns.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No tax returns yet</h3>
                <p className="text-muted-foreground mb-6">Create your first tax return to get started</p>
                <Link href="/returns/create">
                  <Button size="lg">
                    <Plus className="w-5 h-5 mr-2" />
                    Create Tax Return
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {returns.map((taxReturn) => (
                  <div
                    key={taxReturn.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-accent/5 transition-all"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-6 h-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">Form {taxReturn.returnType}</h3>
                          <Badge variant={getStatusColor(taxReturn.status)} className="capitalize">
                            {taxReturn.status.replace('_', ' ')}
                          </Badge>
                          <Badge variant="outline" className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {taxReturn.taxYear}
                          </Badge>
                        </div>
                        <div className="grid md:grid-cols-4 gap-4 text-sm">
                          {taxReturn.totalIncome !== null && (
                            <div>
                              <span className="text-muted-foreground">Total Income: </span>
                              <span className="font-medium">{formatCurrency(taxReturn.totalIncome)}</span>
                            </div>
                          )}
                          {taxReturn.taxableIncome !== null && (
                            <div>
                              <span className="text-muted-foreground">Taxable Income: </span>
                              <span className="font-medium">{formatCurrency(taxReturn.taxableIncome)}</span>
                            </div>
                          )}
                          {taxReturn.totalTax !== null && (
                            <div>
                              <span className="text-muted-foreground">Total Tax: </span>
                              <span className="font-medium">{formatCurrency(taxReturn.totalTax)}</span>
                            </div>
                          )}
                          {taxReturn.refundAmount !== null && taxReturn.refundAmount > 0 && (
                            <div>
                              <span className="text-muted-foreground">Refund: </span>
                              <span className="font-medium text-green-600">{formatCurrency(taxReturn.refundAmount)}</span>
                            </div>
                          )}
                          {taxReturn.amountOwed !== null && taxReturn.amountOwed > 0 && (
                            <div>
                              <span className="text-muted-foreground">Amount Owed: </span>
                              <span className="font-medium text-red-600">{formatCurrency(taxReturn.amountOwed)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
