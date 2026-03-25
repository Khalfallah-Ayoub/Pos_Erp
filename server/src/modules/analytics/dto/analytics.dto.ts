import { z } from 'zod';

// Profit query parameters
export const profitQuerySchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  period: z.enum(['daily', 'monthly', 'yearly']).default('daily'),
});

// Dashboard query
export const dashboardQuerySchema = z.object({
  period: z.enum(['today', 'week', 'month', 'year']).default('month'),
});

// Date range query
export const dateRangeSchema = z.object({
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
});

export type ProfitQueryDto = z.infer<typeof profitQuerySchema>;
export type DashboardQueryDto = z.infer<typeof dashboardQuerySchema>;
