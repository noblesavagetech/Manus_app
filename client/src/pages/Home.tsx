import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { FileText, TrendingUp, Users, Zap, Shield, Clock, CheckCircle, ArrowRight, BarChart3, FileCheck, Play } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";
import { Link } from "wouter";
import { Footer } from "@/components/Footer";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background via-background to-muted/30">
      {/* Navigation */}
      <nav className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="px-4 py-2 rounded-xl bg-white border-2 border-slate-200/80 shadow-lg transition-all duration-300 group-hover:shadow-xl group-hover:border-slate-300 group-hover:-translate-y-0.5">
              <img 
                src="/bba-logo.png" 
                alt="BBA Services" 
                className="h-11 w-auto transition-all duration-300 group-hover:scale-105" 
                style={{ filter: 'contrast(1.1) saturate(1.05)' }}
              />
            </div>
          </Link>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-muted-foreground">Welcome, {user?.name}</span>
                <Link href="/dashboard">
                  <Button>Go to Dashboard</Button>
                </Link>
              </>
            ) : (
              <>
                <a href={getLoginUrl()}>
                  <Button variant="ghost">Sign In</Button>
                </a>
                <a href={getLoginUrl()}>
                  <Button>Get Started</Button>
                </a>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5"></div>
        <div className="container relative">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary border border-primary/20">
              <Zap className="w-4 h-4" />
              <span className="text-sm font-medium">AI-Powered Tax Intelligence</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold leading-tight">
              Stay Compliant, Funding-Ready,{" "}
              <span className="bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
                and In Control
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              BBA Services combines expert tax preparation, intelligent bookkeeping, and real-time financial insights 
              to keep your business compliant, investor-ready, and financially healthy—all in one platform.
            </p>
            <div className="flex items-center justify-center gap-4 pt-4">
              <a href={getLoginUrl()}>
                <Button size="lg" className="text-lg px-8 h-14 shadow-lg shadow-primary/20">
                  Start Free Trial
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </a>
              <Dialog open={demoOpen} onOpenChange={setDemoOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" variant="outline" className="text-lg px-8 h-14">
                    <Play className="mr-2 w-5 h-5" />
                    Watch Demo
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl">
                  <DialogHeader>
                    <DialogTitle className="text-2xl">See BBA Services in Action</DialogTitle>
                    <DialogDescription>
                      Watch how our intelligent platform transforms tax compliance and financial management
                    </DialogDescription>
                  </DialogHeader>
                  <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                    <div className="text-center space-y-4">
                      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                        <Play className="w-10 h-10 text-primary" />
                      </div>
                      <p className="text-muted-foreground">Demo video coming soon</p>
                      <p className="text-sm text-muted-foreground">Experience the power of AI-driven financial intelligence</p>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            <div className="flex items-center justify-center gap-8 pt-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-primary" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-primary" />
                <span>14-day free trial</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-primary" />
                <span>Cancel anytime</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-muted/30">
        <div className="container">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl md:text-5xl font-bold">
              Complete Financial Command Center
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              From tax compliance to cash flow forecasting, BBA Services delivers the intelligence you need to run your business with confidence
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-2 hover:border-primary/50 transition-all hover:shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <FileCheck className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-2xl">Automated Document Processing</CardTitle>
                <CardDescription className="text-base">
                  Upload any tax document and watch our AI instantly classify, extract, and organize the data—W-2s, 1099s, K-1s, receipts, and more
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-all hover:shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-accent" />
                </div>
                <CardTitle className="text-2xl">Real-Time Financial Intelligence</CardTitle>
                <CardDescription className="text-base">
                  Track 7 critical KPIs including cash runway, profit margins, and tax exposure—updated automatically as transactions flow in
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-all hover:shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-secondary" />
                </div>
                <CardTitle className="text-2xl">Intelligent Bookkeeping</CardTitle>
                <CardDescription className="text-base">
                  AI categorizes every transaction, reconciles accounts, and maintains your books automatically—no manual data entry required
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-all hover:shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-2xl">Complete Tax Preparation</CardTitle>
                <CardDescription className="text-base">
                  Prepare individual and business returns (1040, 1120, 1120-S, 1065) with auto-calculated fields and built-in compliance checks
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-all hover:shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <BarChart3 className="w-6 h-6 text-accent" />
                </div>
                <CardTitle className="text-2xl">Investor-Ready Reports</CardTitle>
                <CardDescription className="text-base">
                  Generate P&L, balance sheets, cash flow statements, and financial ratios instantly—perfect for lenders, investors, and audits
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-all hover:shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center mb-4">
                  <Clock className="w-6 h-6 text-secondary" />
                </div>
                <CardTitle className="text-2xl">Proactive Tax Planning</CardTitle>
                <CardDescription className="text-base">
                  Get AI-powered insights on tax-saving opportunities, estimated liabilities, and strategic recommendations throughout the year
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <h2 className="text-4xl md:text-5xl font-bold leading-tight">
                Built for Tax Professionals Who Value Precision
              </h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Shield className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Bank-Level Security</h3>
                    <p className="text-muted-foreground">
                      Your client data is encrypted at rest and in transit with enterprise-grade security protocols
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Accuracy Guaranteed</h3>
                    <p className="text-muted-foreground">
                      95%+ extraction accuracy with built-in validation rules and confidence scoring
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-secondary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Lightning Fast Processing</h3>
                    <p className="text-muted-foreground">
                      Process hundreds of documents in minutes, not hours. Real-time status updates keep you informed
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-2xl bg-gradient-to-br from-primary/20 via-accent/20 to-secondary/20 p-8 flex items-center justify-center">
                <div className="text-center space-y-4">
                  <div className="text-6xl font-bold text-primary">95%+</div>
                  <div className="text-xl font-semibold">Extraction Accuracy</div>
                  <div className="text-muted-foreground">Powered by AI</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-primary to-accent text-primary-foreground">
        <div className="container text-center space-y-8">
          <h2 className="text-4xl md:text-5xl font-bold">
            Ready to Transform Your Tax Practice?
          </h2>
          <p className="text-xl opacity-90 max-w-2xl mx-auto">
            Join hundreds of tax professionals who have already automated their document processing workflow
          </p>
          <div className="flex items-center justify-center gap-4 pt-4">
            <a href={getLoginUrl()}>
              <Button size="lg" variant="secondary" className="text-lg px-8 h-14 shadow-lg">
                Start Free Trial
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </a>
            <Button size="lg" variant="outline" className="text-lg px-8 h-14 bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10">
              Schedule Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
}
