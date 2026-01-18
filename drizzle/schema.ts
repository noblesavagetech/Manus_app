import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Client table - stores tax clients (individuals and businesses)
 */
export const clients = mysqlTable("clients", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  clientType: mysqlEnum("clientType", ["individual", "business"]).notNull(),
  firstName: varchar("firstName", { length: 100 }),
  lastName: varchar("lastName", { length: 100 }),
  businessName: varchar("businessName", { length: 255 }),
  ssn: varchar("ssn", { length: 11 }), // Format: XXX-XX-XXXX
  ein: varchar("ein", { length: 10 }), // Format: XX-XXXXXXX
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 2 }),
  zipCode: varchar("zipCode", { length: 10 }),
  dateOfBirth: timestamp("dateOfBirth"),
  filingStatus: mysqlEnum("filingStatus", ["single", "married_joint", "married_separate", "head_of_household", "qualifying_widow"]),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Client = typeof clients.$inferSelect;
export type InsertClient = typeof clients.$inferInsert;

/**
 * Document table - stores uploaded tax documents
 */
export const documents = mysqlTable("documents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  clientId: int("clientId").references(() => clients.id),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileKey: varchar("fileKey", { length: 512 }).notNull(),
  fileUrl: text("fileUrl").notNull(),
  mimeType: varchar("mimeType", { length: 100 }),
  fileSize: int("fileSize"),
  documentType: varchar("documentType", { length: 100 }), // W-2, 1099-NEC, etc.
  taxYear: int("taxYear"),
  status: mysqlEnum("status", ["uploaded", "processing", "completed", "failed", "review"]).default("uploaded").notNull(),
  confidence: int("confidence"), // 0-100
  extractedData: text("extractedData"), // JSON string
  category: mysqlEnum("category", ["income", "expense", "asset", "liability", "tax_form", "financial_statement", "identification", "other"]),
  processingError: text("processingError"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;

/**
 * Tax Return table - stores tax return data
 */
export const taxReturns = mysqlTable("taxReturns", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  clientId: int("clientId").notNull().references(() => clients.id),
  returnType: mysqlEnum("returnType", ["1040", "1120", "1120S", "1065"]).notNull(),
  taxYear: int("taxYear").notNull(),
  filingStatus: mysqlEnum("filingStatus", ["single", "married_joint", "married_separate", "head_of_household", "qualifying_widow"]),
  status: mysqlEnum("status", ["draft", "in_progress", "review", "completed", "filed", "amended"]).default("draft").notNull(),
  formData: text("formData"), // JSON string
  calculations: text("calculations"), // JSON string
  totalIncome: int("totalIncome"),
  adjustedGrossIncome: int("adjustedGrossIncome"),
  taxableIncome: int("taxableIncome"),
  totalTax: int("totalTax"),
  totalPayments: int("totalPayments"),
  refundAmount: int("refundAmount"),
  amountOwed: int("amountOwed"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TaxReturn = typeof taxReturns.$inferSelect;
export type InsertTaxReturn = typeof taxReturns.$inferInsert;

/**
 * Financial Report table - stores P&L and Balance Sheet data
 */
export const financialReports = mysqlTable("financialReports", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  clientId: int("clientId").notNull().references(() => clients.id),
  reportType: mysqlEnum("reportType", ["profit_loss", "balance_sheet", "cash_flow", "trial_balance"]).notNull(),
  periodStart: timestamp("periodStart").notNull(),
  periodEnd: timestamp("periodEnd").notNull(),
  reportData: text("reportData"), // JSON string
  totalRevenue: int("totalRevenue"),
  totalExpenses: int("totalExpenses"),
  netIncome: int("netIncome"),
  totalAssets: int("totalAssets"),
  totalLiabilities: int("totalLiabilities"),
  totalEquity: int("totalEquity"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FinancialReport = typeof financialReports.$inferSelect;
export type InsertFinancialReport = typeof financialReports.$inferInsert;

/**
 * Transaction table - stores categorized transactions
 */
export const transactions = mysqlTable("transactions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  clientId: int("clientId").notNull().references(() => clients.id),
  documentId: int("documentId").references(() => documents.id),
  transactionDate: timestamp("transactionDate").notNull(),
  description: text("description"),
  amount: int("amount").notNull(), // in cents
  transactionType: mysqlEnum("transactionType", ["income", "expense"]).notNull(),
  category: varchar("category", { length: 100 }),
  vendor: varchar("vendor", { length: 255 }),
  paymentMethod: varchar("paymentMethod", { length: 50 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = typeof transactions.$inferInsert;

/**
 * Chart of Accounts - stores account structure for bookkeeping
 */
export const accounts = mysqlTable("accounts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  clientId: int("clientId").notNull().references(() => clients.id),
  accountNumber: varchar("accountNumber", { length: 50 }),
  accountName: varchar("accountName", { length: 255 }).notNull(),
  accountType: mysqlEnum("accountType", ["asset", "liability", "equity", "revenue", "expense"]).notNull(),
  accountSubtype: varchar("accountSubtype", { length: 100 }), // e.g., "checking", "accounts_receivable", "cost_of_goods_sold"
  parentAccountId: int("parentAccountId").references((): any => accounts.id),
  balance: int("balance").default(0).notNull(), // in cents
  isActive: int("isActive").default(1).notNull(), // 1 = active, 0 = inactive
  taxCategory: varchar("taxCategory", { length: 100 }), // for tax mapping
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Account = typeof accounts.$inferSelect;
export type InsertAccount = typeof accounts.$inferInsert;

/**
 * Bank Connections - stores linked bank and credit card accounts
 */
export const bankConnections = mysqlTable("bankConnections", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  clientId: int("clientId").notNull().references(() => clients.id),
  accountId: int("accountId").references(() => accounts.id),
  institutionName: varchar("institutionName", { length: 255 }).notNull(),
  accountType: mysqlEnum("accountType", ["checking", "savings", "credit_card", "investment", "loan"]).notNull(),
  accountName: varchar("accountName", { length: 255 }),
  last4: varchar("last4", { length: 4 }),
  status: mysqlEnum("status", ["connected", "disconnected", "error", "pending"]).default("connected").notNull(),
  lastSyncedAt: timestamp("lastSyncedAt"),
  syncFrequency: varchar("syncFrequency", { length: 50 }).default("daily"), // daily, weekly, manual
  balance: int("balance"), // in cents
  availableBalance: int("availableBalance"), // in cents
  connectionData: text("connectionData"), // encrypted connection details (JSON)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BankConnection = typeof bankConnections.$inferSelect;
export type InsertBankConnection = typeof bankConnections.$inferInsert;

/**
 * Bookkeeping Transactions - enhanced transaction table with full double-entry support
 */
export const bookkeepingTransactions = mysqlTable("bookkeepingTransactions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  clientId: int("clientId").notNull().references(() => clients.id),
  bankConnectionId: int("bankConnectionId").references(() => bankConnections.id),
  documentId: int("documentId").references(() => documents.id),
  transactionDate: timestamp("transactionDate").notNull(),
  postDate: timestamp("postDate"),
  description: text("description").notNull(),
  amount: int("amount").notNull(), // in cents
  debitAccountId: int("debitAccountId").references(() => accounts.id),
  creditAccountId: int("creditAccountId").references(() => accounts.id),
  category: varchar("category", { length: 100 }),
  subcategory: varchar("subcategory", { length: 100 }),
  vendor: varchar("vendor", { length: 255 }),
  customer: varchar("customer", { length: 255 }),
  paymentMethod: varchar("paymentMethod", { length: 50 }),
  referenceNumber: varchar("referenceNumber", { length: 100 }),
  isReconciled: int("isReconciled").default(0).notNull(), // 1 = reconciled, 0 = not reconciled
  reconciledAt: timestamp("reconciledAt"),
  aiCategorized: int("aiCategorized").default(0).notNull(), // 1 = AI categorized, 0 = manual
  aiConfidence: int("aiConfidence"), // 0-100
  isReviewed: int("isReviewed").default(0).notNull(), // 1 = reviewed by user, 0 = not reviewed
  isBillable: int("isBillable").default(0).notNull(),
  projectId: int("projectId"),
  tags: text("tags"), // JSON array of tags
  notes: text("notes"),
  attachments: text("attachments"), // JSON array of document IDs
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BookkeepingTransaction = typeof bookkeepingTransactions.$inferSelect;
export type InsertBookkeepingTransaction = typeof bookkeepingTransactions.$inferInsert;

/**
 * Cash Flow Forecasts - stores cash flow projections
 */
export const cashFlowForecasts = mysqlTable("cashFlowForecasts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  clientId: int("clientId").notNull().references(() => clients.id),
  forecastDate: timestamp("forecastDate").notNull(),
  forecastPeriod: int("forecastPeriod").notNull(), // days (30, 60, 90)
  projectedIncome: int("projectedIncome").notNull(), // in cents
  projectedExpenses: int("projectedExpenses").notNull(), // in cents
  projectedCashFlow: int("projectedCashFlow").notNull(), // in cents
  projectedBalance: int("projectedBalance").notNull(), // in cents
  burnRate: int("burnRate"), // monthly burn rate in cents
  runway: int("runway"), // months of runway
  confidenceScore: int("confidenceScore"), // 0-100
  forecastData: text("forecastData"), // JSON with detailed breakdown
  aiInsights: text("aiInsights"), // AI-generated insights and warnings
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CashFlowForecast = typeof cashFlowForecasts.$inferSelect;
export type InsertCashFlowForecast = typeof cashFlowForecasts.$inferInsert;

/**
 * KPI Snapshots - stores calculated KPIs over time
 */
export const kpiSnapshots = mysqlTable("kpiSnapshots", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  clientId: int("clientId").notNull().references(() => clients.id),
  snapshotDate: timestamp("snapshotDate").notNull(),
  period: mysqlEnum("period", ["daily", "weekly", "monthly", "quarterly", "yearly"]).notNull(),
  // Core KPIs
  netProfitMargin: int("netProfitMargin"), // percentage * 100 (e.g., 15.5% = 1550)
  cashRunwayMonths: int("cashRunwayMonths"), // months * 100 for decimals
  operatingExpenseRatio: int("operatingExpenseRatio"), // percentage * 100
  revenueGrowthRate: int("revenueGrowthRate"), // percentage * 100
  ownerPayCapacity: int("ownerPayCapacity"), // in cents
  taxExposureScore: int("taxExposureScore"), // 0-100 (0=safe, 100=dangerous)
  financialHealthScore: int("financialHealthScore"), // 0-100
  // Supporting metrics
  totalRevenue: int("totalRevenue"), // in cents
  totalExpenses: int("totalExpenses"), // in cents
  netIncome: int("netIncome"), // in cents
  cashBalance: int("cashBalance"), // in cents
  avgMonthlyExpenses: int("avgMonthlyExpenses"), // in cents
  estimatedTaxLiability: int("estimatedTaxLiability"), // in cents
  taxReserve: int("taxReserve"), // in cents
  reinvestmentBuffer: int("reinvestmentBuffer"), // in cents
  // AI insights
  aiInsights: text("aiInsights"), // JSON with AI-generated insights
  warnings: text("warnings"), // JSON array of warnings
  recommendations: text("recommendations"), // JSON array of recommendations
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type KpiSnapshot = typeof kpiSnapshots.$inferSelect;
export type InsertKpiSnapshot = typeof kpiSnapshots.$inferInsert;

/**
 * Reconciliation Records - tracks bank reconciliation status
 */
export const reconciliations = mysqlTable("reconciliations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  clientId: int("clientId").notNull().references(() => clients.id),
  bankConnectionId: int("bankConnectionId").notNull().references(() => bankConnections.id),
  accountId: int("accountId").notNull().references(() => accounts.id),
  periodStart: timestamp("periodStart").notNull(),
  periodEnd: timestamp("periodEnd").notNull(),
  statementBalance: int("statementBalance").notNull(), // in cents
  bookBalance: int("bookBalance").notNull(), // in cents
  difference: int("difference").notNull(), // in cents
  status: mysqlEnum("status", ["in_progress", "completed", "discrepancy"]).default("in_progress").notNull(),
  reconciledTransactions: text("reconciledTransactions"), // JSON array of transaction IDs
  unreconciledTransactions: text("unreconciledTransactions"), // JSON array of transaction IDs
  notes: text("notes"),
  reconciledBy: int("reconciledBy").references(() => users.id),
  reconciledAt: timestamp("reconciledAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Reconciliation = typeof reconciliations.$inferSelect;
export type InsertReconciliation = typeof reconciliations.$inferInsert;

/**
 * AI Learning Data - stores user corrections for AI categorization improvement
 */
export const aiLearningData = mysqlTable("aiLearningData", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  clientId: int("clientId").notNull().references(() => clients.id),
  transactionId: int("transactionId").references(() => bookkeepingTransactions.id),
  originalDescription: text("originalDescription").notNull(),
  originalCategory: varchar("originalCategory", { length: 100 }),
  originalVendor: varchar("originalVendor", { length: 255 }),
  correctedCategory: varchar("correctedCategory", { length: 100 }).notNull(),
  correctedVendor: varchar("correctedVendor", { length: 255 }),
  correctedAccountId: int("correctedAccountId").references(() => accounts.id),
  learningType: mysqlEnum("learningType", ["category", "vendor", "account", "rule"]).notNull(),
  confidence: int("confidence"), // 0-100
  appliedCount: int("appliedCount").default(0).notNull(), // how many times this learning has been applied
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AiLearningData = typeof aiLearningData.$inferSelect;
export type InsertAiLearningData = typeof aiLearningData.$inferInsert;
