import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../../config';
/**
 * Role Middleware Factory
 * Creates middleware that checks if user has required role
 * Strategy Pattern: Different checking strategies based on roles
 */
export declare const requireRole: (...allowedRoles: UserRole[]) => (req: Request, res: Response, next: NextFunction) => void;
/**
 * Require Admin Role
 */
export declare const requireAdmin: (req: Request, res: Response, next: NextFunction) => void;
/**
 * Require Admin or Worker Role
 */
export declare const requireAdminOrWorker: (req: Request, res: Response, next: NextFunction) => void;
/**
 * Require Admin or Delivery Supervisor Role
 */
export declare const requireAdminOrDelivery: (req: Request, res: Response, next: NextFunction) => void;
/**
 * Require any authenticated user
 */
export declare const requireAuthenticated: (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=roleMiddleware.d.ts.map