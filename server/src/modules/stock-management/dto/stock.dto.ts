import { z } from 'zod';

// ============================================================================
// Stock Operations Schemas
// ============================================================================

/**
 * Add Stock - زيادة المخزون
 */
export const addStockSchema = z.object({
  quantity: z.number().int().positive('الكمية يجب أن تكون رقم موجب'),
  reason: z.string().min(5, 'السبب يجب أن يكون 5 أحرف على الأقل').max(200),
  reference: z.string().max(100).optional(),
  notes: z.string().max(500).optional(),
});

export type AddStockDto = z.infer<typeof addStockSchema>;

/**
 * Remove Stock - إنقاص المخزون
 */
export const removeStockSchema = z.object({
  quantity: z.number().int().positive('الكمية يجب أن تكون رقم موجب'),
  reason: z.string().min(5, 'السبب يجب أن يكون 5 أحرف على الأقل').max(200),
  reference: z.string().max(100).optional(),
  notes: z.string().max(500).optional(),
});

export type RemoveStockDto = z.infer<typeof removeStockSchema>;

/**
 * Adjust Stock - تصحيح المخزون
 */
export const adjustStockSchema = z.object({
  newQuantity: z.number().int().nonnegative('الكمية الجديدة يجب أن تكون 0 أو أكثر'),
  reason: z.string().min(5, 'السبب يجب أن يكون 5 أحرف على الأقل').max(200),
  notes: z.string().max(500).optional(),
});

export type AdjustStockDto = z.infer<typeof adjustStockSchema>;

/**
 * Transfer Stock - نقل المخزون بين المنتجات
 */
export const transferStockSchema = z.object({
  toProductId: z.string().uuid('معرف المنتج المقصود يجب أن يكون UUID'),
  quantity: z.number().int().positive('الكمية يجب أن تكون رقم موجب'),
  reason: z.string().min(5).max(200),
  notes: z.string().max(500).optional(),
});

export type TransferStockDto = z.infer<typeof transferStockSchema>;

// ============================================================================
// Query Schemas
// ============================================================================

/**
 * Stock Balance Query - استعلام المخزون
 */
export const stockQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  categoryId: z.string().uuid().optional(),
  alertLevel: z.enum(['CRITICAL', 'WARNING', 'NORMAL', 'OVERSTOCK']).optional(),
  sortBy: z.enum(['name', 'stock', 'value', 'alertLevel']).default('name'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
  search: z.string().max(100).optional(),
});

export type StockQueryDto = z.infer<typeof stockQuerySchema>;

/**
 * Movement Query - استعلام حركات المخزون
 */
export const movementQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  type: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  sortBy: z.enum(['createdAt', 'quantity']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type MovementQueryDto = z.infer<typeof movementQuerySchema>;

/**
 * Category Filter - تصفية حسب الفئة
 */
export const categoryFilterSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  categoryId: z.string().uuid(),
  sortBy: z.enum(['name', 'stock', 'value']).default('name'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export type CategoryFilterDto = z.infer<typeof categoryFilterSchema>;
