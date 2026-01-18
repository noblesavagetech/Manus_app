import { eq, and, gte, lte, sql, desc } from "drizzle-orm";
import { getDb } from "./db";
import { 
  bookkeepingTransactions, 
  clients, 
  taxReturns,
  documents 
} from "../drizzle/schema";

// ============ TAX SAVINGS OPPORTUNITIES ============

export interface TaxSavingsOpportunity {
  id: string;
  title: string;
  description: string;
  potentialSavings: number; // in cents
  priority: "high" | "medium" | "low";
  category: string;
  actionItems: string[];
}

export async function getTaxSavingsOpportunities(clientId: number): Promise<TaxSavingsOpportunity[]> {
  const db = await getDb();
  if (!db) return [];

  // Get client info
  const clientResult = await db.select().from(clients).where(eq(clients.id, clientId)).limit(1);
  if (clientResult.length === 0) return [];
  
  const client = clientResult[0];
  const opportunities: TaxSavingsOpportunity[] = [];

  // Get transactions for analysis
  const now = new Date();
  const yearStart = new Date(now.getFullYear(), 0, 1);
  const transactions = await db
    .select()
    .from(bookkeepingTransactions)
    .where(
      and(
        eq(bookkeepingTransactions.clientId, clientId),
        gte(bookkeepingTransactions.transactionDate, yearStart)
      )
    );

  // Calculate totals
  const revenue = transactions
    .filter(t => t.category === 'revenue')
    .reduce((sum, t) => sum + (t.amount || 0), 0) / 100;

  const expenses = transactions
    .filter(t => t.category === 'expense')
    .reduce((sum, t) => sum + Math.abs(t.amount || 0), 0) / 100;

  // Opportunity 1: Home Office Deduction
  const homeOfficeExpenses = transactions.filter(t => 
    t.category === 'office_expense' || t.vendor?.toLowerCase().includes('internet') || 
    t.vendor?.toLowerCase().includes('utilities')
  );
  if (homeOfficeExpenses.length > 0 && client.clientType === 'individual') {
    opportunities.push({
      id: 'home-office',
      title: 'Home Office Deduction',
      description: 'You may qualify for home office deductions based on your business expenses',
      potentialSavings: Math.floor(revenue * 0.02 * 100), // Estimate 2% of revenue
      priority: 'high',
      category: 'Deductions',
      actionItems: [
        'Measure your dedicated home office space',
        'Calculate percentage of home used for business',
        'Gather utility and mortgage/rent statements'
      ]
    });
  }

  // Opportunity 2: Retirement Contributions
  if (revenue > 50000 && client.clientType === 'business') {
    opportunities.push({
      id: 'retirement',
      title: 'SEP-IRA or Solo 401(k) Contribution',
      description: 'Maximize tax-deferred retirement savings while reducing taxable income',
      potentialSavings: Math.floor(revenue * 0.25 * 0.35 * 100), // 25% of income at 35% tax rate
      priority: 'high',
      category: 'Tax Deferral',
      actionItems: [
        'Open SEP-IRA or Solo 401(k) account before year-end',
        'Calculate maximum contribution limit',
        'Make contribution before tax deadline'
      ]
    });
  }

  // Opportunity 3: Equipment Purchases (Section 179)
  if (revenue > 30000) {
    opportunities.push({
      id: 'section-179',
      title: 'Section 179 Equipment Deduction',
      description: 'Deduct the full cost of qualifying equipment purchased this year',
      potentialSavings: Math.floor(10000 * 0.30 * 100), // $10k equipment at 30% tax rate
      priority: 'medium',
      category: 'Deductions',
      actionItems: [
        'Identify needed business equipment or vehicles',
        'Make purchases before December 31st',
        'Keep all receipts and documentation'
      ]
    });
  }

  // Opportunity 4: Quarterly Estimated Taxes
  const hasEstimatedPayments = transactions.some(t => 
    t.description?.toLowerCase().includes('estimated tax') ||
    t.description?.toLowerCase().includes('quarterly tax')
  );
  if (!hasEstimatedPayments && revenue > 10000) {
    opportunities.push({
      id: 'estimated-taxes',
      title: 'Set Up Quarterly Estimated Tax Payments',
      description: 'Avoid underpayment penalties by making quarterly estimated tax payments',
      potentialSavings: Math.floor(revenue * 0.005 * 100), // Save 0.5% in penalties
      priority: 'high',
      category: 'Compliance',
      actionItems: [
        'Calculate quarterly tax obligation',
        'Set up automatic payments with IRS',
        'Mark calendar for Q1, Q2, Q3, Q4 deadlines'
      ]
    });
  }

  // Opportunity 5: Mileage Deduction
  const mileageExpenses = transactions.filter(t => 
    t.category === 'vehicle' || t.vendor?.toLowerCase().includes('gas') ||
    t.vendor?.toLowerCase().includes('parking')
  );
  if (mileageExpenses.length > 5) {
    opportunities.push({
      id: 'mileage',
      title: 'Business Mileage Tracking',
      description: 'Track business miles to maximize your vehicle deduction',
      potentialSavings: Math.floor(5000 * 0.655 * 0.30 * 100), // 5000 miles at $0.655/mile, 30% tax rate
      priority: 'medium',
      category: 'Deductions',
      actionItems: [
        'Start using mileage tracking app',
        'Log all business trips with purpose',
        'Keep records of dates, destinations, and business purpose'
      ]
    });
  }

  // Opportunity 6: Health Insurance Deduction
  if (client.clientType === 'individual') {
    opportunities.push({
      id: 'health-insurance',
      title: 'Self-Employed Health Insurance Deduction',
      description: 'Deduct health insurance premiums as an adjustment to income',
      potentialSavings: Math.floor(12000 * 0.30 * 100), // $12k annual premium at 30% tax rate
      priority: 'medium',
      category: 'Deductions',
      actionItems: [
        'Gather health insurance premium statements',
        'Verify policy is in your name',
        'Include dental and long-term care premiums'
      ]
    });
  }

  return opportunities.sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
}

