import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Client Management
  clients: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const { getClientsByUserId } = await import('./db');
      return await getClientsByUserId(ctx.user.id);
    }),
    search: protectedProcedure.input(z.object({ searchTerm: z.string() })).query(async ({ ctx, input }) => {
      const { searchClients } = await import('./db');
      return await searchClients(ctx.user.id, input.searchTerm);
    }),
    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ ctx, input }) => {
      const { getClientById } = await import('./db');
      return await getClientById(input.id);
    }),
    create: protectedProcedure.input(z.object({
      clientType: z.enum(['individual', 'business']),
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      businessName: z.string().optional(),
      ssn: z.string().optional(),
      ein: z.string().optional(),
      email: z.string().optional(),
      phone: z.string().optional(),
      address: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      zipCode: z.string().optional(),
      dateOfBirth: z.date().optional(),
      filingStatus: z.enum(['single', 'married_joint', 'married_separate', 'head_of_household', 'qualifying_widow']).optional(),
      notes: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const { createClient } = await import('./db');
      return await createClient({ ...input, userId: ctx.user.id });
    }),
    update: protectedProcedure.input(z.object({
      id: z.number(),
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      businessName: z.string().optional(),
      ssn: z.string().optional(),
      ein: z.string().optional(),
      email: z.string().optional(),
      phone: z.string().optional(),
      address: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      zipCode: z.string().optional(),
      dateOfBirth: z.date().optional(),
      filingStatus: z.enum(['single', 'married_joint', 'married_separate', 'head_of_household', 'qualifying_widow']).optional(),
      notes: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      const { updateClient } = await import('./db');
      await updateClient(id, ctx.user.id, data);
      return { success: true };
    }),
    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      const { deleteClient } = await import('./db');
      await deleteClient(input.id, ctx.user.id);
      return { success: true };
    }),
  }),

  // Document Management
  documents: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const { getDocumentsByUserId } = await import('./db');
      return await getDocumentsByUserId(ctx.user.id);
    }),
    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ ctx, input }) => {
      const { getDocumentById } = await import('./db');
      return await getDocumentById(input.id);
    }),
    getByClientId: protectedProcedure.input(z.object({ clientId: z.number() })).query(async ({ ctx, input }) => {
      const { getDocumentsByClientId } = await import('./db');
      return await getDocumentsByClientId(input.clientId);
    }),
    create: protectedProcedure.input(z.object({
      clientId: z.number().optional(),
      fileName: z.string(),
      fileKey: z.string(),
      fileUrl: z.string(),
      mimeType: z.string().optional(),
      fileSize: z.number().optional(),
      documentType: z.string().optional(),
      taxYear: z.number().optional(),
      category: z.enum(['income', 'expense', 'asset', 'liability', 'tax_form', 'financial_statement', 'identification', 'other']).optional(),
    })).mutation(async ({ ctx, input }) => {
      const { createDocument } = await import('./db');
      return await createDocument({ ...input, userId: ctx.user.id });
    }),
    update: protectedProcedure.input(z.object({
      id: z.number(),
      clientId: z.number().optional(),
      documentType: z.string().optional(),
      taxYear: z.number().optional(),
      status: z.enum(['uploaded', 'processing', 'completed', 'failed', 'review']).optional(),
      confidence: z.number().optional(),
      extractedData: z.string().optional(),
      category: z.enum(['income', 'expense', 'asset', 'liability', 'tax_form', 'financial_statement', 'identification', 'other']).optional(),
      processingError: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      const { updateDocument } = await import('./db');
      await updateDocument(id, ctx.user.id, data);
      return { success: true };
    }),
    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      const { deleteDocument } = await import('./db');
      await deleteDocument(input.id, ctx.user.id);
      return { success: true };
    }),
  }),

  // Tax Return Management
  taxReturns: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const { getTaxReturnsByUserId } = await import('./db');
      return await getTaxReturnsByUserId(ctx.user.id);
    }),
    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ ctx, input }) => {
      const { getTaxReturnById } = await import('./db');
      return await getTaxReturnById(input.id);
    }),
    getByClientId: protectedProcedure.input(z.object({ clientId: z.number() })).query(async ({ ctx, input }) => {
      const { getTaxReturnsByClientId } = await import('./db');
      return await getTaxReturnsByClientId(input.clientId);
    }),
    create: protectedProcedure.input(z.object({
      clientId: z.number(),
      returnType: z.enum(['1040', '1120', '1120S', '1065']),
      taxYear: z.number(),
      filingStatus: z.enum(['single', 'married_joint', 'married_separate', 'head_of_household', 'qualifying_widow']).optional(),
      formData: z.string().optional(),
      calculations: z.string().optional(),
      notes: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const { createTaxReturn } = await import('./db');
      return await createTaxReturn({ ...input, userId: ctx.user.id });
    }),
    update: protectedProcedure.input(z.object({
      id: z.number(),
      status: z.enum(['draft', 'in_progress', 'review', 'completed', 'filed', 'amended']).optional(),
      formData: z.string().optional(),
      calculations: z.string().optional(),
      totalIncome: z.number().optional(),
      adjustedGrossIncome: z.number().optional(),
      taxableIncome: z.number().optional(),
      totalTax: z.number().optional(),
      totalPayments: z.number().optional(),
      refundAmount: z.number().optional(),
      amountOwed: z.number().optional(),
      notes: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      const { updateTaxReturn } = await import('./db');
      await updateTaxReturn(id, ctx.user.id, data);
      return { success: true };
    }),
    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      const { deleteTaxReturn } = await import('./db');
      await deleteTaxReturn(input.id, ctx.user.id);
      return { success: true };
    }),
  }),

  // Financial Reports
  financialReports: router({
    getByClientId: protectedProcedure.input(z.object({ clientId: z.number() })).query(async ({ ctx, input }) => {
      const { getFinancialReportsByClientId } = await import('./db');
      return await getFinancialReportsByClientId(input.clientId);
    }),
    create: protectedProcedure.input(z.object({
      clientId: z.number(),
      reportType: z.enum(['profit_loss', 'balance_sheet', 'cash_flow', 'trial_balance']),
      periodStart: z.date(),
      periodEnd: z.date(),
      reportData: z.string().optional(),
      totalRevenue: z.number().optional(),
      totalExpenses: z.number().optional(),
      netIncome: z.number().optional(),
      totalAssets: z.number().optional(),
      totalLiabilities: z.number().optional(),
      totalEquity: z.number().optional(),
    })).mutation(async ({ ctx, input }) => {
      const { createFinancialReport } = await import('./db');
      return await createFinancialReport({ ...input, userId: ctx.user.id });
    }),
  }),

  // Transactions
  transactions: router({
    getByClientId: protectedProcedure.input(z.object({ clientId: z.number() })).query(async ({ ctx, input }) => {
      const { getTransactionsByClientId } = await import('./db');
      return await getTransactionsByClientId(input.clientId);
    }),
    create: protectedProcedure.input(z.object({
      clientId: z.number(),
      documentId: z.number().optional(),
      transactionDate: z.date(),
      description: z.string().optional(),
      amount: z.number(),
      transactionType: z.enum(['income', 'expense']),
      category: z.string().optional(),
      vendor: z.string().optional(),
      paymentMethod: z.string().optional(),
      notes: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const { createTransaction } = await import('./db');
      return await createTransaction({ ...input, userId: ctx.user.id });
    }),
  }),

  // Bookkeeping & Financial Intelligence
  bookkeeping: router({
    // Accounts
    accounts: router({
      list: protectedProcedure.input(z.object({ clientId: z.number() })).query(async ({ input }) => {
        const { getClientAccounts } = await import('./bookkeeping');
        return await getClientAccounts(input.clientId);
      }),
      create: protectedProcedure.input(z.object({
        clientId: z.number(),
        accountNumber: z.string().optional(),
        accountName: z.string(),
        accountType: z.enum(['asset', 'liability', 'equity', 'revenue', 'expense']),
        accountSubtype: z.string().optional(),
        parentAccountId: z.number().optional(),
        taxCategory: z.string().optional(),
        description: z.string().optional(),
      })).mutation(async ({ ctx, input }) => {
        const { createAccount } = await import('./bookkeeping');
        return await createAccount({ ...input, userId: ctx.user.id });
      }),
    }),

    // Bank Connections
    bankConnections: router({
      list: protectedProcedure.input(z.object({ clientId: z.number() })).query(async ({ input }) => {
        const { getClientBankConnections } = await import('./bookkeeping');
        return await getClientBankConnections(input.clientId);
      }),
      create: protectedProcedure.input(z.object({
        clientId: z.number(),
        accountId: z.number().optional(),
        institutionName: z.string(),
        accountType: z.enum(['checking', 'savings', 'credit_card', 'investment', 'loan']),
        accountName: z.string().optional(),
        last4: z.string().optional(),
        balance: z.number().optional(),
        availableBalance: z.number().optional(),
      })).mutation(async ({ ctx, input }) => {
        const { createBankConnection } = await import('./bookkeeping');
        return await createBankConnection({ ...input, userId: ctx.user.id });
      }),
      sync: protectedProcedure.input(z.object({ connectionId: z.number(), balance: z.number() })).mutation(async ({ input }) => {
        const { updateBankConnectionSync } = await import('./bookkeeping');
        await updateBankConnectionSync(input.connectionId, input.balance);
        return { success: true };
      }),
    }),

    // Transactions
    transactions: router({
      list: protectedProcedure.input(z.object({ 
        clientId: z.number(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        limit: z.number().optional(),
      })).query(async ({ input }) => {
        const { getClientTransactions } = await import('./bookkeeping');
        return await getClientTransactions(input.clientId, input.startDate, input.endDate, input.limit);
      }),
      create: protectedProcedure.input(z.object({
        clientId: z.number(),
        bankConnectionId: z.number().optional(),
        documentId: z.number().optional(),
        transactionDate: z.date(),
        description: z.string(),
        amount: z.number(),
        debitAccountId: z.number().optional(),
        creditAccountId: z.number().optional(),
        category: z.string().optional(),
        subcategory: z.string().optional(),
        vendor: z.string().optional(),
        customer: z.string().optional(),
        paymentMethod: z.string().optional(),
        referenceNumber: z.string().optional(),
        notes: z.string().optional(),
      })).mutation(async ({ ctx, input }) => {
        const { createBookkeepingTransaction } = await import('./bookkeeping');
        return await createBookkeepingTransaction({ ...input, userId: ctx.user.id });
      }),
      categorizeWithAI: protectedProcedure.input(z.object({
        transactionId: z.number(),
        category: z.string(),
        confidence: z.number(),
      })).mutation(async ({ input }) => {
        const { categorizeTransactionWithAI } = await import('./bookkeeping');
        await categorizeTransactionWithAI(input.transactionId, input.category, input.confidence);
        return { success: true };
      }),
      reconcile: protectedProcedure.input(z.object({ transactionId: z.number() })).mutation(async ({ input }) => {
        const { reconcileTransaction } = await import('./bookkeeping');
        await reconcileTransaction(input.transactionId);
        return { success: true };
      }),
    }),

    // Cash Flow Forecasting
    cashFlow: router({
      getLatest: protectedProcedure.input(z.object({ clientId: z.number() })).query(async ({ input }) => {
        const { getLatestCashFlowForecast } = await import('./bookkeeping');
        return await getLatestCashFlowForecast(input.clientId);
      }),
      calculate: protectedProcedure.input(z.object({ 
        clientId: z.number(),
        forecastPeriod: z.number(), // 30, 60, or 90 days
      })).mutation(async ({ input }) => {
        const { calculateCashFlowForecast, createCashFlowForecast } = await import('./bookkeeping');
        const forecast = await calculateCashFlowForecast(input.clientId, input.forecastPeriod);
        return await createCashFlowForecast(forecast);
      }),
    }),

    // KPIs
    kpis: router({
      getLatest: protectedProcedure.input(z.object({ clientId: z.number() })).query(async ({ input }) => {
        const { getLatestKPISnapshot } = await import('./bookkeeping');
        return await getLatestKPISnapshot(input.clientId);
      }),
      calculate: protectedProcedure.input(z.object({ clientId: z.number() })).mutation(async ({ ctx, input }) => {
        const { calculateKPIs, saveKPISnapshot } = await import('./bookkeeping');
        const kpis = await calculateKPIs(input.clientId, ctx.user.id);
        return await saveKPISnapshot(kpis);
      }),
    }),

    // AI Learning
    aiLearning: router({
      save: protectedProcedure.input(z.object({
        clientId: z.number(),
        transactionId: z.number().optional(),
        originalDescription: z.string(),
        originalCategory: z.string().optional(),
        originalVendor: z.string().optional(),
        correctedCategory: z.string(),
        correctedVendor: z.string().optional(),
        correctedAccountId: z.number().optional(),
        learningType: z.enum(['category', 'vendor', 'account', 'rule']),
        confidence: z.number().optional(),
      })).mutation(async ({ ctx, input }) => {
        const { saveAILearning } = await import('./bookkeeping');
        return await saveAILearning({ ...input, userId: ctx.user.id });
      }),
      getForClient: protectedProcedure.input(z.object({ clientId: z.number() })).query(async ({ input }) => {
        const { getAILearningForClient } = await import('./bookkeeping');
        return await getAILearningForClient(input.clientId);
      }),
    }),
  }),

  // Dashboard Statistics
  dashboard: router({
    stats: protectedProcedure.query(async ({ ctx }) => {
      const { getDashboardStats } = await import('./db');
      return await getDashboardStats(ctx.user.id);
    }),
  }),

  // Insights & Tax Planning
  insights: router({
    taxSavings: protectedProcedure
      .input(z.object({ clientId: z.number() }))
      .query(async ({ input }) => {
        const { getTaxSavingsOpportunities } = await import('./insights');
        return await getTaxSavingsOpportunities(input.clientId);
      }),
    deadlines: protectedProcedure
      .input(z.object({ clientId: z.number() }))
      .query(async ({ input }) => {
        const { getUpcomingDeadlines } = await import('./insights');
        return await getUpcomingDeadlines(input.clientId);
      }),
    benchmarks: protectedProcedure
      .input(z.object({ clientId: z.number() }))
      .query(async ({ input }) => {
        const { getIndustryBenchmarks } = await import('./insights');
        return await getIndustryBenchmarks(input.clientId);
      }),
    yearEndChecklist: protectedProcedure
      .input(z.object({ clientId: z.number() }))
      .query(async ({ input }) => {
        const { getYearEndChecklist } = await import('./insights');
        return await getYearEndChecklist(input.clientId);
      }),
    quickAlerts: protectedProcedure
      .input(z.object({ clientId: z.number() }))
      .query(async ({ input }) => {
        const { getQuickAlerts } = await import('./insights');
        return await getQuickAlerts(input.clientId);
      }),
  }),
});

export type AppRouter = typeof appRouter;
