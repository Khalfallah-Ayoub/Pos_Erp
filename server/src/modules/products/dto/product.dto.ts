import { z } from 'zod';

/**
 * Create Product Schema
 */
export const createProductSchema = z
  .object({
    code: z
      .string({ required_error: 'رمز المنتج مطلوب' })
      .min(2, 'رمز المنتج يجب أن يكون على الأقل حرفين')
      .max(50, 'رمز المنتج يجب أن لا يتجاوز 50 حرف'),
    name: z
      .string({ required_error: 'اسم المنتج مطلوب' })
      .min(2, 'اسم المنتج يجب أن يكون على الأقل حرفين')
      .max(100, 'اسم المنتج يجب أن لا يتجاوز 100 حرف'),
    description: z
      .string()
      .max(500, 'الوصف يجب أن لا يتجاوز 500 حرف')
      .optional(),
    categoryId: z
      .string({ required_error: 'فئة المنتج مطلوبة' })
      .uuid('معرف الفئة غير صحيح'),
    preferredSupplierId: z
      .string()
      .uuid('معرف المورد غير صحيح')
      .optional()
      .nullable(),
    costPrice: z
      .number({ required_error: 'سعر التكلفة مطلوب' })
      .positive('سعر التكلفة يجب أن يكون أكبر من صفر'),
    sellingPrice: z
      .number({ required_error: 'سعر البيع مطلوب' })
      .positive('سعر البيع يجب أن يكون أكبر من صفر'),
    wholesalePrice: z
      .number()
      .positive('سعر الجملة يجب أن يكون أكبر من صفر')
      .optional()
      .nullable(),
    currentStock: z
      .number()
      .int()
      .nonnegative('المخزون الحالي يجب أن يكون موجب أو صفر')
      .default(0),
    minStock: z
      .number()
      .int()
      .nonnegative('الحد الأدنى يجب أن يكون موجب أو صفر')
      .default(0),
    maxStock: z
      .number()
      .int()
      .positive('الحد الأقصى يجب أن يكون أكبر من صفر')
      .optional()
      .nullable(),
    unit: z
      .string()
      .max(20, 'وحدة القياس يجب أن لا تتجاوز 20 حرف')
      .default('قطعة'),
    barcode: z
      .string()
      .max(100, 'الباركود يجب أن لا يتجاوز 100 حرف')
      .optional()
      .nullable(),
  })
  .refine((data) => data.sellingPrice > data.costPrice, {
    message: 'سعر البيع يجب أن يكون أكبر من سعر التكلفة',
    path: ['sellingPrice'],
  })
  .refine(
    (data) => !data.wholesalePrice || data.wholesalePrice < data.sellingPrice,
    {
      message: 'سعر الجملة يجب أن يكون أقل من سعر البيع',
      path: ['wholesalePrice'],
    }
  );

/**
 * Update Product Schema
 */
export const updateProductSchema = z
  .object({
    code: z
      .string()
      .min(2, 'رمز المنتج يجب أن يكون على الأقل حرفين')
      .max(50, 'رمز المنتج يجب أن لا يتجاوز 50 حرف')
      .optional(),
    name: z
      .string()
      .min(2, 'اسم المنتج يجب أن يكون على الأقل حرفين')
      .max(100, 'اسم المنتج يجب أن لا يتجاوز 100 حرف')
      .optional(),
    description: z
      .string()
      .max(500, 'الوصف يجب أن لا يتجاوز 500 حرف')
      .optional(),
    categoryId: z
      .string()
      .uuid('معرف الفئة غير صحيح')
      .optional(),
    preferredSupplierId: z
      .string()
      .uuid('معرف المورد غير صحيح')
      .optional()
      .nullable(),
    costPrice: z
      .number()
      .positive('سعر التكلفة يجب أن يكون أكبر من صفر')
      .optional(),
    sellingPrice: z
      .number()
      .positive('سعر البيع يجب أن يكون أكبر من صفر')
      .optional(),
    wholesalePrice: z
      .number()
      .positive('سعر الجملة يجب أن يكون أكبر من صفر')
      .optional()
      .nullable(),
    minStock: z
      .number()
      .int()
      .nonnegative('الحد الأدنى يجب أن يكون موجب أو صفر')
      .optional(),
    maxStock: z
      .number()
      .int()
      .positive('الحد الأقصى يجب أن يكون أكبر من صفر')
      .optional()
      .nullable(),
    unit: z
      .string()
      .max(20, 'وحدة القياس يجب أن لا تتجاوز 20 حرف')
      .optional(),
    barcode: z
      .string()
      .max(100, 'الباركود يجب أن لا يتجاوز 100 حرف')
      .optional()
      .nullable(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) => {
      if (data.costPrice && data.sellingPrice) {
        return data.sellingPrice > data.costPrice;
      }
      return true;
    },
    {
      message: 'سعر البيع يجب أن يكون أكبر من سعر التكلفة',
      path: ['sellingPrice'],
    }
  );

/**
 * Product Query Schema
 */
export const productQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  search: z.string().max(100).optional(),
  categoryId: z.string().uuid().optional(),
  isActive: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
  inStock: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
  lowStock: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
  sortBy: z
    .enum(['name', 'costPrice', 'sellingPrice', 'currentStock', 'createdAt'])
    .default('name'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

/**
 * Update Price Schema
 */
export const updatePriceSchema = z
  .object({
    costPrice: z
      .number()
      .positive('سعر التكلفة يجب أن يكون أكبر من صفر')
      .optional(),
    sellingPrice: z
      .number()
      .positive('سعر البيع يجب أن يكون أكبر من صفر')
      .optional(),
    wholesalePrice: z
      .number()
      .positive('سعر الجملة يجب أن يكون أكبر من صفر')
      .optional(),
    reason: z
      .string()
      .max(500, 'السبب يجب أن لا يتجاوز 500 حرف')
      .optional(),
  })
  .refine(
    (data) => data.costPrice || data.sellingPrice || data.wholesalePrice,
    { message: 'يجب تحديث سعر واحد على الأقل' }
  );

/**
 * Update Reorder Level Schema
 */
export const updateReorderLevelSchema = z
  .object({
    minStock: z
      .number()
      .int()
      .nonnegative('الحد الأدنى يجب أن يكون موجب أو صفر'),
    maxStock: z
      .number()
      .int()
      .positive('الحد الأقصى يجب أن يكون أكبر من صفر')
      .optional(),
  })
  .refine(
    (data) => !data.maxStock || data.maxStock > data.minStock,
    {
      message: 'الحد الأقصى يجب أن يكون أكبر من الحد الأدنى',
      path: ['maxStock'],
    }
  );

// Export inferred types
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductQueryInput = z.infer<typeof productQuerySchema>;
export type UpdatePriceInput = z.infer<typeof updatePriceSchema>;
export type UpdateReorderLevelInput = z.infer<typeof updateReorderLevelSchema>;