// ============ UPCOMING DEADLINES ============

export interface TaxDeadline {
  id: string;
  title: string;
  date: Date;
  daysUntil: number;
  priority: "urgent" | "upcoming" | "future";
  description: string;
  type: "filing" | "payment" | "estimated" | "extension";
}

export async function getUpcomingDeadlines(clientId: number): Promise<TaxDeadline[]> {
  const db = await getDb();
  if (!db) return [];

  const now = new Date();
  const currentYear = now.getFullYear();
  const deadlines: TaxDeadline[] = [];

  // Helper to calculate days until
  const daysUntil = (date: Date) => Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  // Helper to determine priority
  const getPriority = (days: number): "urgent" | "upcoming" | "future" => {
    if (days < 0) return "urgent";
    if (days <= 30) return "urgent";
    if (days <= 60) return "upcoming";
    return "future";
  };

  // Q1 Estimated Tax (April 15)
  const q1Date = new Date(currentYear, 3, 15); // April 15
  if (q1Date > now || daysUntil(q1Date) > -30) {
    deadlines.push({
      id: 'q1-estimated',
      title: 'Q1 Estimated Tax Payment',
      date: q1Date,
      daysUntil: daysUntil(q1Date),
      priority: getPriority(daysUntil(q1Date)),
      description: 'First quarter estimated tax payment due',
      type: 'estimated'
    });
  }

  // Q2 Estimated Tax (June 15)
  const q2Date = new Date(currentYear, 5, 15); // June 15
  if (q2Date > now || daysUntil(q2Date) > -30) {
    deadlines.push({
      id: 'q2-estimated',
      title: 'Q2 Estimated Tax Payment',
      date: q2Date,
      daysUntil: daysUntil(q2Date),
      priority: getPriority(daysUntil(q2Date)),
      description: 'Second quarter estimated tax payment due',
      type: 'estimated'
    });
  }

  // Q3 Estimated Tax (September 15)
  const q3Date = new Date(currentYear, 8, 15); // September 15
  if (q3Date > now || daysUntil(q3Date) > -30) {
    deadlines.push({
      id: 'q3-estimated',
      title: 'Q3 Estimated Tax Payment',
      date: q3Date,
      daysUntil: daysUntil(q3Date),
      priority: getPriority(daysUntil(q3Date)),
      description: 'Third quarter estimated tax payment due',
      type: 'estimated'
    });
  }

  // Q4 Estimated Tax (January 15 of next year)
  const q4Date = new Date(currentYear + 1, 0, 15); // January 15
  if (daysUntil(q4Date) <= 90) {
    deadlines.push({
      id: 'q4-estimated',
      title: 'Q4 Estimated Tax Payment',
      date: q4Date,
      daysUntil: daysUntil(q4Date),
      priority: getPriority(daysUntil(q4Date)),
      description: 'Fourth quarter estimated tax payment due',
      type: 'estimated'
    });
  }

  // Tax Filing Deadline (April 15)
  const filingDate = new Date(currentYear, 3, 15);
  if (daysUntil(filingDate) <= 120 && daysUntil(filingDate) > -30) {
    deadlines.push({
      id: 'tax-filing',
      title: 'Tax Return Filing Deadline',
      date: filingDate,
      daysUntil: daysUntil(filingDate),
      priority: getPriority(daysUntil(filingDate)),
      description: 'Individual and business tax returns due',
      type: 'filing'
    });
  }

  // Extension Deadline (October 15)
  const extensionDate = new Date(currentYear, 9, 15);
  if (daysUntil(extensionDate) <= 120 && daysUntil(extensionDate) > -30) {
    deadlines.push({
      id: 'extension-deadline',
      title: 'Extension Filing Deadline',
      date: extensionDate,
      daysUntil: daysUntil(extensionDate),
      priority: getPriority(daysUntil(extensionDate)),
      description: 'Final deadline for extended returns',
      type: 'extension'
    });
  }

  return deadlines.sort((a, b) => a.daysUntil - b.daysUntil);
}

