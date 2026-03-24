"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.canDelete = exports.canEdit = exports.canCreate = exports.canView = exports.requirePermission = void 0;
const config_1 = require("../../config");
const exceptions_1 = require("../exceptions");
const database_1 = require("../../config/database");
/**
 * Permission Middleware Factory
 * Creates middleware that checks if user has required permission for a feature
 */
const requirePermission = (feature, action) => {
    return async (req, res, next) => {
        try {
            if (!req.user) {
                throw new exceptions_1.UnauthorizedException('يجب تسجيل الدخول');
            }
            // Admin has all permissions
            if (req.user.role === config_1.USER_ROLES.ADMIN) {
                return next();
            }
            // Check user's permission for this feature
            const permission = await database_1.prisma.userPermission.findUnique({
                where: {
                    userId_feature: {
                        userId: req.user.userId,
                        feature,
                    },
                },
            });
            if (!permission) {
                throw new exceptions_1.ForbiddenException(`ليس لديك صلاحية الوصول لـ ${feature}`);
            }
            // Check the specific action
            const hasPermission = permission[action];
            if (!hasPermission) {
                throw new exceptions_1.ForbiddenException(`ليس لديك صلاحية ${getActionName(action)} في ${feature}`);
            }
            next();
        }
        catch (error) {
            next(error);
        }
    };
};
exports.requirePermission = requirePermission;
/**
 * Get Arabic name for permission action
 */
function getActionName(action) {
    const names = {
        canView: 'العرض',
        canCreate: 'الإنشاء',
        canEdit: 'التعديل',
        canDelete: 'الحذف',
    };
    return names[action] || action;
}
/**
 * Shorthand permission middlewares
 */
const canView = (feature) => (0, exports.requirePermission)(feature, 'canView');
exports.canView = canView;
const canCreate = (feature) => (0, exports.requirePermission)(feature, 'canCreate');
exports.canCreate = canCreate;
const canEdit = (feature) => (0, exports.requirePermission)(feature, 'canEdit');
exports.canEdit = canEdit;
const canDelete = (feature) => (0, exports.requirePermission)(feature, 'canDelete');
exports.canDelete = canDelete;
//# sourceMappingURL=permissionMiddleware.js.map