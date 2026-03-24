import { z } from 'zod';
/**
 * Login DTO with Zod Validation
 */
export declare const loginSchema: z.ZodObject<{
    username: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    username: string;
    password: string;
}, {
    username: string;
    password: string;
}>;
export type LoginDto = z.infer<typeof loginSchema>;
/**
 * Refresh Token DTO
 */
export declare const refreshTokenSchema: z.ZodObject<{
    refreshToken: z.ZodString;
}, "strip", z.ZodTypeAny, {
    refreshToken: string;
}, {
    refreshToken: string;
}>;
export type RefreshTokenDto = z.infer<typeof refreshTokenSchema>;
/**
 * Change Password DTO
 */
export declare const changePasswordSchema: z.ZodEffects<z.ZodObject<{
    oldPassword: z.ZodString;
    newPassword: z.ZodString;
    confirmPassword: z.ZodString;
}, "strip", z.ZodTypeAny, {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
}, {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
}>, {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
}, {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
}>;
export type ChangePasswordDto = z.infer<typeof changePasswordSchema>;
/**
 * Register Device DTO (for FCM)
 */
export declare const registerDeviceSchema: z.ZodObject<{
    fcmToken: z.ZodString;
    deviceId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    fcmToken: string;
    deviceId: string;
}, {
    fcmToken: string;
    deviceId: string;
}>;
export type RegisterDeviceDto = z.infer<typeof registerDeviceSchema>;
//# sourceMappingURL=auth.dto.d.ts.map