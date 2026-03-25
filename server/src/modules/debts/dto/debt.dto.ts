import { z } from 'zod';

export const createDebtSchema = z.object({
  customerId: z.string().uuid('معرّف العميل غير صحيح'),
  saleId: z.string().uuid('معرّف البيعة غير صحيح').optional().nullable(),
  originalAmount: z.number().positive('المبلغ يجب أن يكون موجباً'),
  dueDate: z.string().or(z.date()).optional().nullable(),
  notes: z.string().max(500, 'الملاحظات لا تتجاوز 500 حرف').optional().nullable(),
});

export const updateDebtSchema = z.object({
  dueDate: z.string().or(z.date()).optional().nullable(),
  notes: z.string().max(500, 'الملاحظات لا تتجاوز 500 حرف').optional().nullable(),
});

export const recordPaymentSchema = z.object({
  amount: z.number().positive('مبلغ الدفعة يجب أن يكون موجباً'),
  method: z.enum(['CASH', 'CARD', 'TRANSFER'], {
    errorMap: () => ({ message: 'طريقة الدفع غير صحيحة' }),
  }),
  notes: z.string().max(500, 'الملاحظات لا تتجاوز 500 حرف').optional().nullable(),
  receivedById: z.string().uuid('معرّف المستقبل غير صحيح').optional().nullable(),
});

export const debtQuerySchema = z.object({
  page: z.union([z.string(), z.number()]).transform(val => parseInt(val as string, 10)).default(1),
  limit: z.union([z.string(), z.number()]).transform(val => parseInt(val as string, 10)).default(10),
  status: z.string().optional(),
  customerId: z.string().optional(),
  sortBy: z.string().default('createdAt'),
  sortOrder: z.string().default('desc'),
  overdueOnly: z.union([z.string(), z.boolean()]).transform(val => val === 'true' || val === true).default(false),
}).transform(data => ({
  page: Number.isNaN(data.page) ? 1 : Math.max(1, data.page),
  limit: Number.isNaN(data.limit) ? 10 : Math.max(1, data.limit),
  status: data.status ? (data.status as any) : undefined,
  customerId: data.customerId,
  sortBy: data.sortBy as 'createdAt' | 'dueDate' | 'remainingAmount',
  sortOrder: data.sortOrder as 'asc' | 'desc',
  overdueOnly: data.overdueOnly,
}));

export const dateRangeSchema = z.object({
  startDate: z.string().or(z.date()).optional(),
  endDate: z.string().or(z.date()).optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().default(10),
});

export type CreateDebtDto = z.infer<typeof createDebtSchema>;
export type UpdateDebtDto = z.infer<typeof updateDebtSchema>;
export type RecordPaymentDto = z.infer<typeof recordPaymentSchema>;
export type DebtQueryDto = z.infer<typeof debtQuerySchema>;
export type DateRangeDto = z.infer<typeof dateRangeSchema>;
