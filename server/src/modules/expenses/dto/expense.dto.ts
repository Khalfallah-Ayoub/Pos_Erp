import { z } from 'zod';
import { ExpenseCategory, ExpenseStatus } from '@prisma/client';

/**
 * Create Expense Validation Schema
 */
export const createExpenseSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().max(1000).optional(),
  category: z.enum(['RENT', 'ELECTRICITY', 'INTERNET', 'SALARY', 'MAINTENANCE', 'LOSS', 'DAMAGE', 'TRANSPORT', 'OTHER']),
  amount: z.number().positive('المبلغ يجب أن يكون أكبر من صفر'),
  expenseDate: z.union([z.date(), z.string().datetime()]).transform(val => typeof val === 'string' ? new Date(val) : val).optional(),
  supplierId: z.string().uuid().optional(),
  purchaseOrderId: z.string().uuid().optional(),
  shiftId: z.string().uuid().optional(),
  attachmentUrls: z.array(z.string().url()).optional(),
  notes: z.string().max(500).optional(),
  createdById: z.string().uuid().optional(),
});

export type CreateExpenseDto = z.infer<typeof createExpenseSchema>;

/**
 * Update Expense Validation Schema
 */
export const updateExpenseSchema = createExpenseSchema.partial().refine(
  data => {
    // إذا كان status مغيّر إلى PAID أو CANCELLED، لا يمكن تعديل المبلغ أو التاريخ
    // هذا التحقق سيتم في Service
    return true;
  }
);

export type UpdateExpenseDto = z.infer<typeof updateExpenseSchema>;

/**
 * Mark as Paid Schema
 */
export const markAsPaidSchema = z.object({
  receiptNumber: z.string().optional(),
  notes: z.string().max(500).optional(),
});

export type MarkAsPaidDto = z.infer<typeof markAsPaidSchema>;

/**
 * Cancel Expense Schema
 */
export const cancelExpenseSchema = z.object({
  reason: z.string().min(3).max(500),
  notes: z.string().max(500).optional(),
});

export type CancelExpenseDto = z.infer<typeof cancelExpenseSchema>;

/**
 * Query Schema
 */
export const querySchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
  sortBy: z.string().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type QueryDto = z.infer<typeof querySchema>;

/**
 * Date Range Schema
 */
export const dateRangeSchema = z.object({
  startDate: z.union([z.date(), z.string().datetime()]).transform(val => typeof val === 'string' ? new Date(val) : val),
  endDate: z.union([z.date(), z.string().datetime()]).transform(val => typeof val === 'string' ? new Date(val) : val),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
}).refine(data => data.startDate < data.endDate, {
  message: 'تاريخ البداية يجب أن يكون قبل تاريخ النهاية',
  path: ['startDate'],
});

export type DateRangeDto = z.infer<typeof dateRangeSchema>;
