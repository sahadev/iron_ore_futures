import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import * as db from "./db";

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

  // Futures prices router
  futures: router({
    // Get latest price for a specific contract
    getLatestPrice: publicProcedure
      .input(z.object({ contractCode: z.string() }))
      .query(async ({ input }) => {
        return await db.getLatestPrice(input.contractCode);
      }),

    // Get historical prices
    getHistoricalPrices: publicProcedure
      .input(z.object({
        contractCode: z.string(),
        startDate: z.date(),
        endDate: z.date(),
      }))
      .query(async ({ input }) => {
        return await db.getHistoricalPrices(
          input.contractCode,
          input.startDate,
          input.endDate
        );
      }),

    // Get all active contracts
    getAllActiveContracts: publicProcedure
      .query(async () => {
        return await db.getAllActiveContracts();
      }),
  }),

  // Fundamental factors router
  fundamental: router({
    // Get fundamental factors
    getFactors: publicProcedure
      .input(z.object({
        factorType: z.string().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getFundamentalFactors(
          input.factorType,
          input.startDate,
          input.endDate
        );
      }),
  }),

  // Price predictions router
  prediction: router({
    // Get latest prediction
    getLatestPrediction: publicProcedure
      .input(z.object({ contractCode: z.string() }))
      .query(async ({ input }) => {
        return await db.getLatestPrediction(input.contractCode);
      }),

    // Get predictions
    getPredictions: publicProcedure
      .input(z.object({
        contractCode: z.string(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getPredictions(
          input.contractCode,
          input.startDate,
          input.endDate
        );
      }),
  }),

  // Price anomalies router
  anomaly: router({
    // Get recent anomalies
    getRecentAnomalies: publicProcedure
      .input(z.object({
        contractCode: z.string().optional(),
        limit: z.number().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getRecentAnomalies(
          input.contractCode,
          input.limit
        );
      }),

    // Get unresolved anomalies
    getUnresolvedAnomalies: publicProcedure
      .query(async () => {
        return await db.getUnresolvedAnomalies();
      }),
  }),

  // Trading advices router
  advice: router({
    // Get latest advice
    getLatestAdvice: publicProcedure
      .input(z.object({ contractCode: z.string() }))
      .query(async ({ input }) => {
        return await db.getLatestAdvice(input.contractCode);
      }),

    // Get active advices
    getActiveAdvices: publicProcedure
      .query(async () => {
        return await db.getActiveAdvices();
      }),
  }),
});

export type AppRouter = typeof appRouter;
