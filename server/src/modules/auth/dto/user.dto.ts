import { z } from 'zod';
import { USER_ROLES, USER_STATUS, FEATURE_TYPES } from '../../../config/constants';

/**
 * Permission Schema
 */
export const permissionSchema = z.object({
  feature: z.enum([
    FEATURE_TYPES.INSTANT_SALE,
    FEATURE_TYPES.INVENTORY,
    FEATURE_TYPES.CUSTOMERS,
    FEATURE_TYPES.REPORTS,
    FEATURE_TYPES.EMPLOYEES,
    FEATURE_TYPES.TASKS,
    FEATURE_TYPES.SETTINGS,
    FEATURE_TYPES.DELIVERY,
    FEATURE_TYPES.PRODUCTS,
    FEATURE_TYPES.DEBTS,
  ]),
  canView: z.boolean().default(false),
  canCreate: z.boolean().default(false),
  canEdit: z.boolean().default(false),
  canDelete: z.boolean().default(false),
});

export type PermissionDto = z.infer<typeof permissionSchema>;

/**
 * Create User DTO with Zod Validation
 */
export const createUserSchema = z.object({
  username: z
    .string()
    .min(3, 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل')
    .max(50, 'اسم المستخدم يجب أن يكون أقل من 50 حرف')
    .regex(/^[a-zA-Z0-9_]+$/, 'اسم المستخدم يجب أن يحتوي فقط على أحرف وأرقام و _'),

  password: z
    .string()
    .min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل')
    .regex(/[A-Z]/, 'يجب أن تحتوي على حرف كبير واحد على الأقل')
    .regex(/[a-z]/, 'يجب أن تحتوي على حرف صغير واحد على الأقل')
    .regex(/[0-9]/, 'يجب أن تحتوي على رقم واحد على الأقل'),

  email: z.string().email('البريد الإلكتروني غير صالح').optional().nullable(),

  phone: z
    .string()
    .regex(/^[0-9+\-\s()]+$/, 'رقم الهاتف غير صالح')
    .optional()
    .nullable(),

  fullName: z
    .string()
    .min(2, 'الاسم الكامل يجب أن يكون حرفين على الأقل')
    .max(100, 'الاسم الكامل يجب أن يكون أقل من 100 حرف'),

  role: z.enum([USER_ROLES.ADMIN, USER_ROLES.WORKER, USER_ROLES.DELIVERY_SUPERVISOR]),

  monthlySalary: z.number().positive('الراتب يجب أن يكون موجباً').optional().nullable(),

  salaryPayDay: z
    .number()
    .int()
    .min(1, 'يوم صرف الراتب يجب أن يكون بين 1 و 31')
    .max(31, 'يوم صرف الراتب يجب أن يكون بين 1 و 31')
    .optional()
    .nullable(),

  hireDate: z.coerce.date().optional().nullable(),

  permissions: z.array(permissionSchema).optional(),
});

export type CreateUserDto = z.infer<typeof createUserSchema>;

/**
 * Update User DTO
 */
export const updateUserSchema = z.object({
  username: z
    .string()
    .min(3, 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل')
    .max(50, 'اسم المستخدم يجب أن يكون أقل من 50 حرف')
    .regex(/^[a-zA-Z0-9_]+$/, 'اسم المستخدم يجب أن يحتوي فقط على أحرف وأرقام و _')
    .optional(),

  email: z.string().email('البريد الإلكتروني غير صالح').optional().nullable(),

  phone: z
    .string()
    .regex(/^[0-9+\-\s()]+$/, 'رقم الهاتف غير صالح')
    .optional()
    .nullable(),

  fullName: z
    .string()
    .min(2, 'الاسم الكامل يجب أن يكون حرفين على الأقل')
    .max(100, 'الاsم الكامل يجب أن يكون أقل من 100 حرف')
    .optional(),

  role: z.enum([USER_ROLES.ADMIN, USER_ROLES.WORKER, USER_ROLES.DELIVERY_SUPERVISOR]).optional(),

  status: z.enum([USER_STATUS.ACTIVE, USER_STATUS.INACTIVE, USER_STATUS.SUSPENDED]).optional(),

  monthlySalary: z.number().positive('الراتب يجب أن يكون موجباً').optional().nullable(),

  salaryPayDay: z
    .number()
    .int()
    .min(1, 'يوم صرف الراتب يجب أن يكون بين 1 و 31')
    .max(31, 'يوم صرف الراتب يجب أن يكون بين 1 و 31')
    .optional()
    .nullable(),

  hireDate: z.coerce.date().optional().nullable(),
});

export type UpdateUserDto = z.infer<typeof updateUserSchema>;

/**
 * Update Permissions DTO
 */
export const updatePermissionsSchema = z.object({
  permissions: z.array(permissionSchema).min(1, 'يجب تحديد صلاحية واحدة على الأقل'),
});

export type UpdatePermissionsDto = z.infer<typeof updatePermissionsSchema>;

/**
 * User Query DTO
 */
export const userQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
  role: z.enum([USER_ROLES.ADMIN, USER_ROLES.WORKER, USER_ROLES.DELIVERY_SUPERVISOR]).optional(),
  status: z.enum([USER_STATUS.ACTIVE, USER_STATUS.INACTIVE, USER_STATUS.SUSPENDED]).optional(),
  search: z.string().optional(),
});

export type UserQueryDto = z.infer<typeof userQuerySchema>;
