import { eq, and, gte, lte, desc, sql, between } from "drizzle-orm";
import { getDb } from "./db";
import {
  accounts,
  bankConnections,
  bookkeepingTransactions,
  cashFlowForecasts,
  kpiSnapshots,
  reconciliations,
  aiLearningData,
  InsertAccount,
  InsertBankConnection,
  InsertBookkeepingTransaction,
  InsertCashFlowForecast,
  InsertKpiSnapshot,
  InsertReconciliation,
  InsertAiLearningData,
} from "../drizzle/schema";

/**
 * Chart of Accounts Management
 */
export async function createAccount(account: InsertAccount) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const [result] = await db.insert(accounts).values(account);
  return result;
}

export async function getClientAccounts(clientId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(accounts)
    .where(and(eq(accounts.clientId, clientId), eq(accounts.isActive, 1)))
    .orderBy(accounts.accountType, accounts.accountName);
}

export async function getAccountById(accountId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const [account] = await db
    .select()
    .from(accounts)
    .where(eq(accounts.id, accountId))
    .limit(1);
  
  return account;
}

export async function updateAccountBalance(accountId: number, newBalance: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(accounts)
    .set({ balance: newBalance, updatedAt: new Date() })
    .where(eq(accounts.id, accountId));
}

/**
 * Bank Connections Management
 */
export async function createBankConnection(connection: InsertBankConnection) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const [result] = await db.insert(bankConnections).values(connection);
  return result;
}

export async function getClientBankConnections(clientId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(bankConnections)
    .where(eq(bankConnections.clientId, clientId))
    .orderBy(desc(bankConnections.createdAt));
}

export async function updateBankConnectionSync(connectionId: number, balance: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(bankConnections)
    .set({ 
      balance, 
      lastSyncedAt: new Date(),
      updatedAt: new Date()
    })
    .where(eq(bankConnections.id, connectionId));
}

/**
 * Bookkeeping Transactions Management
 */
export async function createBookkeepingTransaction(transaction: InsertBookkeepingTransaction) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const [result] = await db.insert(bookkeepingTransactions).values(transaction);
  
  // Update account balances if accounts are specified
  if (transaction.debitAccountId) {
    const account = await getAccountById(transaction.debitAccountId);
    if (account) {
      await updateAccountBalance(transaction.debitAccountId, account.balance + transaction.amount);
    }
  }
  
  if (transaction.creditAccountId) {
    const account = await getAccountById(transaction.creditAccountId);
    if (account) {
      await updateAccountBalance(transaction.creditAccountId, account.balance - transaction.amount);
    }
  }
  
  return result;
}

export async function getClientTransactions(
  clientId: number,
  startDate?: Date,
  endDate?: Date,
  limit: number = 100
) {
  const db = await getDb();
  if (!db) return [];
  
  if (startDate && endDate) {
    return await db
      .select()
      .from(bookkeepingTransactions)
      .where(
        and(
          eq(bookkeepingTransactions.clientId, clientId),
          gte(bookkeepingTransactions.transactionDate, startDate),
          lte(bookkeepingTransactions.transactionDate, endDate)
        )
      )
      .orderBy(desc(bookkeepingTransactions.transactionDate))
      .limit(limit);
  }
  
  return await db
    .select()
    .from(bookkeepingTransactions)
    .where(eq(bookkeepingTransactions.clientId, clientId))
    .orderBy(desc(bookkeepingTransactions.transactionDate))
    .limit(limit);
}

export async function categorizeTransactionWithAI(
  transactionId: number,
  category: string,
  confidence: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(bookkeepingTransactions)
    .set({ 
      category, 
      aiCategorized: 1,
      aiConfidence: confidence,
      updatedAt: new Date()
    })
    .where(eq(bookkeepingTransactions.id, transactionId));
}

export async function reconcileTransaction(transactionId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(bookkeepingTransactions)
    .set({ 
      isReconciled: 1,
      reconciledAt: new Date(),
      updatedAt: new Date()
    })
    .where(eq(bookkeepingTransactions.id, transactionId));
}

/**
 * Cash Flow Forecasting
 */
export async function createCashFlowForecast(forecast: InsertCashFlowForecast) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const [result] = await db.insert(cashFlowForecasts).values(forecast);
  return result;
}

