/**
 * Database Seeding Script for BBA Services Platform
 * 
 * This script populates the database with realistic sample data to demonstrate
 * the full functionality of the platform including:
 * - Sample clients (individuals and businesses)
 * - Bookkeeping accounts and transactions
 * - Calculated KPIs and financial metrics
 * - Cash flow forecasts
 * 
 * Usage: node scripts/seed-database.mjs
 */

import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from '../drizzle/schema.ts';

// Get database URL from environment
const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL environment variable is not set');
  process.exit(1);
}

console.log('🌱 Starting database seeding...\n');

// Create database connection
const connection = await mysql.createConnection(DATABASE_URL);
const db = drizzle(connection, { schema, mode: 'default' });

// Sample user ID (will use the first user or create one)
let userId = 1;

try {
  // Get or create a user
  const users = await db.select().from(schema.users).limit(1);
  if (users.length > 0) {
    userId = users[0].id;
    console.log(`✓ Using existing user ID: ${userId}`);
  } else {
    console.log('⚠️  No users found. Please log in first to create a user.');
    process.exit(1);
  }

  // 1. Create Sample Clients
  console.log('\n📋 Creating sample clients...');
  
  const clients = [
    {
      userId,
      clientType: 'business',
      businessName: 'Acme Consulting LLC',
      ein: '12-3456789',
      email: 'contact@acmeconsulting.com',
      phone: '(555) 123-4567',
      address: '123 Business Ave',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94102',
      notes: 'Technology consulting firm, 5 employees',
    },
    {
      userId,
      clientType: 'individual',
      firstName: 'Sarah',
      lastName: 'Johnson',
      ssn: '123-45-6789',
      email: 'sarah.johnson@email.com',
      phone: '(555) 234-5678',
      address: '456 Residential St',
      city: 'Austin',
      state: 'TX',
      zipCode: '78701',
      dateOfBirth: new Date('1985-06-15'),
      filingStatus: 'married_joint',
      notes: 'Freelance graphic designer',
    },
    {
      userId,
      clientType: 'business',
      businessName: 'Green Earth Landscaping Inc',
      ein: '98-7654321',
      email: 'info@greenearthlandscaping.com',
      phone: '(555) 345-6789',
      address: '789 Garden Blvd',
      city: 'Portland',
      state: 'OR',
      zipCode: '97201',
      notes: 'Landscaping and lawn care services, seasonal business',
    },
  ];

  const insertedClients = [];
  for (const client of clients) {
    const [result] = await db.insert(schema.clients).values(client);
    insertedClients.push({ id: result.insertId, ...client });
    console.log(`  ✓ Created: ${client.businessName || `${client.firstName} ${client.lastName}`}`);
  }

  // 2. Create Chart of Accounts for each client
  console.log('\n💰 Creating chart of accounts...');
  
  const accountsToCreate = [];
  for (const client of insertedClients) {
    if (client.clientType === 'business') {
      // Business accounts
      accountsToCreate.push(
        {
          userId,
          clientId: client.id,
          accountNumber: '1000',
          accountName: 'Operating Account',
          accountType: 'asset',
          accountSubtype: 'cash',
          balance: 45000 * 100, // $45,000 in cents
          taxCategory: 'cash',
        },
        {
          userId,
          clientId: client.id,
          accountNumber: '1200',
          accountName: 'Accounts Receivable',
          accountType: 'asset',
          accountSubtype: 'receivable',
          balance: 12500 * 100, // $12,500
          taxCategory: 'accounts_receivable',
        },
        {
          userId,
          clientId: client.id,
          accountNumber: '2000',
          accountName: 'Accounts Payable',
          accountType: 'liability',
          accountSubtype: 'payable',
          balance: 8200 * 100, // $8,200
          taxCategory: 'accounts_payable',
        },
        {
          userId,
          clientId: client.id,
          accountNumber: '4000',
          accountName: 'Service Revenue',
          accountType: 'revenue',
          accountSubtype: 'operating',
          balance: 0,
          taxCategory: 'business_income',
        },
        {
          userId,
          clientId: client.id,
          accountNumber: '5000',
          accountName: 'Operating Expenses',
          accountType: 'expense',
          accountSubtype: 'operating',
          balance: 0,
          taxCategory: 'business_expense',
        }
      );
    } else {
      // Individual accounts
      accountsToCreate.push(
        {
          userId,
          clientId: client.id,
          accountNumber: '1000',
          accountName: 'Checking Account',
          accountType: 'asset',
          accountSubtype: 'cash',
          balance: 15000 * 100, // $15,000
          taxCategory: 'cash',
        },
        {
          userId,
          clientId: client.id,
          accountNumber: '4000',
          accountName: 'Freelance Income',
          accountType: 'revenue',
          accountSubtype: 'self_employment',
          balance: 0,
          taxCategory: 'self_employment_income',
        },
        {
          userId,
          clientId: client.id,
          accountNumber: '5000',
          accountName: 'Business Expenses',
          accountType: 'expense',
          accountSubtype: 'business',
          balance: 0,
          taxCategory: 'business_expense',
        }
      );
    }
  }

  const insertedAccounts = [];
  for (const account of accountsToCreate) {
    const [result] = await db.insert(schema.accounts).values(account);
    insertedAccounts.push({ id: result.insertId, ...account });
  }
  console.log(`  ✓ Created ${insertedAccounts.length} accounts`);

  // 3. Create Transactions for the past 3 months
  console.log('\n📊 Creating bookkeeping transactions...');
  
  const transactionsToCreate = [];
  const today = new Date();
  
  for (const client of insertedClients) {
    const clientAccounts = insertedAccounts.filter(a => a.clientId === client.id);
    const cashAccount = clientAccounts.find(a => a.accountType === 'asset');
    const revenueAccount = clientAccounts.find(a => a.accountType === 'revenue');
    const expenseAccount = clientAccounts.find(a => a.accountType === 'expense');

    if (!cashAccount || !revenueAccount || !expenseAccount) continue;

    // Generate 90 days of transactions
    for (let daysAgo = 90; daysAgo >= 0; daysAgo -= 3) {
      const transactionDate = new Date(today);
      transactionDate.setDate(transactionDate.getDate() - daysAgo);

      // Revenue transactions (every 7 days)
      if (daysAgo % 7 === 0) {
        const revenueAmount = client.clientType === 'business' 
          ? Math.floor(Math.random() * 5000 + 3000) * 100 // $3k-$8k
          : Math.floor(Math.random() * 2000 + 1000) * 100; // $1k-$3k

        transactionsToCreate.push({
          userId,
          clientId: client.id,
          debitAccountId: cashAccount.id,
          creditAccountId: revenueAccount.id,
          transactionDate,
          description: client.clientType === 'business' 
            ? 'Client payment received' 
            : 'Freelance project payment',
          amount: revenueAmount,
          category: 'revenue',
          subcategory: client.clientType === 'business' ? 'consulting_services' : 'freelance_income',
          vendor: null,
          customer: `Client ${Math.floor(Math.random() * 10) + 1}`,
          paymentMethod: 'bank_transfer',
        });
      }

      // Expense transactions (every 3-5 days)
      if (daysAgo % 4 === 0) {
        const expenseCategories = [
          { category: 'office_supplies', description: 'Office supplies purchase', amount: Math.floor(Math.random() * 200 + 50) * 100 },
          { category: 'software', description: 'Software subscription', amount: Math.floor(Math.random() * 100 + 30) * 100 },
          { category: 'utilities', description: 'Internet and phone', amount: Math.floor(Math.random() * 150 + 80) * 100 },
          { category: 'marketing', description: 'Online advertising', amount: Math.floor(Math.random() * 300 + 100) * 100 },
          { category: 'professional_services', description: 'Legal consultation', amount: Math.floor(Math.random() * 500 + 200) * 100 },
        ];

        const expense = expenseCategories[Math.floor(Math.random() * expenseCategories.length)];

        transactionsToCreate.push({
          userId,
          clientId: client.id,
          debitAccountId: expenseAccount.id,
          creditAccountId: cashAccount.id,
          transactionDate,
          description: expense.description,
          amount: -expense.amount, // Negative for expenses
          category: 'expense',
          subcategory: expense.category,
          vendor: `Vendor ${Math.floor(Math.random() * 5) + 1}`,
          customer: null,
          paymentMethod: 'credit_card',
        });
      }
    }
  }

  for (const transaction of transactionsToCreate) {
    await db.insert(schema.bookkeepingTransactions).values(transaction);
  }
  console.log(`  ✓ Created ${transactionsToCreate.length} transactions`);

  // 4. Calculate and save KPIs for each client
  console.log('\n📈 Calculating KPIs...');
  
  for (const client of insertedClients) {
    const clientTransactions = transactionsToCreate.filter(t => t.clientId === client.id);
    
    // Calculate metrics from last 30 days
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentTransactions = clientTransactions.filter(
      t => new Date(t.transactionDate) >= thirtyDaysAgo
    );

    const totalRevenue = recentTransactions
      .filter(t => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = Math.abs(recentTransactions
      .filter(t => t.amount < 0)
      .reduce((sum, t) => sum + t.amount, 0));

    const netIncome = totalRevenue - totalExpenses;
    
    // Get cash balance
    const clientAccounts = insertedAccounts.filter(a => a.clientId === client.id);
    const cashBalance = clientAccounts
      .filter(a => a.accountType === 'asset')
      .reduce((sum, a) => sum + a.balance, 0);

    // Calculate KPIs
    const netProfitMargin = totalRevenue > 0 
      ? Math.round((netIncome / totalRevenue) * 10000) 
      : 0;

    const avgMonthlyExpenses = totalExpenses;
    const cashRunwayMonths = avgMonthlyExpenses > 0
      ? Math.round((cashBalance / avgMonthlyExpenses) * 100)
      : 99900;

    const operatingExpenseRatio = totalRevenue > 0
      ? Math.round((totalExpenses / totalRevenue) * 10000)
      : 0;

    const revenueGrowthRate = 500; // 5% placeholder

    const estimatedTaxRate = 0.30;
    const estimatedTaxLiability = Math.round(netIncome * estimatedTaxRate);
    const taxReserve = estimatedTaxLiability;
    const reinvestmentBuffer = Math.round(netIncome * 0.10);
    const ownerPayCapacity = Math.max(0, netIncome - taxReserve - reinvestmentBuffer);

    const taxExposureScore = netIncome > 0 && taxReserve === 0 ? 75 : 25;

    const profitabilityScore = Math.min(100, Math.max(0, netProfitMargin / 20));
    const liquidityScore = Math.min(100, Math.max(0, (cashRunwayMonths / 100) * 20));
    const growthScore = Math.min(100, Math.max(0, 50 + (revenueGrowthRate / 100)));
    const financialHealthScore = Math.round((profitabilityScore + liquidityScore + growthScore) / 3);

    // Generate insights
    const insights = [];
    if (netProfitMargin < 1000) insights.push("💡 Profit margin is below 10%. Consider reviewing pricing or reducing costs.");
    if (cashRunwayMonths < 300) insights.push("⚠️ Cash runway is less than 3 months. Prioritize cash flow management.");
    if (ownerPayCapacity > 0) insights.push(`✅ You can safely pay yourself $${(ownerPayCapacity / 100).toFixed(2)} this month`);

    const warnings = [];
    if (cashRunwayMonths < 200) warnings.push({ type: "critical", message: "Cash runway critically low" });
    if (netIncome < 0) warnings.push({ type: "warning", message: "Operating at a loss" });

    const recommendations = [];
    if (netProfitMargin < 1500) recommendations.push("Consider raising prices by 10-15%");
    if (operatingExpenseRatio > 8000) recommendations.push("Review and reduce operating expenses");

    await db.insert(schema.kpiSnapshots).values({
      userId,
      clientId: client.id,
      snapshotDate: new Date(),
      period: 'monthly',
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
    });

    console.log(`  ✓ KPIs calculated for: ${client.businessName || `${client.firstName} ${client.lastName}`}`);
    console.log(`    - Net Profit Margin: ${(netProfitMargin / 100).toFixed(2)}%`);
    console.log(`    - Cash Runway: ${(cashRunwayMonths / 100).toFixed(1)} months`);
    console.log(`    - Financial Health Score: ${financialHealthScore}/100`);
  }

  // 5. Create Cash Flow Forecasts
  console.log('\n🔮 Creating cash flow forecasts...');
  
  for (const client of insertedClients) {
    const clientTransactions = transactionsToCreate.filter(t => t.clientId === client.id);
    
    const income = clientTransactions
      .filter(t => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = Math.abs(clientTransactions
      .filter(t => t.amount < 0)
      .reduce((sum, t) => sum + t.amount, 0));
    
    const avgMonthlyIncome = Math.round((income / 90) * 30);
    const avgMonthlyExpenses = Math.round((expenses / 90) * 30);
    
    const forecastPeriod = 90; // 90 days
    const projectedIncome = Math.round((avgMonthlyIncome / 30) * forecastPeriod);
    const projectedExpenses = Math.round((avgMonthlyExpenses / 30) * forecastPeriod);
    const projectedCashFlow = projectedIncome - projectedExpenses;
    
    const clientAccounts = insertedAccounts.filter(a => a.clientId === client.id);
    const cashBalance = clientAccounts
      .filter(a => a.accountType === 'asset')
      .reduce((sum, a) => sum + a.balance, 0);
    
    const projectedBalance = cashBalance + projectedCashFlow;
    const burnRate = avgMonthlyExpenses - avgMonthlyIncome;
    const runway = burnRate > 0 ? Math.floor(cashBalance / burnRate) : 999;

    await db.insert(schema.cashFlowForecasts).values({
      userId,
      clientId: client.id,
      forecastDate: new Date(),
      forecastPeriod,
      projectedIncome,
      projectedExpenses,
      projectedCashFlow,
      projectedBalance,
      burnRate,
      runway,
      confidenceScore: 75,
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
    });

    console.log(`  ✓ Forecast created for: ${client.businessName || `${client.firstName} ${client.lastName}`}`);
  }

  console.log('\n✅ Database seeding completed successfully!');
  console.log('\n📊 Summary:');
  console.log(`  - ${insertedClients.length} clients created`);
  console.log(`  - ${insertedAccounts.length} accounts created`);
  console.log(`  - ${transactionsToCreate.length} transactions created`);
  console.log(`  - ${insertedClients.length} KPI snapshots calculated`);
  console.log(`  - ${insertedClients.length} cash flow forecasts generated`);
  console.log('\n🎉 Your platform is now fully populated with sample data!');
  console.log('   Visit the Dashboard to see real KPIs and financial intelligence in action.\n');

} catch (error) {
  console.error('\n❌ Error seeding database:', error);
  process.exit(1);
} finally {
  await connection.end();
}
