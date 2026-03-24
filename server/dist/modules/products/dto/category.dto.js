"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.categoryQuerySchema = exports.updateCategorySchema = exports.createCategorySchema = void 0;
const zod_1 = require("zod");
/**
 * Create Category Schema
 */
exports.createCategorySchema = zod_1.z.object({
    name: zod_1.z
        .string({ required_error: 'اسم الفئة مطلوب' })
        .min(2, 'اسم الفئة يجب أن يكون على الأقل حرفين')
        .max(100, 'اسم الفئة يجب أن لا يتجاوز 100 حرف'),
    description: zod_1.z
        .string()
        .max(500, 'الوصف يجب أن لا يتجاوز 500 حرف')
        .optional(),
    parentId: zod_1.z
        .string()
        .uuid('معرف الفئة الأب غير صحيح')
        .optional()
        .nullable(),
});
/**
 * Update Category Schema
 */
exports.updateCategorySchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(2, 'اسم الفئة يجب أن يكون على الأقل حرفين')
        .max(100, 'اسم الفئة يجب أن لا يتجاوز 100 حرف')
        .optional(),
    description: zod_1.z
        .string()
        .max(500, 'الوصف يجب أن لا يتجاوز 500 حرف')
        .optional(),
    parentId: zod_1.z
        .string()
        .uuid('معرف الفئة الأب غير صحيح')
        .optional()
        .nullable(),
});
/**
 * Category Query Schema
 */
exports.categoryQuerySchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(10),
    search: zod_1.z.string().max(100).optional(),
    sortBy: zod_1.z.enum(['name', 'createdAt']).default('name'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('asc'),
});
//# sourceMappingURL=category.dto.js.map