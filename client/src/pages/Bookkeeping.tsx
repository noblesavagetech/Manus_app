import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import {
  Plus, ArrowUpRight, ArrowDownRight, Sparkles, RefreshCw,
  Calendar, DollarSign, Tag, FileText, TrendingUp, Users
} from "lucide-react";
import { Link } from "wouter";
import { Footer } from "@/components/Footer";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
// Toast functionality will use browser alerts for now

export default function Bookkeeping() {
  const { user, isAuthenticated, loading } = useAuth();
  const toast = (opts: { title: string; description: string; variant?: string }) => {
    alert(`${opts.title}\n${opts.description}`);
  };
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newTransaction, setNewTransaction] = useState({
    date: new Date().toISOString().split('T')[0],
    description: "",
    amount: "",
    category: "",
    accountId: "",
  });

  // Fetch data
  const { data: clients } = trpc.clients.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: transactions, isLoading: transactionsLoading, refetch: refetchTransactions } = trpc.bookkeeping.transactions.list.useQuery(
    { clientId: selectedClientId! },
    { enabled: !!selectedClientId }
  );

  const { data: accounts } = trpc.bookkeeping.accounts.list.useQuery(
    { clientId: selectedClientId! },
    { enabled: !!selectedClientId }
  );

  const createTransactionMutation = trpc.bookkeeping.transactions.create.useMutation({
    onSuccess: () => {
      toast({
        title: "Transaction added",
        description: "The transaction has been recorded successfully.",
      });
      setAddDialogOpen(false);
      setNewTransaction({
        date: new Date().toISOString().split('T')[0],
        description: "",
        amount: "",
        category: "",
        accountId: "",
      });
      refetchTransactions();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // AI categorization will be implemented later

  const calculateKPIsMutation = trpc.bookkeeping.kpis.calculate.useMutation({
    onSuccess: () => {
      toast({
        title: "KPIs Updated",
        description: "Financial metrics have been recalculated.",
      });
    },
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-muted-foreground">Loading bookkeeping...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    window.location.href = getLoginUrl();
    return null;
  }

  const handleAddTransaction = () => {
    if (!selectedClientId || !newTransaction.accountId) {
      toast({
        title: "Missing information",
        description: "Please select a client and account.",
        variant: "destructive",
      });
      return;
    }

    const amountInCents = Math.round(parseFloat(newTransaction.amount) * 100);
    
    createTransactionMutation.mutate({
      clientId: selectedClientId,
      debitAccountId: parseInt(newTransaction.accountId),
      transactionDate: new Date(newTransaction.date),
      description: newTransaction.description,
      amount: amountInCents,
      category: newTransaction.category || "uncategorized",
    });
  };

  const handleAICategorize = () => {
    if (!selectedClientId) return;
    toast({
      title: "Coming Soon",
      description: "AI categorization will be available in a future update.",
    });
  };

  const handleRecalculateKPIs = () => {
    if (!selectedClientId) return;
    calculateKPIsMutation.mutate({ clientId: selectedClientId });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <div className="px-4 py-2 rounded-xl bg-white border-2 border-slate-200/80 shadow-md transition-all duration-300 group-hover:shadow-lg group-hover:border-slate-300 group-hover:-translate-y-0.5">
              <img 
                src="/bba-services-logo.png" 
                alt="BBA Services" 
                className="h-9 w-auto transition-all duration-300 group-hover:scale-105" 
                style={{ filter: 'contrast(1.1) saturate(1.05)' }}
              />
            </div>
          </Link>
          <nav className="flex items-center gap-6">
            <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Dashboard
            </Link>
            <Link href="/clients" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Clients
            </Link>
            <Link href="/documents" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Documents
            </Link>
            <Link href="/returns" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Tax Returns
            </Link>
            <Link href="/bookkeeping" className="text-sm font-medium text-foreground transition-colors">
              Bookkeeping
            </Link>
            <Link href="/insights" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Insights
            </Link>
            <Link href="/reports" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Reports
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Welcome, {user?.name}</span>
          </div>
        </div>
      </header>

      <main className="container py-8 space-y-8">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Bookkeeping</h1>
            <p className="text-muted-foreground">
              Manage transactions, categorize expenses, and track financial activity
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Transaction
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Add Transaction</DialogTitle>
                  <DialogDescription>
                    Record a new income or expense transaction
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="client">Client</Label>
                    <Select
                      value={selectedClientId?.toString() || ""}
                      onValueChange={(value) => setSelectedClientId(parseInt(value))}
                    >
                      <SelectTrigger id="client">
                        <SelectValue placeholder="Select client" />
                      </SelectTrigger>
                      <SelectContent>
                        {clients?.map((client) => (
                          <SelectItem key={client.id} value={client.id.toString()}>
                            {client.clientType === "individual"
                              ? `${client.firstName} ${client.lastName}`
                              : client.businessName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="account">Account</Label>
                    <Select
                      value={newTransaction.accountId}
                      onValueChange={(value) => setNewTransaction({ ...newTransaction, accountId: value })}
                    >
                      <SelectTrigger id="account">
                        <SelectValue placeholder="Select account" />
                      </SelectTrigger>
                      <SelectContent>
                        {accounts?.map((account) => (
                          <SelectItem key={account.id} value={account.id.toString()}>
                            {account.accountName} ({account.accountType})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={newTransaction.date}
                      onChange={(e) => setNewTransaction({ ...newTransaction, date: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="What was this transaction for?"
                      value={newTransaction.description}
                      onChange={(e) => setNewTransaction({ ...newTransaction, description: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={newTransaction.amount}
                      onChange={(e) => setNewTransaction({ ...newTransaction, amount: e.target.value })}
                    />
                    <p className="text-xs text-muted-foreground">
                      Use positive numbers for income, negative for expenses
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category (optional)</Label>
                    <Input
                      id="category"
                      placeholder="e.g., Office Supplies, Consulting Revenue"
                      value={newTransaction.category}
                      onChange={(e) => setNewTransaction({ ...newTransaction, category: e.target.value })}
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddTransaction} disabled={createTransactionMutation.isPending}>
                    {createTransactionMutation.isPending ? "Adding..." : "Add Transaction"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Client Selector */}
        {!selectedClientId && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Select a Client
              </CardTitle>
              <CardDescription>
                Choose a client to view and manage their transactions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Select
                value={selectedClientId?.toString() || ""}
                onValueChange={(value) => setSelectedClientId(parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a client" />
                </SelectTrigger>
                <SelectContent>
                  {clients?.map((client) => (
                    <SelectItem key={client.id} value={client.id.toString()}>
                      {client.clientType === "individual"
                        ? `${client.firstName} ${client.lastName}`
                        : client.businessName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        )}

        {/* AI Tools */}
        {selectedClientId && (
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">AI Categorization</h3>
                      <p className="text-sm text-muted-foreground">
                        Automatically categorize uncategorized transactions
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={handleAICategorize}
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Categorize
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Recalculate KPIs</h3>
                      <p className="text-sm text-muted-foreground">
                        Update financial metrics and dashboard
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={handleRecalculateKPIs}
                    disabled={calculateKPIsMutation.isPending}
                  >
                    {calculateKPIsMutation.isPending ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Calculating...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Calculate
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Transactions Table */}
        {selectedClientId && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Transactions
              </CardTitle>
              <CardDescription>
                {transactions?.length || 0} transactions recorded
              </CardDescription>
            </CardHeader>
            <CardContent>
              {transactionsLoading ? (
                <div className="py-12 text-center">
                  <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Loading transactions...</p>
                </div>
              ) : transactions && transactions.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            {new Date(transaction.transactionDate).toLocaleDateString()}
                          </div>
                        </TableCell>
                        <TableCell>{transaction.description}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="flex items-center gap-1 w-fit">
                            <Tag className="w-3 h-3" />
                            {transaction.category}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {transaction.amount >= 0 ? (
                            <Badge className="bg-green-100 text-green-800 hover:bg-green-100 flex items-center gap-1 w-fit">
                              <ArrowUpRight className="w-3 h-3" />
                              Income
                            </Badge>
                          ) : (
                            <Badge className="bg-red-100 text-red-800 hover:bg-red-100 flex items-center gap-1 w-fit">
                              <ArrowDownRight className="w-3 h-3" />
                              Expense
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          <div className="flex items-center justify-end gap-2">
                            <DollarSign className="w-4 h-4 text-muted-foreground" />
                            <span className={transaction.amount >= 0 ? "text-green-600" : "text-red-600"}>
                              {transaction.amount >= 0 ? "+" : ""}
                              ${(transaction.amount / 100).toFixed(2)}
                            </span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="py-12 text-center">
                  <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No Transactions Yet</h3>
                  <p className="text-muted-foreground mb-6">
                    Add your first transaction to start tracking financial activity
                  </p>
                  <Button onClick={() => setAddDialogOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Transaction
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </main>
      <Footer />
    </div>
  );
}
