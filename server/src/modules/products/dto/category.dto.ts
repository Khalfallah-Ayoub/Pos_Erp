import { z } from 'zod';

/**
 * Create Category Schema
 */
export const createCategorySchema = z.object({
  name: z
    .string({ required_error: 'اسم الفئة مطلوب' })
    .min(2, 'اسم الفئة يجب أن يكون على الأقل حرفين')
    .max(100, 'اسم الفئة يجب أن لا يتجاوز 100 حرف'),
  description: z
    .string()
    .max(500, 'الوصف يجب أن لا يتجاوز 500 حرف')
    .optional(),
  parentId: z
    .string()
    .uuid('معرف الفئة الأب غير صحيح')
    .optional()
    .nullable(),
});

/**
 * Update Category Schema
 */
export const updateCategorySchema = z.object({
  name: z
    .string()
    .min(2, 'اسم الفئة يجب أن يكون على الأقل حرفين')
    .max(100, 'اسم الفئة يجب أن لا يتجاوز 100 حرف')
    .optional(),
  description: z
    .string()
    .max(500, 'الوصف يجب أن لا يتجاوز 500 حرف')
    .optional(),
  parentId: z
    .string()
    .uuid('معرف الفئة الأب غير صحيح')
    .optional()
    .nullable(),
});

/**
 * Category Query Schema
 */
export const categoryQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  search: z.string().max(100).optional(),
  sortBy: z.enum(['name', 'createdAt']).default('name'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

// Export inferred types
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CategoryQueryInput = z.infer<typeof categoryQuerySchema>;
