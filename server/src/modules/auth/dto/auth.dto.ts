import { z } from 'zod';

/**
 * Login DTO with Zod Validation
 */
export const loginSchema = z.object({
  username: z
    .string()
    .min(3, 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل')
    .max(50, 'اسم المستخدم يجب أن يكون أقل من 50 حرف'),
  password: z.string().min(1, 'كلمة المرور مطلوبة'),
});

export type LoginDto = z.infer<typeof loginSchema>;

/**
 * Refresh Token DTO
 */
export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'رمز التحديث مطلوب'),
});

export type RefreshTokenDto = z.infer<typeof refreshTokenSchema>;

/**
 * Change Password DTO
 */
export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, 'كلمة المرور القديمة مطلوبة'),
    newPassword: z
      .string()
      .min(8, 'كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل')
      .regex(/[A-Z]/, 'يجب أن تحتوي على حرف كبير واحد على الأقل')
      .regex(/[a-z]/, 'يجب أن تحتوي على حرف صغير واحد على الأقل')
      .regex(/[0-9]/, 'يجب أن تحتوي على رقم واحد على الأقل'),
    confirmPassword: z.string().min(1, 'تأكيد كلمة المرور مطلوب'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'كلمات المرور غير متطابقة',
    path: ['confirmPassword'],
  });

export type ChangePasswordDto = z.infer<typeof changePasswordSchema>;

/**
 * Register Device DTO (for FCM)
 */
export const registerDeviceSchema = z.object({
  fcmToken: z.string().min(1, 'رمز FCM مطلوب'),
  deviceId: z.string().min(1, 'معرف الجهاز مطلوب'),
});

export type RegisterDeviceDto = z.infer<typeof registerDeviceSchema>;
