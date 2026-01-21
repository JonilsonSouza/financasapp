import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import {
  getUserCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getUserTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getDashboardSummary,
  getExpensesByCategory,
} from "./db";

export const appRouter = router({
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

  categories: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserCategories(ctx.user.id);
    }),
    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1).max(64),
          description: z.string().optional(),
          color: z.string().regex(/^#[0-9A-F]{6}$/i).default("#3B82F6"),
          icon: z.string().max(32).default("tag"),
          type: z.enum(["income", "expense"]).default("expense"),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await createCategory(ctx.user.id, input);
        return { success: true };
      }),
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1).max(64).optional(),
          description: z.string().optional(),
          color: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
          icon: z.string().max(32).optional(),
          type: z.enum(["income", "expense"]).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await updateCategory(id, ctx.user.id, data);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deleteCategory(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  transactions: router({
    list: protectedProcedure
      .input(
        z.object({
          categoryId: z.number().optional(),
          type: z.enum(["income", "expense"]).optional(),
          startDate: z.date().optional(),
          endDate: z.date().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        return getUserTransactions(ctx.user.id, input);
      }),
    create: protectedProcedure
      .input(
        z.object({
          categoryId: z.number(),
          amount: z.number().int().positive(),
          description: z.string().optional(),
          type: z.enum(["income", "expense"]),
          date: z.date(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await createTransaction(ctx.user.id, input);
        return { success: true };
      }),
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          categoryId: z.number().optional(),
          amount: z.number().int().positive().optional(),
          description: z.string().optional(),
          type: z.enum(["income", "expense"]).optional(),
          date: z.date().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await updateTransaction(id, ctx.user.id, data);
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deleteTransaction(input.id, ctx.user.id);
        return { success: true };
      }),
  }),

  dashboard: router({
    summary: protectedProcedure.query(async ({ ctx }) => {
      return getDashboardSummary(ctx.user.id);
    }),
    expensesByCategory: protectedProcedure
      .input(
        z.object({
          startDate: z.date(),
          endDate: z.date(),
        })
      )
      .query(async ({ ctx, input }) => {
        return getExpensesByCategory(ctx.user.id, input.startDate, input.endDate);
      }),
  }),
});

export type AppRouter = typeof appRouter;
