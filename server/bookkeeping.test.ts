import { describe, expect, it, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("Bookkeeping Module", () => {
  describe("Accounts", () => {
    it("should create a new account", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Create a test client first
      const clientResult = await caller.clients.create({
        clientType: "business",
        businessName: "Test Business",
        ein: "12-3456789",
        email: "business@test.com",
      });

      // Create an account
      const account = await caller.bookkeeping.accounts.create({
        clientId: clientResult.insertId,
        accountName: "Business Checking",
        accountType: "asset",
        accountSubtype: "checking",
        description: "Main operating account",
      });

      expect(account).toBeDefined();
      expect(account.insertId).toBeGreaterThan(0);
    });

    it("should list client accounts", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Create a test client
      const clientResult = await caller.clients.create({
        clientType: "business",
        businessName: "Test Business 2",
        ein: "12-3456790",
      });

      // Create multiple accounts
      await caller.bookkeeping.accounts.create({
        clientId: clientResult.insertId,
        accountName: "Checking",
        accountType: "asset",
      });

      await caller.bookkeeping.accounts.create({
        clientId: clientResult.insertId,
        accountName: "Revenue",
        accountType: "revenue",
      });

      // List accounts
      const accounts = await caller.bookkeeping.accounts.list({ clientId: clientResult.insertId });

      expect(accounts).toBeDefined();
      expect(accounts.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe("Bank Connections", () => {
    it("should create a bank connection", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Create a test client
      const clientResult = await caller.clients.create({
        clientType: "business",
        businessName: "Test Business 3",
        ein: "12-3456791",
      });

      // Create a bank connection
      const connection = await caller.bookkeeping.bankConnections.create({
        clientId: clientResult.insertId,
        institutionName: "Test Bank",
        accountType: "checking",
        accountName: "Business Checking",
        last4: "1234",
        balance: 50000,
      });

      expect(connection).toBeDefined();
      expect(connection.insertId).toBeGreaterThan(0);
    });

    it("should list client bank connections", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Create a test client
      const clientResult = await caller.clients.create({
        clientType: "business",
        businessName: "Test Business 4",
        ein: "12-3456792",
      });

      // Create a bank connection
      await caller.bookkeeping.bankConnections.create({
        clientId: clientResult.insertId,
        institutionName: "Test Bank",
        accountType: "checking",
        last4: "5678",
      });

      // List connections
      const connections = await caller.bookkeeping.bankConnections.list({ clientId: clientResult.insertId });

      expect(connections).toBeDefined();
      expect(connections.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe("Transactions", () => {
    it("should create a bookkeeping transaction", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Create a test client
      const clientResult = await caller.clients.create({
        clientType: "business",
        businessName: "Test Business 5",
        ein: "12-3456793",
      });

      // Create a transaction
      const transaction = await caller.bookkeeping.transactions.create({
        clientId: clientResult.insertId,
        transactionDate: new Date(),
        description: "Test payment",
        amount: 10000, // $100.00
        category: "revenue",
        vendor: "Test Customer",
      });

      expect(transaction).toBeDefined();
      expect(transaction.insertId).toBeGreaterThan(0);
    });

    it("should list client transactions", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Create a test client
      const clientResult = await caller.clients.create({
        clientType: "business",
        businessName: "Test Business 6",
        ein: "12-3456794",
      });

      // Create transactions
      await caller.bookkeeping.transactions.create({
        clientId: clientResult.insertId,
        transactionDate: new Date(),
        description: "Income",
        amount: 50000,
        category: "revenue",
      });

      await caller.bookkeeping.transactions.create({
        clientId: clientResult.insertId,
        transactionDate: new Date(),
        description: "Expense",
        amount: -20000,
        category: "expense",
      });

      // List transactions
      const transactions = await caller.bookkeeping.transactions.list({ 
        clientId: clientResult.insertId,
        limit: 100,
      });

      expect(transactions).toBeDefined();
      expect(transactions.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe("Cash Flow Forecasting", () => {
    it("should calculate cash flow forecast", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Create a test client
      const clientResult = await caller.clients.create({
        clientType: "business",
        businessName: "Test Business 7",
        ein: "12-3456795",
      });

      // Create some historical transactions
      const now = new Date();
      for (let i = 0; i < 10; i++) {
        const date = new Date(now);
        date.setDate(date.getDate() - (i * 3));
        
        await caller.bookkeeping.transactions.create({
          clientId: clientResult.insertId,
          transactionDate: date,
          description: `Transaction ${i}`,
          amount: i % 2 === 0 ? 10000 : -5000,
        });
      }

      // Calculate 30-day forecast
      const forecast = await caller.bookkeeping.cashFlow.calculate({
        clientId: clientResult.insertId,
        forecastPeriod: 30,
      });

      expect(forecast).toBeDefined();
      expect(forecast.insertId).toBeGreaterThan(0);

      // Get the latest forecast
      const latest = await caller.bookkeeping.cashFlow.getLatest({ clientId: clientResult.insertId });
      expect(latest).toBeDefined();
      expect(latest?.forecastPeriod).toBe(30);
    });
  });

  describe("KPIs", () => {
    it("should calculate KPIs for a client", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Create a test client
      const clientResult = await caller.clients.create({
        clientType: "business",
        businessName: "Test Business 8",
        ein: "12-3456796",
      });

      // Create accounts
      await caller.bookkeeping.accounts.create({
        clientId: clientResult.insertId,
        accountName: "Cash",
        accountType: "asset",
      });

      // Create transactions for KPI calculation
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      
      // Revenue transactions
      for (let i = 0; i < 5; i++) {
        await caller.bookkeeping.transactions.create({
          clientId: clientResult.insertId,
          transactionDate: new Date(startOfMonth.getTime() + (i * 86400000)),
          description: `Revenue ${i}`,
          amount: 100000, // $1,000
          category: "revenue",
        });
      }

      // Expense transactions
      for (let i = 0; i < 3; i++) {
        await caller.bookkeeping.transactions.create({
          clientId: clientResult.insertId,
          transactionDate: new Date(startOfMonth.getTime() + (i * 86400000)),
          description: `Expense ${i}`,
          amount: -30000, // -$300
          category: "expense",
        });
      }

      // Calculate KPIs
      const kpiResult = await caller.bookkeeping.kpis.calculate({ clientId: clientResult.insertId });
      expect(kpiResult).toBeDefined();
      expect(kpiResult.insertId).toBeGreaterThan(0);

      // Get the latest KPI snapshot
      const kpis = await caller.bookkeeping.kpis.getLatest({ clientId: clientResult.insertId });
      
      expect(kpis).toBeDefined();
      expect(kpis?.financialHealthScore).toBeGreaterThanOrEqual(0);
      expect(kpis?.financialHealthScore).toBeLessThanOrEqual(100);
      expect(kpis?.netProfitMargin).toBeDefined();
      expect(kpis?.cashRunwayMonths).toBeDefined();
      expect(kpis?.operatingExpenseRatio).toBeDefined();
      expect(kpis?.revenueGrowthRate).toBeDefined();
      expect(kpis?.ownerPayCapacity).toBeDefined();
      expect(kpis?.taxExposureScore).toBeDefined();
      
      // Verify AI insights are generated
      expect(kpis?.aiInsights).toBeDefined();
      const insights = JSON.parse(kpis?.aiInsights || "[]");
      expect(Array.isArray(insights)).toBe(true);
    });

    it("should provide meaningful KPI values", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Create a test client
      const clientResult = await caller.clients.create({
        clientType: "business",
        businessName: "Profitable Business",
        ein: "12-3456797",
      });

      // Create high-revenue, low-expense scenario
      const now = new Date();
      
      await caller.bookkeeping.transactions.create({
        clientId: clientResult.insertId,
        transactionDate: now,
        description: "Large sale",
        amount: 1000000, // $10,000
        category: "revenue",
      });

      await caller.bookkeeping.transactions.create({
        clientId: clientResult.insertId,
        transactionDate: now,
        description: "Small expense",
        amount: -100000, // -$1,000
        category: "expense",
      });

      // Calculate KPIs
      await caller.bookkeeping.kpis.calculate({ clientId: clientResult.insertId });
      const kpis = await caller.bookkeeping.kpis.getLatest({ clientId: clientResult.insertId });

      expect(kpis).toBeDefined();
      
      // Net profit margin should be high (90%)
      const netProfitMargin = (kpis?.netProfitMargin || 0) / 100;
      expect(netProfitMargin).toBeGreaterThan(80); // At least 80%
      
      // Operating expense ratio should be low
      const operatingExpenseRatio = (kpis?.operatingExpenseRatio || 0) / 100;
      expect(operatingExpenseRatio).toBeLessThan(20); // Less than 20%
      
      // Owner pay capacity should be positive
      expect(kpis?.ownerPayCapacity).toBeGreaterThan(0);
    });
  });

  describe("AI Learning", () => {
    it("should save AI learning data", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Create a test client
      const clientResult = await caller.clients.create({
        clientType: "business",
        businessName: "Test Business 9",
        ein: "12-3456798",
      });

      // Save learning data
      const learning = await caller.bookkeeping.aiLearning.save({
        clientId: clientResult.insertId,
        originalDescription: "AMZN*MARKETPLACE",
        originalCategory: "uncategorized",
        correctedCategory: "office_supplies",
        correctedVendor: "Amazon",
        learningType: "category",
        confidence: 95,
      });

      expect(learning).toBeDefined();
      expect(learning.insertId).toBeGreaterThan(0);
    });

    it("should retrieve AI learning for client", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // Create a test client
      const clientResult = await caller.clients.create({
        clientType: "business",
        businessName: "Test Business 10",
        ein: "12-3456799",
      });

      // Save learning data
      await caller.bookkeeping.aiLearning.save({
        clientId: clientResult.insertId,
        originalDescription: "SQ *COFFEE SHOP",
        correctedCategory: "meals_entertainment",
        learningType: "category",
      });

      // Retrieve learning
      const learnings = await caller.bookkeeping.aiLearning.getForClient({ clientId: clientResult.insertId });

      expect(learnings).toBeDefined();
      expect(learnings.length).toBeGreaterThanOrEqual(1);
    });
  });
});
