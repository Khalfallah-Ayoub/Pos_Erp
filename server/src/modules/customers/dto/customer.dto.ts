import { z } from 'zod';

// Validation constants
const PHONE_REGEX = /^\+?[0-9]{9,15}$/;

/**
 * Create customer validation schema
 * Validates: name, phone, email, address, location, credit limit
 */
export const createCustomerSchema = z.object({
  name: z
    .string({ required_error: 'اسم العميل مطلوب' })
    .min(2, 'اسم العميل يجب أن يكون على الأقل 2 أحرف')
    .max(100, 'اسم العميل يجب أن لا يتجاوز 100 حرف'),

  phone: z
    .string()
    .regex(PHONE_REGEX, 'رقم الهاتف غير صحيح')
    .optional()
    .nullable(),

  email: z
    .string()
    .email('البريد الإلكتروني غير صحيح')
    .optional()
    .nullable(),

  address: z
    .string()
    .max(300, 'العنوان يجب أن لا يتجاوز 300 حرف')
    .optional()
    .nullable(),

  latitude: z.number().min(-90).max(90, 'خط عرض غير صحيح').optional(),
  longitude: z.number().min(-180).max(180, 'خط طول غير صحيح').optional(),

  locationNote: z
    .string()
    .max(200, 'ملاحظة الموقع يجب أن لا تتجاوز 200 حرف')
    .optional()
    .nullable(),

  creditLimit: z
    .number({ message: 'حد الائتمان يجب أن يكون رقماً' })
    .positive('حد الائتمان يجب أن يكون أكبر من صفر')
    .optional(),

  notes: z
    .string()
    .max(500, 'الملاحظات يجب أن لا تتجاوز 500 حرف')
    .optional()
    .nullable(),
});

/**
 * Update customer validation schema
 * All fields are optional for partial updates
 */
export const updateCustomerSchema = createCustomerSchema.partial();

/**
 * Update credit limit validation
 */
export const updateCreditLimitSchema = z.object({
  creditLimit: z
    .number({ message: 'حد الائتمان يجب أن يكون رقماً' })
    .positive('حد الائتمان يجب أن يكون أكبر من صفر'),
});

/**
 * Query filters validation
 */
export const customerQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  search: z.string().optional(),
  sortBy: z.enum(['name', 'totalPurchases', 'totalDebt', 'createdAt']).default('name'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
  withDebt: z.coerce.boolean().default(false),
  highValue: z.coerce.boolean().default(false),
  creditExceeded: z.coerce.boolean().default(false),
});

/**
 * Search query validation
 */
export const customerSearchSchema = z.object({
  q: z.string().min(1, 'كلمة البحث مطلوبة').max(100),
  limit: z.coerce.number().int().positive().max(50).default(10),
});

// Export types from schemas
export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type UpdateCreditLimitInput = z.infer<typeof updateCreditLimitSchema>;
export type CustomerQueryInput = z.infer<typeof customerQuerySchema>;
export type CustomerSearchInput = z.infer<typeof customerSearchSchema>;
