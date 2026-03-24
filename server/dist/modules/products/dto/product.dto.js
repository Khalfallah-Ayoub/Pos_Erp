"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateReorderLevelSchema = exports.updatePriceSchema = exports.productQuerySchema = exports.updateProductSchema = exports.createProductSchema = void 0;
const zod_1 = require("zod");
/**
 * Create Product Schema
 */
exports.createProductSchema = zod_1.z
    .object({
    code: zod_1.z
        .string({ required_error: 'رمز المنتج مطلوب' })
        .min(2, 'رمز المنتج يجب أن يكون على الأقل حرفين')
        .max(50, 'رمز المنتج يجب أن لا يتجاوز 50 حرف'),
    name: zod_1.z
        .string({ required_error: 'اسم المنتج مطلوب' })
        .min(2, 'اسم المنتج يجب أن يكون على الأقل حرفين')
        .max(100, 'اسم المنتج يجب أن لا يتجاوز 100 حرف'),
    description: zod_1.z
        .string()
        .max(500, 'الوصف يجب أن لا يتجاوز 500 حرف')
        .optional(),
    categoryId: zod_1.z
        .string({ required_error: 'فئة المنتج مطلوبة' })
        .uuid('معرف الفئة غير صحيح'),
    preferredSupplierId: zod_1.z
        .string()
        .uuid('معرف المورد غير صحيح')
        .optional()
        .nullable(),
    costPrice: zod_1.z
        .number({ required_error: 'سعر التكلفة مطلوب' })
        .positive('سعر التكلفة يجب أن يكون أكبر من صفر'),
    sellingPrice: zod_1.z
        .number({ required_error: 'سعر البيع مطلوب' })
        .positive('سعر البيع يجب أن يكون أكبر من صفر'),
    wholesalePrice: zod_1.z
        .number()
        .positive('سعر الجملة يجب أن يكون أكبر من صفر')
        .optional()
        .nullable(),
    currentStock: zod_1.z
        .number()
        .int()
        .nonnegative('المخزون الحالي يجب أن يكون موجب أو صفر')
        .default(0),
    minStock: zod_1.z
        .number()
        .int()
        .nonnegative('الحد الأدنى يجب أن يكون موجب أو صفر')
        .default(0),
    maxStock: zod_1.z
        .number()
        .int()
        .positive('الحد الأقصى يجب أن يكون أكبر من صفر')
        .optional()
        .nullable(),
    unit: zod_1.z
        .string()
        .max(20, 'وحدة القياس يجب أن لا تتجاوز 20 حرف')
        .default('قطعة'),
    barcode: zod_1.z
        .string()
        .max(100, 'الباركود يجب أن لا يتجاوز 100 حرف')
        .optional()
        .nullable(),
})
    .refine((data) => data.sellingPrice > data.costPrice, {
    message: 'سعر البيع يجب أن يكون أكبر من سعر التكلفة',
    path: ['sellingPrice'],
})
    .refine((data) => !data.wholesalePrice || data.wholesalePrice < data.sellingPrice, {
    message: 'سعر الجملة يجب أن يكون أقل من سعر البيع',
    path: ['wholesalePrice'],
});
/**
 * Update Product Schema
 */