// ============ INDUSTRY BENCHMARKS ============

export interface IndustryBenchmark {
  metric: string;
  clientValue: number;
  industryAverage: number;
  percentile: number;
  status: "above" | "at" | "below";
  description: string;
}

export async function getIndustryBenchmarks(clientId: number): Promise<IndustryBenchmark[]> {
  const db = await getDb();
  if (!db) return [];

  // Get client transactions
  const now = new Date();
  const yearStart = new Date(now.getFullYear(), 0, 1);
  const transactions = await db
    .select()
    .from(bookkeepingTransactions)
    .where(
      and(
        eq(bookkeepingTransactions.clientId, clientId),
        gte(bookkeepingTransactions.transactionDate, yearStart)
      )
    );

  const revenue = transactions
    .filter(t => t.category === 'revenue')
    .reduce((sum, t) => sum + (t.amount || 0), 0) / 100;

  const expenses = transactions
    .filter(t => t.category === 'expense')
    .reduce((sum, t) => sum + Math.abs(t.amount || 0), 0) / 100;

  const netIncome = revenue - expenses;
  const profitMargin = revenue > 0 ? (netIncome / revenue) * 100 : 0;
  const expenseRatio = revenue > 0 ? (expenses / revenue) * 100 : 0;

  // Industry averages (these would come from a database in production)
  const benchmarks: IndustryBenchmark[] = [
    {
      metric: 'Profit Margin',
      clientValue: profitMargin,
      industryAverage: 15,
      percentile: profitMargin > 15 ? 75 : profitMargin > 10 ? 50 : 25,
      status: profitMargin > 15 ? 'above' : profitMargin >= 10 ? 'at' : 'below',
      description: 'Net profit as percentage of revenue'
    },
    {
      metric: 'Operating Expense Ratio',
      clientValue: expenseRatio,
      industryAverage: 65,
      percentile: expenseRatio < 65 ? 75 : expenseRatio < 75 ? 50 : 25,
      status: expenseRatio < 65 ? 'above' : expenseRatio <= 75 ? 'at' : 'below',
      description: 'Operating expenses as percentage of revenue'
    },
    {
      metric: 'Revenue per Employee',
      clientValue: revenue / 5, // Assuming 5 employees
      industryAverage: 150000,
      percentile: (revenue / 5) > 150000 ? 75 : (revenue / 5) > 100000 ? 50 : 25,
      status: (revenue / 5) > 150000 ? 'above' : (revenue / 5) >= 100000 ? 'at' : 'below',
      description: 'Average revenue generated per employee'
    }
  ];

  return benchmarks;
}

// ============ YEAR-END PLANNING CHECKLIST ============

export interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  category: string;
  completed: boolean;
  priority: "high" | "medium" | "low";
  deadline?: Date;
}

