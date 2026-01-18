import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { FileText, Upload, CheckCircle, Clock, AlertCircle, XCircle, Eye, Download } from "lucide-react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";

export default function Documents() {
  const { isAuthenticated, loading } = useAuth();

  const { data: documents, isLoading } = trpc.documents.list.useQuery(undefined, {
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'processing':
        return <Clock className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'review':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      completed: 'default',
      processing: 'secondary',
      review: 'outline',
      failed: 'destructive',
      uploaded: 'outline',
    };
    return (
      <Badge variant={variants[status] || 'outline'} className="capitalize">
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  const getCategoryColor = (category: string | null) => {
    const colors: Record<string, string> = {
      income: 'text-green-600 bg-green-50',
      expense: 'text-red-600 bg-red-50',
      tax_form: 'text-blue-600 bg-blue-50',
      financial_statement: 'text-purple-600 bg-purple-50',
    };
    return colors[category || ''] || 'text-gray-600 bg-gray-50';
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
                <a className="text-sm font-medium hover:text-primary transition-colors">Documents</a>
              </Link>
              <Link href="/returns">
                <a className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Tax Returns</a>
              </Link>
              <Link href="/reports">
                <a className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Reports</a>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="container py-8 space-y-8">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Documents</h1>
            <p className="text-muted-foreground text-lg">Upload and manage tax documents with AI-powered processing</p>
          </div>
          <Link href="/documents/upload">
            <Button size="lg" className="shadow-md">
              <Upload className="w-5 h-5 mr-2" />
              Upload Documents
            </Button>
          </Link>
        </div>

        {/* Upload Zone Card */}
        <Card className="border-2 border-dashed border-primary/30 bg-gradient-to-br from-primary/5 to-accent/5">
          <CardContent className="py-12">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <Upload className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Drag & Drop Documents Here</h3>
                <p className="text-muted-foreground">
                  Support for W-2, 1099 series, K-1, receipts, bank statements, and more
                </p>
              </div>
              <div className="flex items-center justify-center gap-4 pt-2">
                <Link href="/documents/upload">
                  <Button size="lg">
                    <Upload className="w-5 h-5 mr-2" />
                    Browse Files
                  </Button>
                </Link>
                <Button size="lg" variant="outline">
                  Scan Documents
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                Maximum file size: 50MB • Supported formats: PDF, JPG, PNG, TIFF
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Processing Stats */}
        <div className="grid md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Total</span>
                <FileText className="w-5 h-5 text-muted-foreground" />
              </div>
              <div className="text-3xl font-bold">{documents?.length || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Completed</span>
                <CheckCircle className="w-5 h-5 text-green-500" />
              </div>
              <div className="text-3xl font-bold text-green-600">
                {documents?.filter(d => d.status === 'completed').length || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Processing</span>
                <Clock className="w-5 h-5 text-blue-500" />
              </div>
              <div className="text-3xl font-bold text-blue-600">
                {documents?.filter(d => d.status === 'processing' || d.status === 'uploaded').length || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Needs Review</span>
                <AlertCircle className="w-5 h-5 text-yellow-500" />
              </div>
              <div className="text-3xl font-bold text-yellow-600">
                {documents?.filter(d => d.status === 'review').length || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Documents List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Recent Documents</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-muted-foreground mt-4">Loading documents...</p>
              </div>
            ) : !documents || documents.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No documents yet</h3>
                <p className="text-muted-foreground mb-6">Upload your first document to get started</p>
                <Link href="/documents/upload">
                  <Button size="lg">
                    <Upload className="w-5 h-5 mr-2" />
                    Upload Document
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-accent/5 transition-all"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-6 h-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="font-semibold truncate">{doc.fileName}</h3>
                          {getStatusBadge(doc.status)}
                          {doc.documentType && (
                            <Badge variant="outline" className="text-xs">
                              {doc.documentType}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          {doc.taxYear && <span>Tax Year: {doc.taxYear}</span>}
                          {doc.confidence !== null && (
                            <span className="flex items-center gap-1">
                              Confidence: <span className="font-medium text-foreground">{doc.confidence}%</span>
                            </span>
                          )}
                          {doc.category && (
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(doc.category)}`}>
                              {doc.category.replace('_', ' ')}
                            </span>
                          )}
                          <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(doc.status)}
                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Download className="w-4 h-4" />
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
