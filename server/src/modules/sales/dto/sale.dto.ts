import { z } from 'zod';

/**
 * Sale item schema
 */
const saleItemSchema = z.object({
  productId: z.string().uuid('معرف المنتج غير صحيح'),
  quantity: z.number().int().positive('الكمية يجب أن تكون أكبر من صفر'),
  unitPrice: z.number().positive('السعر يجب أن يكون أكبر من صفر'),
  discount: z.number().nonnegative('الخصم يجب أن يكون موجباً أو صفر').optional(),
});

/**
 * Create sale validation schema
 */
export const createSaleSchema = z.object({
  customerId: z.string().uuid().optional().nullable(),
  sellerId: z.string().uuid('معرف البائع مطلوب'),
  shiftId: z.string().uuid().optional().nullable(),  // Optional in input - service auto-links

  items: z
    .array(saleItemSchema, { required_error: 'عناصر البيع مطلوبة' })
    .min(1, 'يجب أن يكون هناك عنصر واحد على الأقل'),

  discountAmount: z.number().nonnegative('الخصم يجب أن يكون موجباً أو صفر').default(0),
  discountPercent: z
    .number()
    .min(0)
    .max(100, 'نسبة الخصم يجب أن تكون بين 0 و 100')
    .optional(),
  taxAmount: z.number().nonnegative('الضريبة يجب أن تكون موجبة أو صفر').default(0),

  paymentMethod: z.enum(['CASH', 'DEFERRED', 'MIXED', 'CARD', 'TRANSFER'], {
    required_error: 'طريقة الدفع مطلوبة',
  }),
  paidAmount: z.number().nonnegative('المبلغ المدفوع يجب أن يكون موجباً أو صفر'),

  needsDelivery: z.boolean().default(false),
  notes: z
    .string()
    .max(500, 'الملاحظات يجب أن لا تتجاوز 500 حرف')
    .optional()
    .nullable(),
});

/**
 * Update sale validation schema (notes only)
 */
export const updateSaleSchema = z.object({
  notes: z
    .string()
    .max(500, 'الملاحظات يجب أن لا تتجاوز 500 حرف')
    .optional()
    .nullable(),
});

/**
 * Record payment validation schema
 */
export const recordPaymentSchema = z.object({
  amount: z
    .number({ message: 'المبلغ يجب أن يكون رقماً' })
    .positive('المبلغ يجب أن يكون أكبر من صفر'),
  paymentMethod: z.enum(['CASH', 'CARD', 'TRANSFER'], {
    required_error: 'طريقة الدفع مطلوبة',
  }),
  notes: z
    .string()
    .max(300, 'الملاحظات يجب أن لا تتجاوز 300 حرف')
    .optional()
    .nullable(),
});

/**
 * Sale query filters validation
 */
export const saleQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  status: z
    .enum(['PENDING', 'COMPLETED', 'CANCELLED', 'REFUNDED'])
    .optional(),
  paymentMethod: z
    .enum(['CASH', 'DEFERRED', 'MIXED', 'CARD', 'TRANSFER'])
    .optional(),
  customerId: z.string().uuid().optional(),
  sellerId: z.string().uuid().optional(),
  sortBy: z.enum(['createdAt', 'total', 'invoiceNumber']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

/**
 * Date range query validation
 */
export const saleByDateRangeSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  startDate: z.string().datetime('تاريخ البداية غير صحيح'),
  endDate: z.string().datetime('تاريخ النهاية غير صحيح'),
  sortBy: z.enum(['createdAt', 'total']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

/**
 * Search validation
 */
export const saleSearchSchema = z.object({
  q: z.string().min(1, 'كلمة البحث مطلوبة').max(100),
  limit: z.coerce.number().int().positive().max(50).default(10),
});

// Export types from schemas
export type CreateSaleInput = z.infer<typeof createSaleSchema>;
export type UpdateSaleInput = z.infer<typeof updateSaleSchema>;
export type RecordPaymentInput = z.infer<typeof recordPaymentSchema>;
export type SaleQueryInput = z.infer<typeof saleQuerySchema>;
export type SaleByDateRangeInput = z.infer<typeof saleByDateRangeSchema>;
export type SaleSearchInput = z.infer<typeof saleSearchSchema>;
