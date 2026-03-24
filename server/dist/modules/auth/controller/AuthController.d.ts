import { Request, Response, NextFunction } from 'express';
import { IAuthService, IUserService } from '../interfaces';
/**
 * Auth Controller
 * Single Responsibility: Handles HTTP requests for authentication
 */
export declare class AuthController {
    private readonly authService;
    private readonly userService;
    constructor(authService: IAuthService, userService: IUserService);
    /**
     * POST /api/auth/login
     */
    login: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/auth/logout
     */
    logout: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/auth/refresh
     */
    refreshTokens: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/auth/me
     */
    getCurrentUser: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/auth/change-password
     */
    changePassword: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/auth/register-device
     */
    registerDevice: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
//# sourceMappingURL=AuthController.d.ts.map