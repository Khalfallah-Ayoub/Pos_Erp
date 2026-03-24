import { Request, Response, NextFunction } from 'express';
import { FeatureType, PermissionAction, USER_ROLES } from '../../config';
import { ForbiddenException, UnauthorizedException } from '../exceptions';
import { prisma } from '../../config/database';

/**
 * Permission Middleware Factory
 * Creates middleware that checks if user has required permission for a feature
 */
export const requirePermission = (feature: FeatureType, action: PermissionAction) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedException('يجب تسجيل الدخول');
      }

      // Admin has all permissions
      if (req.user.role === USER_ROLES.ADMIN) {
        return next();
      }

      // Check user's permission for this feature
      const permission = await prisma.userPermission.findUnique({
        where: {
          userId_feature: {
            userId: req.user.userId,
            feature,
          },
        },
      });

      if (!permission) {
        throw new ForbiddenException(`ليس لديك صلاحية الوصول لـ ${feature}`);
      }

      // Check the specific action
      const hasPermission = permission[action as keyof typeof permission];

      if (!hasPermission) {
        throw new ForbiddenException(`ليس لديك صلاحية ${getActionName(action)} في ${feature}`);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Get Arabic name for permission action
 */
function getActionName(action: PermissionAction): string {
  const names: Record<PermissionAction, string> = {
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
export const canView = (feature: FeatureType) => requirePermission(feature, 'canView');
export const canCreate = (feature: FeatureType) => requirePermission(feature, 'canCreate');
export const canEdit = (feature: FeatureType) => requirePermission(feature, 'canEdit');
export const canDelete = (feature: FeatureType) => requirePermission(feature, 'canDelete');
