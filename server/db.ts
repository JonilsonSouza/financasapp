import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, categories, transactions, InsertCategory, InsertTransaction } from "../drizzle/schema";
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

/**
 * Get all categories for a user
 */
export async function getUserCategories(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(categories).where(eq(categories.userId, userId)).orderBy(categories.createdAt);
}

/**
 * Create a new category
 */
export async function createCategory(
  userId: number,
  data: Omit<InsertCategory, 'userId' | 'createdAt' | 'updatedAt'>
) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const result = await db.insert(categories).values({
    ...data,
    userId,
  });
  
  return result;
}

/**
 * Update a category
 */
export async function updateCategory(
  categoryId: number,
  userId: number,
  data: Partial<Omit<InsertCategory, 'userId' | 'createdAt' | 'updatedAt'>>
) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const result = await db
    .update(categories)
    .set(data)
    .where(eq(categories.id, categoryId) && eq(categories.userId, userId));
  
  return result;
}

/**
 * Delete a category
 */
export async function deleteCategory(categoryId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  return db.delete(categories).where(eq(categories.id, categoryId) && eq(categories.userId, userId));
}

/**
 * Get all transactions for a user with optional filtering
 */
export async function getUserTransactions(
  userId: number,
  filters?: {
    categoryId?: number;
    type?: 'income' | 'expense';
    startDate?: Date;
    endDate?: Date;
  }
) {
  const db = await getDb();
  if (!db) return [];
  
  const conditions = [eq(transactions.userId, userId)];
  
  if (filters?.categoryId) {
    conditions.push(eq(transactions.categoryId, filters.categoryId));
  }
  
  if (filters?.type) {
    conditions.push(eq(transactions.type, filters.type));
  }
  
  if (filters?.startDate) {
    conditions.push(gte(transactions.date, filters.startDate));
  }
  
  if (filters?.endDate) {
    conditions.push(lte(transactions.date, filters.endDate));
  }
  
  return db
    .select()
    .from(transactions)
    .where(and(...conditions))
    .orderBy(desc(transactions.date));
}

/**
 * Create a new transaction
 */
export async function createTransaction(
  userId: number,
  data: Omit<InsertTransaction, 'userId' | 'createdAt' | 'updatedAt'>
) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  return db.insert(transactions).values({
    ...data,
    userId,
  });
}

/**
 * Update a transaction
 */
export async function updateTransaction(
  transactionId: number,
  userId: number,
  data: Partial<Omit<InsertTransaction, 'userId' | 'createdAt' | 'updatedAt'>>
) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  return db
    .update(transactions)
    .set(data)
    .where(eq(transactions.id, transactionId) && eq(transactions.userId, userId));
}

/**
 * Delete a transaction
 */
export async function deleteTransaction(transactionId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  return db.delete(transactions).where(eq(transactions.id, transactionId) && eq(transactions.userId, userId));
}

/**
 * Get dashboard summary for a user (current month)
 */
export async function getDashboardSummary(userId: number) {
  const db = await getDb();
  if (!db) return { income: 0, expenses: 0, balance: 0 };
  
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  
  const results = await db
    .select({
      type: transactions.type,
      total: sql<number>`SUM(${transactions.amount})`,
    })
    .from(transactions)
    .where(
      eq(transactions.userId, userId) &&
      gte(transactions.date, startOfMonth) &&
      lte(transactions.date, endOfMonth)
    )
    .groupBy(transactions.type);
  
  let income = 0;
  let expenses = 0;
  
  results.forEach(row => {
    if (row.type === 'income') {
      income = row.total || 0;
    } else {
      expenses = row.total || 0;
    }
  });
  
  return {
    income,
    expenses,
    balance: income - expenses,
  };
}

/**
 * Get expenses by category for a given period
 */
export async function getExpensesByCategory(
  userId: number,
  startDate: Date,
  endDate: Date
) {
  const db = await getDb();
  if (!db) return [];
  
  return db
    .select({
      categoryId: transactions.categoryId,
      categoryName: categories.name,
      categoryColor: categories.color,
      total: sql<number>`SUM(${transactions.amount})`,
      count: sql<number>`COUNT(*)`,
    })
    .from(transactions)
    .innerJoin(categories, eq(transactions.categoryId, categories.id))
    .where(
      eq(transactions.userId, userId) &&
      eq(transactions.type, 'expense') &&
      gte(transactions.date, startDate) &&
      lte(transactions.date, endDate)
    )
    .groupBy(transactions.categoryId);
}


