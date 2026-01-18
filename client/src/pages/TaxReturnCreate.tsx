import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { FileText, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Link, useLocation } from "wouter";
import { getLoginUrl } from "@/const";
import { useState } from "react";
import { toast } from "sonner";

export default function TaxReturnCreate() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    clientId: "",
    returnType: "",
    taxYear: "",
    filingStatus: "",
  });

  const { data: clients } = trpc.clients.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const createReturn = trpc.taxReturns.create.useMutation({
    onSuccess: () => {
      toast.success("Tax return created successfully!");
      navigate("/returns");
    },
    onError: (error: any) => {
      toast.error(`Failed to create return: ${error.message}`);
    },
  });

  const handleNext = () => {
    if (step === 1 && !formData.clientId) {
      toast.error("Please select a client");
      return;
    }
    if (step === 2 && (!formData.returnType || !formData.taxYear)) {
      toast.error("Please select return type and tax year");
      return;
    }
    if (step < 3) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = () => {
    if (!formData.clientId || !formData.returnType || !formData.taxYear) {
      toast.error("Please complete all required fields");
      return;
    }

    createReturn.mutate({
      clientId: parseInt(formData.clientId),
      returnType: formData.returnType.replace('-', '') as "1040" | "1120" | "1120S" | "1065",
      taxYear: parseInt(formData.taxYear),
      filingStatus: formData.filingStatus ? formData.filingStatus.replace('_filing_', '_') as any : undefined,
    });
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

  const selectedClient = clients?.find(c => c.id === parseInt(formData.clientId));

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
                <a className="text-sm font-medium hover:text-primary transition-colors">Tax Returns</a>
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
        <Link href="/returns">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Tax Returns
          </Button>
        </Link>

        {/* Page Header */}
        <div>
          <h1 className="text-4xl font-bold mb-2">Create Tax Return</h1>
          <p className="text-muted-foreground text-lg">Follow the wizard to create a new tax return</p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-4">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-4">
              <div className={`flex items-center gap-3 ${s <= step ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 ${
                  s < step ? 'bg-primary text-primary-foreground border-primary' :
                  s === step ? 'border-primary' : 'border-muted'
                }`}>
                  {s < step ? <Check className="w-5 h-5" /> : s}
                </div>
                <span className="font-medium hidden md:block">
                  {s === 1 ? 'Select Client' : s === 2 ? 'Return Details' : 'Review'}
                </span>
              </div>
              {s < 3 && <div className={`w-16 h-0.5 ${s < step ? 'bg-primary' : 'bg-muted'}`} />}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">
              {step === 1 && 'Select Client'}
              {step === 2 && 'Return Details'}
              {step === 3 && 'Review & Create'}
            </CardTitle>
            <CardDescription>
              {step === 1 && 'Choose the client for this tax return'}
              {step === 2 && 'Specify the return type and tax year'}
              {step === 3 && 'Review the information and create the return'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Step 1: Select Client */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="clientId" className="text-base font-semibold text-foreground">Client *</Label>
                  <Select 
                    value={formData.clientId} 
                    onValueChange={(value) => setFormData({ ...formData, clientId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a client" />
                    </SelectTrigger>
                    <SelectContent>
                      {clients?.map((client) => (
                        <SelectItem key={client.id} value={client.id.toString()}>
                          {client.clientType === 'business' 
                            ? client.businessName 
                            : `${client.firstName} ${client.lastName}`}
                          {client.ssn && ` (***-**-${client.ssn.slice(-4)})`}
                          {client.ein && ` (**-***${client.ein.slice(-4)})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedClient && (
                  <Card className="bg-muted/50">
                    <CardContent className="pt-6">
                      <h4 className="font-semibold mb-2">Selected Client</h4>
                      <div className="text-sm space-y-1">
                        <p><span className="font-medium">Name:</span> {
                          selectedClient.clientType === 'business' 
                            ? selectedClient.businessName 
                            : `${selectedClient.firstName} ${selectedClient.lastName}`
                        }</p>
                        {selectedClient.email && <p><span className="font-medium">Email:</span> {selectedClient.email}</p>}
                        {selectedClient.filingStatus && (
                          <p><span className="font-medium">Filing Status:</span> {selectedClient.filingStatus.replace('_', ' ')}</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* Step 2: Return Details */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="returnType" className="text-base font-semibold text-foreground">Return Type *</Label>
                    <Select 
                      value={formData.returnType} 
                      onValueChange={(value) => setFormData({ ...formData, returnType: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select return type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1040">Form 1040 - Individual Income Tax</SelectItem>
                        <SelectItem value="1120">Form 1120 - C Corporation</SelectItem>
                        <SelectItem value="1120-S">Form 1120-S - S Corporation</SelectItem>
                        <SelectItem value="1065">Form 1065 - Partnership</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="taxYear" className="text-base font-semibold text-foreground">Tax Year *</Label>
                    <Select 
                      value={formData.taxYear} 
                      onValueChange={(value) => setFormData({ ...formData, taxYear: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select tax year" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2026">2026</SelectItem>
                        <SelectItem value="2025">2025</SelectItem>
                        <SelectItem value="2024">2024</SelectItem>
                        <SelectItem value="2023">2023</SelectItem>
                        <SelectItem value="2022">2022</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {formData.returnType === "1040" && (
                  <div className="space-y-2">
                    <Label htmlFor="filingStatus" className="text-base font-semibold text-foreground">Filing Status</Label>
                    <Select 
                      value={formData.filingStatus} 
                      onValueChange={(value) => setFormData({ ...formData, filingStatus: value })}
                    >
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
                )}
              </div>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <div className="space-y-4">
                <Card className="bg-muted/50">
                  <CardHeader>
                    <CardTitle className="text-lg">Return Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <span className="font-semibold">Client:</span>{' '}
                      {selectedClient?.clientType === 'business' 
                        ? selectedClient.businessName 
                        : `${selectedClient?.firstName} ${selectedClient?.lastName}`}
                    </div>
                    <div>
                      <span className="font-semibold">Return Type:</span> Form {formData.returnType}
                    </div>
                    <div>
                      <span className="font-semibold">Tax Year:</span> {formData.taxYear}
                    </div>
                    {formData.filingStatus && (
                      <div>
                        <span className="font-semibold">Filing Status:</span>{' '}
                        {formData.filingStatus.replace('_', ' ')}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm">
                  <p className="font-medium text-blue-900 mb-1">Next Steps</p>
                  <p className="text-blue-700">
                    After creating this return, you'll be able to import data from uploaded documents and fill in the form fields.
                  </p>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleBack}
                disabled={step === 1}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>

              {step < 3 ? (
                <Button type="button" size="lg" onClick={handleNext}>
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button type="button" size="lg" onClick={handleSubmit} disabled={createReturn.isPending}>
                  {createReturn.isPending ? "Creating..." : "Create Tax Return"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
