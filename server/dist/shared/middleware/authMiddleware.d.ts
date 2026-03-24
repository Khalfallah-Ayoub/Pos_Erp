import { Request, Response, NextFunction } from 'express';
import { IAuthUser } from '../../modules/auth/interfaces';
declare global {
    namespace Express {
        interface Request {
            user?: IAuthUser;
        }
    }
}
/**
 * Auth Middleware
 * Validates JWT token and attaches user to request
 */
export declare const authMiddleware: (req: Request, res: Response, next: NextFunction) => void;
/**
 * Optional Auth Middleware
 * Attaches user if token exists, but doesn't require it
 */
export declare const optionalAuthMiddleware: (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=authMiddleware.d.ts.map