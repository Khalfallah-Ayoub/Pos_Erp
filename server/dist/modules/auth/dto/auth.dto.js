"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerDeviceSchema = exports.changePasswordSchema = exports.refreshTokenSchema = exports.loginSchema = void 0;
const zod_1 = require("zod");
/**
 * Login DTO with Zod Validation
 */
exports.loginSchema = zod_1.z.object({
    username: zod_1.z
        .string()
        .min(3, 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل')
        .max(50, 'اسم المستخدم يجب أن يكون أقل من 50 حرف'),
    password: zod_1.z.string().min(1, 'كلمة المرور مطلوبة'),
});
/**
 * Refresh Token DTO
 */
exports.refreshTokenSchema = zod_1.z.object({
    refreshToken: zod_1.z.string().min(1, 'رمز التحديث مطلوب'),
});
/**
 * Change Password DTO
 */
exports.changePasswordSchema = zod_1.z
    .object({
    oldPassword: zod_1.z.string().min(1, 'كلمة المرور القديمة مطلوبة'),
    newPassword: zod_1.z
        .string()
        .min(8, 'كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل')
        .regex(/[A-Z]/, 'يجب أن تحتوي على حرف كبير واحد على الأقل')
        .regex(/[a-z]/, 'يجب أن تحتوي على حرف صغير واحد على الأقل')
        .regex(/[0-9]/, 'يجب أن تحتوي على رقم واحد على الأقل'),
    confirmPassword: zod_1.z.string().min(1, 'تأكيد كلمة المرور مطلوب'),
})
    .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'كلمات المرور غير متطابقة',
    path: ['confirmPassword'],
});
/**
 * Register Device DTO (for FCM)
 */
exports.registerDeviceSchema = zod_1.z.object({
    fcmToken: zod_1.z.string().min(1, 'رمز FCM مطلوب'),
    deviceId: zod_1.z.string().min(1, 'معرف الجهاز مطلوب'),
});
//# sourceMappingURL=auth.dto.js.map