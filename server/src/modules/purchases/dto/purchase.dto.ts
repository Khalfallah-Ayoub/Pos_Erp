import { z } from 'zod';
import { Decimal } from '@prisma/client/runtime/library';

// ============================================================
// Create Purchase Order Schema
// ============================================================

export const createPurchaseOrderItemSchema = z.object({
  productId: z.string().uuid('يجب أن يكون معرف المنتج UUID صحيح'),
  quantity: z.number().int().positive('الكمية يجب أن تكون رقماً موجباً'),
  unitCost: z.number().positive('سعر الوحدة يجب أن يكون موجباً'),
  expiryDate: z.date().optional(),
});

export const createPurchaseOrderSchema = z.object({
  orderNumber: z
    .string()
    .min(1, 'رقم الطلب مطلوب')
    .max(50, 'رقم الطلب لا يجب أن يتجاوز 50 حرف'),
  supplierId: z.string().uuid('معرف المورد يجب أن يكون UUID صحيح'),
  items: z.array(createPurchaseOrderItemSchema).min(1, 'يجب أن يكون هناك عنصر واحد على الأقل'),
  discountAmount: z.number().nonnegative('الخصم يجب أن يكون رقماً موجباً').optional().default(0),
  taxAmount: z.number().nonnegative('الضريبة يجب أن تكون رقماً موجباً').optional().default(0),
  expectedAt: z.date().optional(),
  notes: z.string().max(500, 'الملاحظات لا يجب أن تتجاوز 500 حرف').optional(),
});

export type CreatePurchaseOrderDto = z.infer<typeof createPurchaseOrderSchema>;
export type CreatePurchaseOrderItemDto = z.infer<typeof createPurchaseOrderItemSchema>;

// ============================================================
// Update Purchase Order Schema
// ============================================================

export const updatePurchaseOrderSchema = z.object({
  discountAmount: z.number().nonnegative('الخصم يجب أن يكون رقماً موجباً').optional(),
  taxAmount: z.number().nonnegative('الضريبة يجب أن تكون رقماً موجباً').optional(),
  expectedAt: z.date().optional(),
  notes: z.string().max(500, 'الملاحظات لا يجب أن تتجاوز 500 حرف').optional(),
});

export type UpdatePurchaseOrderDto = z.infer<typeof updatePurchaseOrderSchema>;

// ============================================================
// Add Item Schema
// ============================================================

export const addItemSchema = z.object({
  productId: z.string().uuid('معرف المنتج غير صحيح'),
  quantity: z.number().int().positive('الكمية يجب أن تكون رقماً موجباً'),
  unitCost: z.number().positive('سعر الوحدة يجب أن يكون موجباً'),
  expiryDate: z.date().optional(),
});

export type AddItemDto = z.infer<typeof addItemSchema>;

// ============================================================
// Update Item Schema
// ============================================================

export const updateItemSchema = z.object({
  quantity: z.number().int().positive('الكمية يجب أن تكون رقماً موجباً').optional(),
  unitCost: z.number().positive('سعر الوحدة يجب أن يكون موجباً').optional(),
  expiryDate: z.date().optional(),
});

export type UpdateItemDto = z.infer<typeof updateItemSchema>;

// ============================================================
// Payment Schema
// ============================================================

export const recordPaymentSchema = z.object({
  amount: z.number().positive('المبلغ يجب أن يكون موجباً'),
  method: z.enum(['CASH', 'DEFERRED', 'MIXED', 'CARD', 'TRANSFER'], {
    errorMap: () => ({ message: 'طريقة الدفع غير صحيحة' }),
  }),
  reference: z.string().optional(),
  notes: z.string().max(500, 'الملاحظات لا يجب أن تتجاوز 500 حرف').optional(),
  receivedById: z.string().uuid().optional(),
});

export type RecordPaymentDto = z.infer<typeof recordPaymentSchema>;

// ============================================================
// Receive Items Schema
// ============================================================

export const receiveItemsSchema = z.object({
  receivedQuantity: z.number().int().nonnegative('الكمية المستلمة يجب أن تكون رقماً غير سالب'),
});

export type ReceiveItemsDto = z.infer<typeof receiveItemsSchema>;

// ============================================================
// Query Options Schema
// ============================================================

export const queryOptionsSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional().default('asc'),
});

export type QueryOptionsDto = z.infer<typeof queryOptionsSchema>;