export async function getLatestCashFlowForecast(clientId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const [forecast] = await db
    .select()
    .from(cashFlowForecasts)
    .where(eq(cashFlowForecasts.clientId, clientId))
    .orderBy(desc(cashFlowForecasts.createdAt))
    .limit(1);
  
  return forecast;
}

export async function calculateCashFlowForecast(
  clientId: number,
  forecastPeriod: number
): Promise<InsertCashFlowForecast> {
  // Get historical transactions to calculate averages
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 90); // Look back 90 days
  
  const transactions = await getClientTransactions(clientId, startDate, endDate, 1000);
  
  // Calculate average income and expenses
  const income = transactions
    .filter(t => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);
  
  const expenses = transactions
    .filter(t => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  
  const avgMonthlyIncome = Math.round((income / 90) * 30);
  const avgMonthlyExpenses = Math.round((expenses / 90) * 30);
  
  // Project forward
  const projectedIncome = Math.round((avgMonthlyIncome / 30) * forecastPeriod);
  const projectedExpenses = Math.round((avgMonthlyExpenses / 30) * forecastPeriod);
  const projectedCashFlow = projectedIncome - projectedExpenses;
  
  // Get current cash balance (sum of all asset accounts)
  const clientAccounts = await getClientAccounts(clientId);
  const cashBalance = clientAccounts
    .filter(a => a.accountType === "asset")
    .reduce((sum, a) => sum + a.balance, 0);
  
  const projectedBalance = cashBalance + projectedCashFlow;
  const burnRate = avgMonthlyExpenses - avgMonthlyIncome;
  const runway = burnRate > 0 ? Math.floor(cashBalance / burnRate) : 999;
  
  return {
    clientId,
    userId: clientAccounts[0]?.userId || 0,
    forecastDate: new Date(),
    forecastPeriod,
    projectedIncome,
    projectedExpenses,
    projectedCashFlow,
    projectedBalance,
    burnRate,
    runway,
    confidenceScore: 75, // Base confidence
    forecastData: JSON.stringify({
      avgMonthlyIncome,
      avgMonthlyExpenses,
      historicalPeriodDays: 90,
    }),
    aiInsights: JSON.stringify([
      runway < 3 ? "⚠️ Cash runway is critically low. Consider reducing expenses or increasing revenue." : null,
      burnRate > 0 ? `💰 Monthly burn rate: $${(burnRate / 100).toFixed(2)}` : null,
      projectedCashFlow < 0 ? "📉 Negative cash flow projected. Review upcoming expenses." : null,
    ].filter(Boolean)),
  };
}

/**
 * KPI Calculations
 */
