"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const auth_dto_1 = require("../dto/auth.dto");
const response_dto_1 = require("../dto/response.dto");
const dto_1 = require("../../../shared/dto");
const exceptions_1 = require("../../../shared/exceptions");
const config_1 = require("../../../config");
/**
 * Auth Controller
 * Single Responsibility: Handles HTTP requests for authentication
 */
class AuthController {
    authService;
    userService;
    constructor(authService, userService) {
        this.authService = authService;
        this.userService = userService;
    }
    /**
     * POST /api/auth/login
     */
    login = async (req, res, next) => {
        try {
            // Validate input
            const validation = auth_dto_1.loginSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const { username, password } = validation.data;
            const result = await this.authService.login(username, password);
            const response = new response_dto_1.LoginResponseDto(result.user, result.tokens);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'تم تسجيل الدخول بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * POST /api/auth/logout
     */
    logout = async (req, res, next) => {
        try {
            const userId = req.user?.userId;
            if (userId) {
                await this.authService.logout(userId);
            }
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(null, 'تم تسجيل الخروج بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * POST /api/auth/refresh
     */
    refreshTokens = async (req, res, next) => {
        try {
            // Validate input
            const validation = auth_dto_1.refreshTokenSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const { refreshToken } = validation.data;
            const tokens = await this.authService.refreshTokens(refreshToken);
            const response = new response_dto_1.TokenResponseDto(tokens);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'تم تجديد الرموز بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/auth/me
     */
    getCurrentUser = async (req, res, next) => {
        try {
            const userId = req.user.userId;
            const user = await this.userService.getUserWithPermissions(userId);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(user));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * POST /api/auth/change-password
     */
    changePassword = async (req, res, next) => {
        try {
            // Validate input
            const validation = auth_dto_1.changePasswordSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const userId = req.user.userId;
            const { oldPassword, newPassword } = validation.data;
            await this.authService.changePassword(userId, oldPassword, newPassword);
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(null, 'تم تغيير كلمة المرور بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * POST /api/auth/register-device
     */
    registerDevice = async (req, res, next) => {
        try {
            // Validate input
            const validation = auth_dto_1.registerDeviceSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            // TODO: Implement device registration for FCM
            // This would update the user's fcmToken and deviceId
            res.status(config_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(null, 'تم تسجيل الجهاز بنجاح'));
        }
        catch (error) {
            next(error);
        }
    };
}
exports.AuthController = AuthController;
//# sourceMappingURL=AuthController.js.map