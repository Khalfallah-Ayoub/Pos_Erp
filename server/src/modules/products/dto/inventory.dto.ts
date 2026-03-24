import { z } from 'zod';

/**
 * Inventory Operation Schema (Add/Remove/Adjust)
 */
export const inventoryOperationSchema = z.object({
  quantity: z
    .number()
    .int()
    .refine((val) => val !== 0, 'الكمية يجب أن تكون ليست صفر'),
  reason: z
    .string({ required_error: 'السبب مطلوب' })
    .min(2, 'السبب يجب أن يكون على الأقل حرفين')
    .max(200, 'السبب يجب أن لا يتجاوز 200 حرف'),
  reference: z
    .string()
    .max(100, 'المرجع يجب أن لا يتجاوز 100 حرف')
    .optional(),
  notes: z
    .string()
    .max(500, 'الملاحظات يجب أن لا تتجاوز 500 حرف')
    .optional(),
});

/**
 * Stock Movement Query Schema
 */
export const stockMovementQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  type: z.enum(['PURCHASE', 'SALE', 'RETURN', 'ADJUSTMENT', 'DAMAGE', 'TRANSFER']).optional(),
  sortBy: z.enum(['createdAt', 'quantity']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

/**
 * Transfer Stock Schema
 */
export const transferStockSchema = z.object({
  fromProductId: z.string().uuid('معرف المنتج الأصلي غير صحيح'),
  toProductId: z.string().uuid('معرف المنتج الهدف غير صحيح'),
  quantity: z
    .number()
    .int()
    .positive('الكمية يجب أن تكون موجبة'),
  reason: z
    .string()
    .min(2)
    .max(200),
}).refine(
  (data) => data.fromProductId !== data.toProductId,
  {
    message: 'لا يمكن تحويل المخزون للمنتج نفسه',
    path: ['toProductId'],
  }
);

// Export inferred types
export type InventoryOperationInput = z.infer<typeof inventoryOperationSchema>;
export type StockMovementQueryInput = z.infer<typeof stockMovementQuerySchema>;
export type TransferStockInput = z.infer<typeof transferStockSchema>;