export async function calculateKPIs(clientId: number, userId: number): Promise<InsertKpiSnapshot> {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - 1); // Last month
  
  const transactions = await getClientTransactions(clientId, startDate, endDate, 1000);
  
  // Calculate revenue and expenses
  const totalRevenue = transactions
    .filter(t => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalExpenses = transactions
    .filter(t => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  
  const netIncome = totalRevenue - totalExpenses;
  
  // 1. Net Profit Margin
  const netProfitMargin = totalRevenue > 0 
    ? Math.round((netIncome / totalRevenue) * 10000) // percentage * 100
    : 0;
  
  // 2. Cash Runway
  const clientAccounts = await getClientAccounts(clientId);
  const cashBalance = clientAccounts
    .filter(a => a.accountType === "asset")
    .reduce((sum, a) => sum + a.balance, 0);
  
  const avgMonthlyExpenses = Math.round(totalExpenses / 1); // 1 month period
  const cashRunwayMonths = avgMonthlyExpenses > 0
    ? Math.round((cashBalance / avgMonthlyExpenses) * 100) // months * 100
    : 99900; // 999 months if no expenses
  
  // 3. Operating Expense Ratio
  const operatingExpenseRatio = totalRevenue > 0
    ? Math.round((totalExpenses / totalRevenue) * 10000)
    : 0;
  
  // 4. Revenue Growth Rate (compare to previous month)
  const prevMonthStart = new Date(startDate);
  prevMonthStart.setMonth(prevMonthStart.getMonth() - 1);
  const prevMonthEnd = new Date(startDate);
  
  const prevTransactions = await getClientTransactions(clientId, prevMonthStart, prevMonthEnd, 1000);
  const prevRevenue = prevTransactions
    .filter(t => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);
  
  const revenueGrowthRate = prevRevenue > 0
    ? Math.round(((totalRevenue - prevRevenue) / prevRevenue) * 10000)
    : 0;
  
  // 5. Owner Pay Capacity
  const estimatedTaxRate = 0.30; // 30% tax rate
  const estimatedTaxLiability = Math.round(netIncome * estimatedTaxRate);
  const taxReserve = estimatedTaxLiability;
  const reinvestmentBuffer = Math.round(netIncome * 0.10); // 10% reinvestment
  const ownerPayCapacity = Math.max(0, netIncome - taxReserve - reinvestmentBuffer);
  
  // 6. Tax Exposure Indicator
  const hasPositiveIncome = netIncome > 0;
  const hasTaxReserve = taxReserve > 0;
  const taxExposureScore = hasPositiveIncome && !hasTaxReserve ? 75 : 25; // 0-100 scale
  
  // 7. Financial Health Score
  const profitabilityScore = Math.min(100, Math.max(0, netProfitMargin / 20)); // 20% = 100 points
  const liquidityScore = Math.min(100, Math.max(0, (cashRunwayMonths / 100) * 20)); // 5 months = 100 points
  const growthScore = Math.min(100, Math.max(0, 50 + (revenueGrowthRate / 100))); // 0% growth = 50 points
  const financialHealthScore = Math.round((profitabilityScore + liquidityScore + growthScore) / 3);
  
  // AI Insights
  const insights = [];
  if (netProfitMargin < 1000) insights.push("💡 Profit margin is below 10%. Consider reviewing pricing or reducing costs.");
  if (cashRunwayMonths < 300) insights.push("⚠️ Cash runway is less than 3 months. Prioritize cash flow management.");
  if (revenueGrowthRate < 0) insights.push("📉 Revenue declined this month. Analyze customer trends and market conditions.");
  if (ownerPayCapacity < 0) insights.push("🚫 Not safe to take owner distributions. Focus on profitability first.");
  if (taxExposureScore > 50) insights.push("💰 Set aside funds for estimated taxes to avoid surprises.");
  
  const warnings = [];
  if (cashRunwayMonths < 200) warnings.push({ type: "critical", message: "Cash runway critically low" });
  if (netIncome < 0) warnings.push({ type: "warning", message: "Operating at a loss" });
  if (taxExposureScore > 70) warnings.push({ type: "warning", message: "High tax exposure - reserve funds now" });
  
  const recommendations = [];
  if (netProfitMargin < 1500) recommendations.push("Consider raising prices by 10-15%");
  if (operatingExpenseRatio > 8000) recommendations.push("Review and reduce operating expenses");
  if (ownerPayCapacity > 0) recommendations.push(`You can safely pay yourself $${(ownerPayCapacity / 100).toFixed(2)} this month`);
  
  return {
    clientId,
    userId,
    snapshotDate: new Date(),
    period: "monthly",
    netProfitMargin,
    cashRunwayMonths,
    operatingExpenseRatio,
    revenueGrowthRate,
    ownerPayCapacity,
    taxExposureScore,
    financialHealthScore,
    totalRevenue,
    totalExpenses,
    netIncome,
    cashBalance,
    avgMonthlyExpenses,
    estimatedTaxLiability,
    taxReserve,
    reinvestmentBuffer,
    aiInsights: JSON.stringify(insights),
    warnings: JSON.stringify(warnings),
    recommendations: JSON.stringify(recommendations),
  };
}

export async function saveKPISnapshot(snapshot: InsertKpiSnapshot) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const [result] = await db.insert(kpiSnapshots).values(snapshot);
  return result;
}

export async function getLatestKPISnapshot(clientId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const [snapshot] = await db
    .select()
    .from(kpiSnapshots)
    .where(eq(kpiSnapshots.clientId, clientId))
    .orderBy(desc(kpiSnapshots.snapshotDate))
    .limit(1);
  
  return snapshot;
}

/**
 * AI Learning
 */
export async function saveAILearning(learning: InsertAiLearningData) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const [result] = await db.insert(aiLearningData).values(learning);
  return result;
}

export async function getAILearningForClient(clientId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(aiLearningData)
    .where(eq(aiLearningData.clientId, clientId))
    .orderBy(desc(aiLearningData.appliedCount), desc(aiLearningData.createdAt))
    .limit(100);
}
