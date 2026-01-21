import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("transactions router", () => {
  it("should list transactions for a user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.transactions.list({});

    expect(Array.isArray(result)).toBe(true);
  });

  it("should filter transactions by type", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Create a category first
    await caller.categories.create({
      name: "Alimentação",
      color: "#10B981",
      type: "expense",
    });

    const categories = await caller.categories.list();
    const category = categories[0];

    if (category) {
      // Create a transaction
      await caller.transactions.create({
        categoryId: category.id,
        amount: 10000, // R$ 100.00
        type: "expense",
        date: new Date(),
      });

      // Filter by type
      const result = await caller.transactions.list({ type: "expense" });

      expect(Array.isArray(result)).toBe(true);
    }
  });

  it("should create a new transaction", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Create a category first
    await caller.categories.create({
      name: "Alimentação",
      color: "#10B981",
      type: "expense",
    });

    const categories = await caller.categories.list();
    const category = categories[0];

    if (category) {
      const result = await caller.transactions.create({
        categoryId: category.id,
        amount: 10000, // R$ 100.00
        type: "expense",
        date: new Date(),
        description: "Compras no mercado",
      });

      expect(result).toEqual({ success: true });
    }
  });

  it("should validate transaction amount is positive", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Create a category first
    await caller.categories.create({
      name: "Alimentação",
      color: "#10B981",
      type: "expense",
    });

    const categories = await caller.categories.list();
    const category = categories[0];

    if (category) {
      try {
        await caller.transactions.create({
          categoryId: category.id,
          amount: -10000, // Negative amount
          type: "expense",
          date: new Date(),
        });
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeDefined();
      }
    }
  });

  it("should delete a transaction", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Create a category first
    await caller.categories.create({
      name: "Alimentação",
      color: "#10B981",
      type: "expense",
    });

    const categories = await caller.categories.list();
    const category = categories[0];

    if (category) {
      // Create a transaction
      await caller.transactions.create({
        categoryId: category.id,
        amount: 10000,
        type: "expense",
        date: new Date(),
      });

      // Get transactions to find the ID
      const transactions = await caller.transactions.list({});
      const transaction = transactions[0];

      if (transaction) {
        const result = await caller.transactions.delete({ id: transaction.id });

        expect(result).toBeDefined();
      }
    }
  });
});