exports.updateProductSchema = zod_1.z
    .object({
    code: zod_1.z
        .string()
        .min(2, 'رمز المنتج يجب أن يكون على الأقل حرفين')
        .max(50, 'رمز المنتج يجب أن لا يتجاوز 50 حرف')
        .optional(),
    name: zod_1.z
        .string()
        .min(2, 'اسم المنتج يجب أن يكون على الأقل حرفين')
        .max(100, 'اسم المنتج يجب أن لا يتجاوز 100 حرف')
        .optional(),
    description: zod_1.z
        .string()
        .max(500, 'الوصف يجب أن لا يتجاوز 500 حرف')
        .optional(),
    categoryId: zod_1.z
        .string()
        .uuid('معرف الفئة غير صحيح')
        .optional(),
    preferredSupplierId: zod_1.z
        .string()
        .uuid('معرف المورد غير صحيح')
        .optional()
        .nullable(),
    costPrice: zod_1.z
        .number()
        .positive('سعر التكلفة يجب أن يكون أكبر من صفر')
        .optional(),
    sellingPrice: zod_1.z
        .number()
        .positive('سعر البيع يجب أن يكون أكبر من صفر')
        .optional(),
    wholesalePrice: zod_1.z
        .number()
        .positive('سعر الجملة يجب أن يكون أكبر من صفر')
        .optional()
        .nullable(),
    minStock: zod_1.z
        .number()
        .int()
        .nonnegative('الحد الأدنى يجب أن يكون موجب أو صفر')
        .optional(),
    maxStock: zod_1.z
        .number()
        .int()
        .positive('الحد الأقصى يجب أن يكون أكبر من صفر')
        .optional()
        .nullable(),
    unit: zod_1.z
        .string()
        .max(20, 'وحدة القياس يجب أن لا تتجاوز 20 حرف')
        .optional(),
    barcode: zod_1.z
        .string()
        .max(100, 'الباركود يجب أن لا يتجاوز 100 حرف')
        .optional()
        .nullable(),
    isActive: zod_1.z.boolean().optional(),
})
    .refine((data) => {
    if (data.costPrice && data.sellingPrice) {
        return data.sellingPrice > data.costPrice;
    }
    return true;
}, {
    message: 'سعر البيع يجب أن يكون أكبر من سعر التكلفة',
    path: ['sellingPrice'],
});
/**
 * Product Query Schema
 */
exports.productQuerySchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(10),
    search: zod_1.z.string().max(100).optional(),
    categoryId: zod_1.z.string().uuid().optional(),
    isActive: zod_1.z
        .enum(['true', 'false'])
        .transform((val) => val === 'true')
        .optional(),
    inStock: zod_1.z
        .enum(['true', 'false'])
        .transform((val) => val === 'true')
        .optional(),
    lowStock: zod_1.z
        .enum(['true', 'false'])
        .transform((val) => val === 'true')
        .optional(),
    sortBy: zod_1.z
        .enum(['name', 'costPrice', 'sellingPrice', 'currentStock', 'createdAt'])
        .default('name'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('asc'),
});
/**
 * Update Price Schema
 */
exports.updatePriceSchema = zod_1.z
    .object({
    costPrice: zod_1.z
        .number()
        .positive('سعر التكلفة يجب أن يكون أكبر من صفر')
        .optional(),
    sellingPrice: zod_1.z
        .number()
        .positive('سعر البيع يجب أن يكون أكبر من صفر')
        .optional(),
    wholesalePrice: zod_1.z
        .number()
        .positive('سعر الجملة يجب أن يكون أكبر من صفر')
        .optional(),
    reason: zod_1.z
        .string()
        .max(500, 'السبب يجب أن لا يتجاوز 500 حرف')
        .optional(),
})
    .refine((data) => data.costPrice || data.sellingPrice || data.wholesalePrice, { message: 'يجب تحديث سعر واحد على الأقل' });
/**
 * Update Reorder Level Schema
 */
exports.updateReorderLevelSchema = zod_1.z
    .object({
    minStock: zod_1.z
        .number()
        .int()
        .nonnegative('الحد الأدنى يجب أن يكون موجب أو صفر'),
    maxStock: zod_1.z
        .number()
        .int()
        .positive('الحد الأقصى يجب أن يكون أكبر من صفر')
        .optional(),
})
    .refine((data) => !data.maxStock || data.maxStock > data.minStock, {
    message: 'الحد الأقصى يجب أن يكون أكبر من الحد الأدنى',
    path: ['maxStock'],
});
//# sourceMappingURL=product.dto.js.map