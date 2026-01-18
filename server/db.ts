import { eq, and, or, like, desc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, clients, documents, taxReturns, financialReports, transactions, InsertClient, InsertDocument, InsertTaxReturn, InsertFinancialReport, InsertTransaction } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ CLIENT MANAGEMENT ============

export async function createClient(client: InsertClient) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(clients).values(client);
  return result;
}

export async function getClientById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(clients).where(eq(clients.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getClientsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(clients).where(eq(clients.userId, userId)).orderBy(desc(clients.createdAt));
}

export async function searchClients(userId: number, searchTerm: string) {
  const db = await getDb();
  if (!db) return [];
  
  const searchPattern = `%${searchTerm}%`;
  return await db.select().from(clients).where(
    and(
      eq(clients.userId, userId),
      or(
        like(clients.firstName, searchPattern),
        like(clients.lastName, searchPattern),
        like(clients.businessName, searchPattern),
        like(clients.ssn, searchPattern),
        like(clients.ein, searchPattern),
        like(clients.email, searchPattern)
      )
    )
  ).orderBy(desc(clients.createdAt));
}

export async function updateClient(id: number, userId: number, data: Partial<InsertClient>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(clients).set(data).where(and(eq(clients.id, id), eq(clients.userId, userId)));
}

export async function deleteClient(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(clients).where(and(eq(clients.id, id), eq(clients.userId, userId)));
}

// ============ DOCUMENT MANAGEMENT ============

export async function createDocument(document: InsertDocument) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(documents).values(document);
  return result;
}

export async function getDocumentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(documents).where(eq(documents.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getDocumentsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(documents).where(eq(documents.userId, userId)).orderBy(desc(documents.createdAt));
}

export async function getDocumentsByClientId(clientId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(documents).where(eq(documents.clientId, clientId)).orderBy(desc(documents.createdAt));
}

export async function updateDocument(id: number, userId: number, data: Partial<InsertDocument>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(documents).set(data).where(and(eq(documents.id, id), eq(documents.userId, userId)));
}

export async function deleteDocument(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(documents).where(and(eq(documents.id, id), eq(documents.userId, userId)));
}

// ============ TAX RETURN MANAGEMENT ============

export async function createTaxReturn(taxReturn: InsertTaxReturn) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(taxReturns).values(taxReturn);
  return result;
}

export async function getTaxReturnById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(taxReturns).where(eq(taxReturns.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getTaxReturnsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(taxReturns).where(eq(taxReturns.userId, userId)).orderBy(desc(taxReturns.createdAt));
}

export async function getTaxReturnsByClientId(clientId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(taxReturns).where(eq(taxReturns.clientId, clientId)).orderBy(desc(taxReturns.taxYear), desc(taxReturns.createdAt));
}

export async function updateTaxReturn(id: number, userId: number, data: Partial<InsertTaxReturn>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(taxReturns).set(data).where(and(eq(taxReturns.id, id), eq(taxReturns.userId, userId)));
}

export async function deleteTaxReturn(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(taxReturns).where(and(eq(taxReturns.id, id), eq(taxReturns.userId, userId)));
}

// ============ FINANCIAL REPORT MANAGEMENT ============

export async function createFinancialReport(report: InsertFinancialReport) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(financialReports).values(report);
  return result;
}

export async function getFinancialReportById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(financialReports).where(eq(financialReports.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getFinancialReportsByClientId(clientId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(financialReports).where(eq(financialReports.clientId, clientId)).orderBy(desc(financialReports.periodEnd));
}

export async function updateFinancialReport(id: number, userId: number, data: Partial<InsertFinancialReport>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(financialReports).set(data).where(and(eq(financialReports.id, id), eq(financialReports.userId, userId)));
}

// ============ TRANSACTION MANAGEMENT ============

export async function createTransaction(transaction: InsertTransaction) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(transactions).values(transaction);
  return result;
}

export async function getTransactionsByClientId(clientId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(transactions).where(eq(transactions.clientId, clientId)).orderBy(desc(transactions.transactionDate));
}

export async function updateTransaction(id: number, userId: number, data: Partial<InsertTransaction>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(transactions).set(data).where(and(eq(transactions.id, id), eq(transactions.userId, userId)));
}

// ============ STATISTICS ============

export async function getDashboardStats(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const [clientCount] = await db.select({ count: sql<number>`count(*)` }).from(clients).where(eq(clients.userId, userId));
  const [documentCount] = await db.select({ count: sql<number>`count(*)` }).from(documents).where(eq(documents.userId, userId));
  const [taxReturnCount] = await db.select({ count: sql<number>`count(*)` }).from(taxReturns).where(eq(taxReturns.userId, userId));
  const [pendingDocuments] = await db.select({ count: sql<number>`count(*)` }).from(documents).where(and(eq(documents.userId, userId), or(eq(documents.status, 'uploaded'), eq(documents.status, 'processing'))));
  
  return {
    clientCount: clientCount?.count || 0,
    documentCount: documentCount?.count || 0,
    taxReturnCount: taxReturnCount?.count || 0,
    pendingDocuments: pendingDocuments?.count || 0,
  };
}
