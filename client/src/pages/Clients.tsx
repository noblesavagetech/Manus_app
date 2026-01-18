import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Users, Search, Plus, Building2, User, Mail, Phone, MapPin, FileText } from "lucide-react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";
import { useState } from "react";

export default function Clients() {
  const { isAuthenticated, loading } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: clients, isLoading } = trpc.clients.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: searchResults } = trpc.clients.search.useQuery(
    { searchTerm },
    { enabled: isAuthenticated && searchTerm.length > 2 }
  );

  const displayClients = searchTerm.length > 2 ? searchResults : clients;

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
                <a className="text-sm font-medium hover:text-primary transition-colors">Clients</a>
              </Link>
              <Link href="/documents">
                <a className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Documents</a>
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
            <h1 className="text-4xl font-bold mb-2">Clients</h1>
            <p className="text-muted-foreground text-lg">Manage your tax clients and their information</p>
          </div>
          <Link href="/clients/new">
            <Button size="lg" className="shadow-md">
              <Plus className="w-5 h-5 mr-2" />
              Add Client
            </Button>
          </Link>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search by name, SSN, EIN, or email..."
                  className="pl-10 h-12"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button variant="outline" size="lg">
                <Users className="w-5 h-5 mr-2" />
                All Clients
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Clients List */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-muted-foreground mt-4">Loading clients...</p>
          </div>
        ) : !displayClients || displayClients.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No clients yet</h3>
              <p className="text-muted-foreground mb-6">
                {searchTerm ? "No clients match your search criteria" : "Get started by adding your first client"}
              </p>
              {!searchTerm && (
                <Link href="/clients/new">
                  <Button size="lg">
                    <Plus className="w-5 h-5 mr-2" />
                    Add Your First Client
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {displayClients.map((client) => (
              <Card key={client.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
                        {client.clientType === 'business' ? (
                          <Building2 className="w-6 h-6 text-primary" />
                        ) : (
                          <User className="w-6 h-6 text-primary" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <CardTitle className="text-2xl">
                            {client.clientType === 'business' 
                              ? client.businessName 
                              : `${client.firstName} ${client.lastName}`}
                          </CardTitle>
                          <Badge variant={client.clientType === 'business' ? 'default' : 'secondary'}>
                            {client.clientType === 'business' ? 'Business' : 'Individual'}
                          </Badge>
                        </div>
                        <div className="grid md:grid-cols-2 gap-x-6 gap-y-2 text-sm text-muted-foreground">
                          {client.email && (
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4" />
                              <span>{client.email}</span>
                            </div>
                          )}
                          {client.phone && (
                            <div className="flex items-center gap-2">
                              <Phone className="w-4 h-4" />
                              <span>{client.phone}</span>
                            </div>
                          )}
                          {(client.city || client.state) && (
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4" />
                              <span>{[client.city, client.state].filter(Boolean).join(', ')}</span>
                            </div>
                          )}
                          {client.ssn && (
                            <div className="flex items-center gap-2">
                              <span className="font-medium">SSN:</span>
                              <span>***-**-{client.ssn.slice(-4)}</span>
                            </div>
                          )}
                          {client.ein && (
                            <div className="flex items-center gap-2">
                              <span className="font-medium">EIN:</span>
                              <span>**-***{client.ein.slice(-4)}</span>
                            </div>
                          )}
                          {client.filingStatus && (
                            <div className="flex items-center gap-2">
                              <span className="font-medium">Filing Status:</span>
                              <span className="capitalize">{client.filingStatus.replace('_', ' ')}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={`/clients/${client.id}`}>
                        <Button variant="outline">View Details</Button>
                      </Link>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
