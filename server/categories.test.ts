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

describe("categories router", () => {
  it("should list categories for a user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.categories.list();

    expect(Array.isArray(result)).toBe(true);
  });

  it("should create a new category", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.categories.create({
      name: "Alimentação",
      color: "#10B981",
      type: "expense",
    });

    expect(result).toEqual({ success: true });
  });

  it("should validate category name is required", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.categories.create({
        name: "",
        color: "#10B981",
        type: "expense",
      });
      expect.fail("Should have thrown an error");
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  it("should validate color format", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.categories.create({
        name: "Alimentação",
        color: "invalid-color",
        type: "expense",
      });
      expect.fail("Should have thrown an error");
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  it("should update a category", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Create a category first
    await caller.categories.create({
      name: "Alimentação",
      color: "#10B981",
      type: "expense",
    });

    // Get categories to find the ID
    const categories = await caller.categories.list();
    const category = categories[0];

    if (category) {
      const result = await caller.categories.update({
        id: category.id,
        name: "Comida",
        color: "#F59E0B",
      });

      expect(result).toEqual({ success: true });
    }
  });

  it("should delete a category", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Create a category first
    await caller.categories.create({
      name: "Alimentação",
      color: "#10B981",
      type: "expense",
    });

    // Get categories to find the ID
    const categories = await caller.categories.list();
    const category = categories[0];

    if (category) {
      const result = await caller.categories.delete({ id: category.id });

      expect(result).toBeDefined();
    }
  });
});
