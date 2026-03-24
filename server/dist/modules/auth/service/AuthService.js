"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const exceptions_1 = require("../../../shared/exceptions");
const config_1 = require("../../../config");
/**
 * Auth Service
 * Single Responsibility: Handles authentication operations
 * Dependency Inversion: Depends on abstractions (interfaces)
 */
class AuthService {
    userRepository;
    tokenService;
    passwordService;
    constructor(userRepository, tokenService, passwordService) {
        this.userRepository = userRepository;
        this.tokenService = tokenService;
        this.passwordService = passwordService;
    }
    async login(username, password) {
        // Find user by username
        const user = await this.userRepository.findByUsername(username);
        if (!user) {
            config_1.logger.warn(`Login attempt failed: user not found - ${username}`);
            throw new exceptions_1.UnauthorizedException('اسم المستخدم أو كلمة المرور غير صحيحة');
        }
        // Check if user is active
        if (user.status !== config_1.USER_STATUS.ACTIVE) {
            config_1.logger.warn(`Login attempt failed: user inactive - ${username}`);
            throw new exceptions_1.UnauthorizedException('الحساب غير نشط. يرجى التواصل مع المدير');
        }
        // Verify password
        const isPasswordValid = await this.passwordService.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            config_1.logger.warn(`Login attempt failed: invalid password - ${username}`);
            throw new exceptions_1.UnauthorizedException('اسم المستخدم أو كلمة المرور غير صحيحة');
        }
        // Generate tokens
        const payload = {
            userId: user.id,
            username: user.username,
            role: user.role,
        };
        const tokens = this.tokenService.generateTokenPair(payload);
        // Remove password from user object
        const safeUser = this.toSafeUser(user);
        config_1.logger.info(`User logged in successfully: ${username}`);
        return {
            user: safeUser,
            tokens,
        };
    }
    async logout(userId) {
        // In a more complete implementation, you might want to:
        // - Invalidate refresh tokens in a blacklist
        // - Clear FCM tokens
        // - Log the logout event
        config_1.logger.info(`User logged out: ${userId}`);
    }
    async refreshTokens(refreshToken) {
        // Verify refresh token
        const payload = this.tokenService.verifyRefreshToken(refreshToken);
        // Check if user still exists and is active
        const user = await this.userRepository.findById(payload.userId);
        if (!user || user.status !== config_1.USER_STATUS.ACTIVE) {
            throw new exceptions_1.UnauthorizedException('المستخدم غير موجود أو غير نشط');
        }
        // Generate new token pair
        const newPayload = {
            userId: user.id,
            username: user.username,
            role: user.role,
        };
        return this.tokenService.generateTokenPair(newPayload);
    }
    async validateAccessToken(token) {
        const payload = this.tokenService.verifyAccessToken(token);
        // Optionally verify user still exists and is active
        const user = await this.userRepository.findById(payload.userId);
        if (!user || user.status !== config_1.USER_STATUS.ACTIVE) {
            throw new exceptions_1.UnauthorizedException('المستخدم غير موجود أو غير نشط');
        }
        return payload;
    }
    async changePassword(userId, oldPassword, newPassword) {
        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new exceptions_1.UnauthorizedException('المستخدم غير موجود');
        }
        // Verify old password
        const isOldPasswordValid = await this.passwordService.compare(oldPassword, user.passwordHash);
        if (!isOldPasswordValid) {
            throw new exceptions_1.UnauthorizedException('كلمة المرور الحالية غير صحيحة');
        }
        // Validate new password
        const validation = this.passwordService.validate(newPassword);
        if (!validation.isValid) {
            throw new exceptions_1.UnauthorizedException(validation.errors.join(', '));
        }
        // Hash new password
        const newPasswordHash = await this.passwordService.hash(newPassword);
        // Update password
        await this.userRepository.update(userId, { passwordHash: newPasswordHash });
        config_1.logger.info(`Password changed for user: ${userId}`);
    }
    toSafeUser(user) {
        const { passwordHash, ...safeUser } = user;
        return safeUser;
    }
}
exports.AuthService = AuthService;
//# sourceMappingURL=AuthService.js.map