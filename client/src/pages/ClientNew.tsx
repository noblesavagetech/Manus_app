import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { FileText, ArrowLeft } from "lucide-react";
import { Link, useLocation } from "wouter";
import { getLoginUrl } from "@/const";
import { useState } from "react";
import { toast } from "sonner";

export default function ClientNew() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const [clientType, setClientType] = useState<"individual" | "business">("individual");

  const createClient = trpc.clients.create.useMutation({
    onSuccess: () => {
      toast.success("Client created successfully!");
      navigate("/clients");
    },
    onError: (error) => {
      toast.error(`Failed to create client: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const data: any = {
      clientType,
    };

    if (clientType === "individual") {
      data.firstName = formData.get("firstName") as string;
      data.lastName = formData.get("lastName") as string;
      data.ssn = formData.get("ssn") as string;
      data.filingStatus = formData.get("filingStatus") as string;
    } else {
      data.businessName = formData.get("businessName") as string;
      data.ein = formData.get("ein") as string;
      data.entityType = formData.get("entityType") as string;
    }

    data.email = formData.get("email") as string;
    data.phone = formData.get("phone") as string;
    data.address = formData.get("address") as string;
    data.city = formData.get("city") as string;
    data.state = formData.get("state") as string;
    data.zipCode = formData.get("zipCode") as string;

    createClient.mutate(data);
  };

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

      <main className="container py-8 space-y-8 max-w-4xl">
        {/* Back Button */}
        <Link href="/clients">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Clients
          </Button>
        </Link>

        {/* Page Header */}
        <div>
          <h1 className="text-4xl font-bold mb-2">Add New Client</h1>
          <p className="text-muted-foreground text-lg">Create a new client profile for tax preparation</p>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Client Information</CardTitle>
            <CardDescription>Fill in the details below to create a new client profile</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Client Type Tabs */}
              <Tabs value={clientType} onValueChange={(v) => setClientType(v as "individual" | "business")}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="individual">Individual</TabsTrigger>
                  <TabsTrigger value="business">Business</TabsTrigger>
                </TabsList>

                <TabsContent value="individual" className="space-y-6 mt-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="firstName" className="text-base font-semibold text-foreground">First Name *</Label>
                      <Input id="firstName" name="firstName" required placeholder="John" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName" className="text-base font-semibold text-foreground">Last Name *</Label>
                      <Input id="lastName" name="lastName" required placeholder="Doe" />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="ssn" className="text-base font-semibold text-foreground">Social Security Number *</Label>
                      <Input id="ssn" name="ssn" required placeholder="123-45-6789" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="filingStatus" className="text-base font-semibold text-foreground">Filing Status *</Label>
                      <Select name="filingStatus" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select filing status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="single">Single</SelectItem>
                          <SelectItem value="married_filing_jointly">Married Filing Jointly</SelectItem>
                          <SelectItem value="married_filing_separately">Married Filing Separately</SelectItem>
                          <SelectItem value="head_of_household">Head of Household</SelectItem>
                          <SelectItem value="qualifying_widow">Qualifying Widow(er)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="business" className="space-y-6 mt-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="businessName" className="text-base font-semibold text-foreground">Business Name *</Label>
                      <Input id="businessName" name="businessName" required placeholder="Acme Corporation" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ein" className="text-base font-semibold text-foreground">EIN *</Label>
                      <Input id="ein" name="ein" required placeholder="12-3456789" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="entityType" className="text-base font-semibold text-foreground">Entity Type *</Label>
                    <Select name="entityType" required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select entity type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sole_proprietorship">Sole Proprietorship</SelectItem>
                        <SelectItem value="partnership">Partnership</SelectItem>
                        <SelectItem value="c_corp">C Corporation</SelectItem>
                        <SelectItem value="s_corp">S Corporation</SelectItem>
                        <SelectItem value="llc">LLC</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Contact Information */}
              <div className="space-y-6 pt-6 border-t">
                <h3 className="text-xl font-semibold">Contact Information</h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-base font-semibold text-foreground">Email</Label>
                    <Input id="email" name="email" type="email" placeholder="john@example.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-base font-semibold text-foreground">Phone</Label>
                    <Input id="phone" name="phone" type="tel" placeholder="(555) 123-4567" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address" className="text-base font-semibold text-foreground">Street Address</Label>
                  <Input id="address" name="address" placeholder="123 Main St" />
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="city" className="text-base font-semibold text-foreground">City</Label>
                    <Input id="city" name="city" placeholder="New York" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state" className="text-base font-semibold text-foreground">State</Label>
                    <Input id="state" name="state" placeholder="NY" maxLength={2} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="zipCode" className="text-base font-semibold text-foreground">ZIP Code</Label>
                    <Input id="zipCode" name="zipCode" placeholder="10001" />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-4 pt-6">
                <Button type="submit" size="lg" disabled={createClient.isPending}>
                  {createClient.isPending ? "Creating..." : "Create Client"}
                </Button>
                <Link href="/clients">
                  <Button type="button" variant="outline" size="lg">
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