export async function getYearEndChecklist(clientId: number): Promise<ChecklistItem[]> {
  const checklist: ChecklistItem[] = [
    {
      id: 'review-expenses',
      title: 'Review and Categorize All Expenses',
      description: 'Ensure all business expenses are properly categorized and documented',
      category: 'Bookkeeping',
      completed: false,
      priority: 'high',
      deadline: new Date(new Date().getFullYear(), 11, 31)
    },
    {
      id: 'equipment-purchases',
      title: 'Make Equipment Purchases',
      description: 'Purchase needed equipment before year-end to claim Section 179 deduction',
      category: 'Tax Planning',
      completed: false,
      priority: 'high',
      deadline: new Date(new Date().getFullYear(), 11, 31)
    },
    {
      id: 'retirement-contribution',
      title: 'Maximize Retirement Contributions',
      description: 'Make maximum allowable retirement plan contributions',
      category: 'Tax Planning',
      completed: false,
      priority: 'high',
      deadline: new Date(new Date().getFullYear(), 11, 31)
    },
    {
      id: 'inventory-count',
      title: 'Conduct Physical Inventory Count',
      description: 'Count and value all inventory on hand',
      category: 'Bookkeeping',
      completed: false,
      priority: 'medium',
      deadline: new Date(new Date().getFullYear(), 11, 31)
    },
    {
      id: 'reconcile-accounts',
      title: 'Reconcile All Bank and Credit Card Accounts',
      description: 'Ensure all accounts are reconciled through December 31st',
      category: 'Bookkeeping',
      completed: false,
      priority: 'high',
      deadline: new Date(new Date().getFullYear() + 1, 0, 15)
    },
    {
      id: 'collect-1099-info',
      title: 'Collect 1099 Information from Contractors',
      description: 'Gather W-9 forms from all contractors paid $600 or more',
      category: 'Compliance',
      completed: false,
      priority: 'high',
      deadline: new Date(new Date().getFullYear() + 1, 0, 31)
    },
    {
      id: 'issue-1099s',
      title: 'Issue 1099 Forms to Contractors',
      description: 'Prepare and mail 1099-NEC forms to qualifying contractors',
      category: 'Compliance',
      completed: false,
      priority: 'high',
      deadline: new Date(new Date().getFullYear() + 1, 0, 31)
    },
    {
      id: 'review-depreciation',
      title: 'Review Depreciation Schedules',
      description: 'Update depreciation for all assets',
      category: 'Tax Planning',
      completed: false,
      priority: 'medium',
      deadline: new Date(new Date().getFullYear() + 1, 2, 15)
    },
    {
      id: 'gather-documents',
      title: 'Gather All Tax Documents',
      description: 'Collect W-2s, 1099s, receipts, and other tax documents',
      category: 'Tax Preparation',
      completed: false,
      priority: 'high',
      deadline: new Date(new Date().getFullYear() + 1, 2, 1)
    },
    {
      id: 'schedule-tax-meeting',
      title: 'Schedule Tax Planning Meeting',
      description: 'Meet with tax professional to review situation and plan ahead',
      category: 'Tax Planning',
      completed: false,
      priority: 'medium',
      deadline: new Date(new Date().getFullYear() + 1, 2, 15)
    }
  ];

  return checklist;
}

// ============ QUICK ALERTS ============

export interface QuickAlert {
  id: string;
  title: string;
  message: string;
  severity: "error" | "warning" | "info";
  actionUrl?: string;
  actionLabel?: string;
}

export async function getQuickAlerts(clientId: number): Promise<QuickAlert[]> {
  const db = await getDb();
  if (!db) return [];

  const alerts: QuickAlert[] = [];
  const now = new Date();

  // Check for missing documents
  const docs = await db
    .select()
    .from(documents)
    .where(eq(documents.clientId, clientId));

  const pendingDocs = docs.filter(d => d.status === 'processing' || d.status === 'review');
  if (pendingDocs.length > 0) {
    alerts.push({
      id: 'pending-docs',
      title: 'Documents Pending Review',
      message: `${pendingDocs.length} document(s) need your attention`,
      severity: 'warning',
      actionUrl: '/documents',
      actionLabel: 'Review Documents'
    });
  }

  // Check for unusual expenses
  const transactions = await db
    .select()
    .from(bookkeepingTransactions)
    .where(
      and(
        eq(bookkeepingTransactions.clientId, clientId),
        gte(bookkeepingTransactions.transactionDate, new Date(now.getFullYear(), now.getMonth() - 1, 1))
      )
    );

  const avgExpense = transactions
    .filter(t => t.category === 'expense')
    .reduce((sum, t) => sum + Math.abs(t.amount || 0), 0) / Math.max(transactions.length, 1);

  const unusualExpenses = transactions.filter(t => 
    t.category === 'expense' && Math.abs(t.amount || 0) > avgExpense * 3
  );

  if (unusualExpenses.length > 0) {
    alerts.push({
      id: 'unusual-expenses',
      title: 'Unusual Expenses Detected',
      message: `${unusualExpenses.length} expense(s) significantly higher than average`,
      severity: 'info',
      actionUrl: '/reports',
      actionLabel: 'Review Expenses'
    });
  }

  // Check for upcoming estimated tax
  const nextQuarter = new Date();
  nextQuarter.setMonth(Math.ceil((now.getMonth() + 1) / 3) * 3);
  const daysUntilQuarter = Math.ceil((nextQuarter.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (daysUntilQuarter <= 30) {
    alerts.push({
      id: 'estimated-tax-due',
      title: 'Estimated Tax Payment Due Soon',
      message: `Quarterly estimated tax payment due in ${daysUntilQuarter} days`,
      severity: 'warning',
      actionUrl: '/insights',
      actionLabel: 'View Deadlines'
    });
  }

  return alerts;
}
