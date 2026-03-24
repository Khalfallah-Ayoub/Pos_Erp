import { z } from 'zod';

/**
 * Create Supplier Schema
 * Validates input data for creating a new supplier
 */
export const createSupplierSchema = z.object({
  name: z
    .string({ required_error: 'اسم المورد مطلوب' })
    .min(2, 'اسم المورد يجب أن يكون على الأقل حرفين')
    .max(100, 'اسم المورد يجب أن لا يتجاوز 100 حرف'),
  phone: z
    .string()
    .regex(/^[+]?[\d\s-]{8,20}$/, 'رقم الهاتف غير صالح')
    .nullish(),
  email: z
    .string()
    .email('البريد الإلكتروني غير صالح')
    .max(100, 'البريد الإلكتروني يجب أن لا يتجاوز 100 حرف')
    .nullish(),
  address: z
    .string()
    .max(500, 'العنوان يجب أن لا يتجاوز 500 حرف')
    .nullish(),
  taxNumber: z
    .string()
    .max(50, 'الرقم الضريبي يجب أن لا يتجاوز 50 حرف')
    .nullish(),
  notes: z
    .string()
    .max(1000, 'الملاحظات يجب أن لا تتجاوز 1000 حرف')
    .nullish(),
});

/**
 * Update Supplier Schema
 * All fields are optional for partial updates
 */
export const updateSupplierSchema = z.object({
  name: z
    .string()
    .min(2, 'اسم المورد يجب أن يكون على الأقل حرفين')
    .max(100, 'اسم المورد يجب أن لا يتجاوز 100 حرف')
    .optional(),
  phone: z
    .string()
    .regex(/^[+]?[\d\s-]{8,20}$/, 'رقم الهاتف غير صالح')
    .nullish(),
  email: z
    .string()
    .email('البريد الإلكتروني غير صالح')
    .max(100, 'البريد الإلكتروني يجب أن لا يتجاوز 100 حرف')
    .nullish(),
  address: z
    .string()
    .max(500, 'العنوان يجب أن لا يتجاوز 500 حرف')
    .nullish(),
  taxNumber: z
    .string()
    .max(50, 'الرقم الضريبي يجب أن لا يتجاوز 50 حرف')
    .nullish(),
  notes: z
    .string()
    .max(1000, 'الملاحظات يجب أن لا تتجاوز 1000 حرف')
    .nullish(),
  isActive: z.boolean().optional(),
});

/**
 * Supplier Query Schema
 * Validates pagination and filter parameters
 */
export const supplierQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  search: z.string().max(100).optional(),
  isActive: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
  sortBy: z.enum(['name', 'balance', 'createdAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

/**
 * Balance Operation Schema
 * Validates amount for payment/purchase operations
 */
export const balanceOperationSchema = z.object({
  amount: z
    .number({ required_error: 'المبلغ مطلوب' })
    .positive('المبلغ يجب أن يكون أكبر من صفر')
    .max(9999999999.99, 'المبلغ يتجاوز الحد المسموح'),
});

// Type inference for TypeScript
export type CreateSupplierInput = z.infer<typeof createSupplierSchema>;
export type UpdateSupplierInput = z.infer<typeof updateSupplierSchema>;
export type SupplierQueryInput = z.infer<typeof supplierQuerySchema>;
export type BalanceOperationInput = z.infer<typeof balanceOperationSchema>;
