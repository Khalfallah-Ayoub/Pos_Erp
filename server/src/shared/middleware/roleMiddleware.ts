import { Request, Response, NextFunction } from 'express';
import { UserRole, USER_ROLES } from '../../config';
import { ForbiddenException, UnauthorizedException } from '../exceptions';

/**
 * Role Middleware Factory
 * Creates middleware that checks if user has required role
 * Strategy Pattern: Different checking strategies based on roles
 */
export const requireRole = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedException('يجب تسجيل الدخول');
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new ForbiddenException('ليس لديك صلاحية للوصول لهذا المورد');
    }

    next();
  };
};

/**
 * Require Admin Role
 */
export const requireAdmin = requireRole(USER_ROLES.ADMIN);

/**
 * Require Admin or Worker Role
 */
export const requireAdminOrWorker = requireRole(USER_ROLES.ADMIN, USER_ROLES.WORKER);

/**
 * Require Admin or Delivery Supervisor Role
 */
export const requireAdminOrDelivery = requireRole(
  USER_ROLES.ADMIN,
  USER_ROLES.DELIVERY_SUPERVISOR
);

/**
 * Require any authenticated user
 */
export const requireAuthenticated = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    throw new UnauthorizedException('يجب تسجيل الدخول');
  }
  next();
};
