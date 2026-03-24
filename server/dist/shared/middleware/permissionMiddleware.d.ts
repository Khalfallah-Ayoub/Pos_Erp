import { Request, Response, NextFunction } from 'express';
import { FeatureType, PermissionAction } from '../../config';
/**
 * Permission Middleware Factory
 * Creates middleware that checks if user has required permission for a feature
 */
export declare const requirePermission: (feature: FeatureType, action: PermissionAction) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
/**
 * Shorthand permission middlewares
 */
export declare const canView: (feature: FeatureType) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const canCreate: (feature: FeatureType) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const canEdit: (feature: FeatureType) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const canDelete: (feature: FeatureType) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=permissionMiddleware.d.ts.map