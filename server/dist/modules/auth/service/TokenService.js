"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../../../config");
const exceptions_1 = require("../../../shared/exceptions");
/**
 * Token Service
 * Single Responsibility: Handles JWT token operations
 */
class TokenService {
    accessSecret;
    refreshSecret;
    accessExpiresIn;
    refreshExpiresIn;
    constructor() {
        this.accessSecret = config_1.env.jwt.accessSecret;
        this.refreshSecret = config_1.env.jwt.refreshSecret;
        this.accessExpiresIn = config_1.env.jwt.accessExpiresIn;
        this.refreshExpiresIn = config_1.env.jwt.refreshExpiresIn;
    }
    generateAccessToken(payload) {
        return jsonwebtoken_1.default.sign(payload, this.accessSecret, {
            expiresIn: this.accessExpiresIn,
        });
    }
    generateRefreshToken(payload) {
        return jsonwebtoken_1.default.sign(payload, this.refreshSecret, {
            expiresIn: this.refreshExpiresIn,
        });
    }
    generateTokenPair(payload) {
        return {
            accessToken: this.generateAccessToken(payload),
            refreshToken: this.generateRefreshToken(payload),
        };
    }
    verifyAccessToken(token) {
        try {
            const decoded = jsonwebtoken_1.default.verify(token, this.accessSecret);
            return {
                userId: decoded.userId,
                username: decoded.username,
                role: decoded.role,
            };
        }
        catch (error) {
            if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
                throw new exceptions_1.UnauthorizedException('انتهت صلاحية الجلسة');
            }
            if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
                throw new exceptions_1.UnauthorizedException('رمز غير صالح');
            }
            throw new exceptions_1.UnauthorizedException('فشل التحقق من الرمز');
        }
    }
    verifyRefreshToken(token) {
        try {
            const decoded = jsonwebtoken_1.default.verify(token, this.refreshSecret);
            return {
                userId: decoded.userId,
                username: decoded.username,
                role: decoded.role,
            };
        }
        catch (error) {
            if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
                throw new exceptions_1.UnauthorizedException('انتهت صلاحية رمز التحديث');
            }
            if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
                throw new exceptions_1.UnauthorizedException('رمز تحديث غير صالح');
            }
            throw new exceptions_1.UnauthorizedException('فشل التحقق من رمز التحديث');
        }
    }
}
exports.TokenService = TokenService;
//# sourceMappingURL=TokenService.js.map