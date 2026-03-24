"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuthenticated = exports.requireAdminOrDelivery = exports.requireAdminOrWorker = exports.requireAdmin = exports.requireRole = void 0;
const config_1 = require("../../config");
const exceptions_1 = require("../exceptions");
/**
 * Role Middleware Factory
 * Creates middleware that checks if user has required role
 * Strategy Pattern: Different checking strategies based on roles
 */
const requireRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            throw new exceptions_1.UnauthorizedException('يجب تسجيل الدخول');
        }
        if (!allowedRoles.includes(req.user.role)) {
            throw new exceptions_1.ForbiddenException('ليس لديك صلاحية للوصول لهذا المورد');
        }
        next();
    };
};
exports.requireRole = requireRole;
/**
 * Require Admin Role
 */
exports.requireAdmin = (0, exports.requireRole)(config_1.USER_ROLES.ADMIN);
/**
 * Require Admin or Worker Role
 */
exports.requireAdminOrWorker = (0, exports.requireRole)(config_1.USER_ROLES.ADMIN, config_1.USER_ROLES.WORKER);
/**
 * Require Admin or Delivery Supervisor Role
 */
exports.requireAdminOrDelivery = (0, exports.requireRole)(config_1.USER_ROLES.ADMIN, config_1.USER_ROLES.DELIVERY_SUPERVISOR);
/**
 * Require any authenticated user
 */
const requireAuthenticated = (req, res, next) => {
    if (!req.user) {
        throw new exceptions_1.UnauthorizedException('يجب تسجيل الدخول');
    }
    next();
};
exports.requireAuthenticated = requireAuthenticated;
//# sourceMappingURL=roleMiddleware.js.map