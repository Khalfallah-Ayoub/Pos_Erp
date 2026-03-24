"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.optionalAuthMiddleware = exports.authMiddleware = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../../config");
const exceptions_1 = require("../exceptions");
/**
 * Auth Middleware
 * Validates JWT token and attaches user to request
 */
const authMiddleware = (req, res, next) => {
    try {
        // Get token from header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new exceptions_1.UnauthorizedException('رمز التحقق مطلوب');
        }
        const token = authHeader.split(' ')[1];
        if (!token) {
            throw new exceptions_1.UnauthorizedException('رمز التحقق مطلوب');
        }
        // Verify token
        const decoded = jsonwebtoken_1.default.verify(token, config_1.env.jwt.accessSecret);
        // Attach user to request
        req.user = {
            userId: decoded.userId,
            username: decoded.username,
            role: decoded.role,
        };
        next();
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
            next(new exceptions_1.UnauthorizedException('انتهت صلاحية الجلسة'));
            return;
        }
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            next(new exceptions_1.UnauthorizedException('رمز غير صالح'));
            return;
        }
        next(error);
    }
};
exports.authMiddleware = authMiddleware;
/**
 * Optional Auth Middleware
 * Attaches user if token exists, but doesn't require it
 */
const optionalAuthMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return next();
        }
        const token = authHeader.split(' ')[1];
        if (!token) {
            return next();
        }
        const decoded = jsonwebtoken_1.default.verify(token, config_1.env.jwt.accessSecret);
        req.user = {
            userId: decoded.userId,
            username: decoded.username,
            role: decoded.role,
        };
        next();
    }
    catch {
        // Ignore errors for optional auth
        next();
    }
};
exports.optionalAuthMiddleware = optionalAuthMiddleware;
//# sourceMappingURL=authMiddleware.js.map