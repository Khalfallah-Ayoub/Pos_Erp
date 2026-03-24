"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userQuerySchema = exports.updatePermissionsSchema = exports.updateUserSchema = exports.createUserSchema = exports.permissionSchema = void 0;
const zod_1 = require("zod");
const constants_1 = require("../../../config/constants");
/**
 * Permission Schema
 */
exports.permissionSchema = zod_1.z.object({
    feature: zod_1.z.enum([
        constants_1.FEATURE_TYPES.INSTANT_SALE,
        constants_1.FEATURE_TYPES.INVENTORY,
        constants_1.FEATURE_TYPES.CUSTOMERS,
        constants_1.FEATURE_TYPES.REPORTS,
        constants_1.FEATURE_TYPES.EMPLOYEES,
        constants_1.FEATURE_TYPES.TASKS,
        constants_1.FEATURE_TYPES.SETTINGS,
        constants_1.FEATURE_TYPES.DELIVERY,
        constants_1.FEATURE_TYPES.PRODUCTS,
        constants_1.FEATURE_TYPES.DEBTS,
    ]),
    canView: zod_1.z.boolean().default(false),
    canCreate: zod_1.z.boolean().default(false),
    canEdit: zod_1.z.boolean().default(false),
    canDelete: zod_1.z.boolean().default(false),
});
/**
 * Create User DTO with Zod Validation
 */
exports.createUserSchema = zod_1.z.object({
    username: zod_1.z
        .string()
        .min(3, 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل')
        .max(50, 'اسم المستخدم يجب أن يكون أقل من 50 حرف')
        .regex(/^[a-zA-Z0-9_]+$/, 'اسم المستخدم يجب أن يحتوي فقط على أحرف وأرقام و _'),
    password: zod_1.z
        .string()
        .min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل')
        .regex(/[A-Z]/, 'يجب أن تحتوي على حرف كبير واحد على الأقل')
        .regex(/[a-z]/, 'يجب أن تحتوي على حرف صغير واحد على الأقل')
        .regex(/[0-9]/, 'يجب أن تحتوي على رقم واحد على الأقل'),
    email: zod_1.z.string().email('البريد الإلكتروني غير صالح').optional().nullable(),
    phone: zod_1.z
        .string()
        .regex(/^[0-9+\-\s()]+$/, 'رقم الهاتف غير صالح')
        .optional()
        .nullable(),
    fullName: zod_1.z
        .string()
        .min(2, 'الاسم الكامل يجب أن يكون حرفين على الأقل')
        .max(100, 'الاسم الكامل يجب أن يكون أقل من 100 حرف'),
    role: zod_1.z.enum([constants_1.USER_ROLES.ADMIN, constants_1.USER_ROLES.WORKER, constants_1.USER_ROLES.DELIVERY_SUPERVISOR]),
    monthlySalary: zod_1.z.number().positive('الراتب يجب أن يكون موجباً').optional().nullable(),
    salaryPayDay: zod_1.z
        .number()
        .int()
        .min(1, 'يوم صرف الراتب يجب أن يكون بين 1 و 31')
        .max(31, 'يوم صرف الراتب يجب أن يكون بين 1 و 31')
        .optional()
        .nullable(),
    hireDate: zod_1.z.coerce.date().optional().nullable(),
    permissions: zod_1.z.array(exports.permissionSchema).optional(),
});
/**
 * Update User DTO
 */
exports.updateUserSchema = zod_1.z.object({
    username: zod_1.z
        .string()
        .min(3, 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل')
        .max(50, 'اسم المستخدم يجب أن يكون أقل من 50 حرف')
        .regex(/^[a-zA-Z0-9_]+$/, 'اسم المستخدم يجب أن يحتوي فقط على أحرف وأرقام و _')
        .optional(),
    email: zod_1.z.string().email('البريد الإلكتروني غير صالح').optional().nullable(),
    phone: zod_1.z
        .string()
        .regex(/^[0-9+\-\s()]+$/, 'رقم الهاتف غير صالح')
        .optional()
        .nullable(),
    fullName: zod_1.z
        .string()
        .min(2, 'الاسم الكامل يجب أن يكون حرفين على الأقل')
        .max(100, 'الاsم الكامل يجب أن يكون أقل من 100 حرف')
        .optional(),
    role: zod_1.z.enum([constants_1.USER_ROLES.ADMIN, constants_1.USER_ROLES.WORKER, constants_1.USER_ROLES.DELIVERY_SUPERVISOR]).optional(),
    status: zod_1.z.enum([constants_1.USER_STATUS.ACTIVE, constants_1.USER_STATUS.INACTIVE, constants_1.USER_STATUS.SUSPENDED]).optional(),
    monthlySalary: zod_1.z.number().positive('الراتب يجب أن يكون موجباً').optional().nullable(),
    salaryPayDay: zod_1.z
        .number()
        .int()
        .min(1, 'يوم صرف الراتب يجب أن يكون بين 1 و 31')
        .max(31, 'يوم صرف الراتب يجب أن يكون بين 1 و 31')
        .optional()
        .nullable(),
    hireDate: zod_1.z.coerce.date().optional().nullable(),
});
/**
 * Update Permissions DTO
 */
exports.updatePermissionsSchema = zod_1.z.object({
    permissions: zod_1.z.array(exports.permissionSchema).min(1, 'يجب تحديد صلاحية واحدة على الأقل'),
});
/**
 * User Query DTO
 */
exports.userQuerySchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().optional().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).optional().default(10),
    role: zod_1.z.enum([constants_1.USER_ROLES.ADMIN, constants_1.USER_ROLES.WORKER, constants_1.USER_ROLES.DELIVERY_SUPERVISOR]).optional(),
    status: zod_1.z.enum([constants_1.USER_STATUS.ACTIVE, constants_1.USER_STATUS.INACTIVE, constants_1.USER_STATUS.SUSPENDED]).optional(),
    search: zod_1.z.string().optional(),
});
//# sourceMappingURL=user.dto.js.map