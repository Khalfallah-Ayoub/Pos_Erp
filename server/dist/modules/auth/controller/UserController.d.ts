import { Request, Response, NextFunction } from 'express';
import { IUserService } from '../interfaces';
/**
 * User Controller
 * Single Responsibility: Handles HTTP requests for user management
 */
export declare class UserController {
    private readonly userService;
    constructor(userService: IUserService);
    /**
     * POST /api/users
     * Create a new user (Admin only)
     */
    create: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/users
     * Get all users (Admin only)
     */
    getAll: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/users/:id
     * Get user by ID (Admin only)
     */
    getById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * PUT /api/users/:id
     * Update user (Admin only)
     */
    update: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * DELETE /api/users/:id
     * Delete user (Admin only)
     */
    delete: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * PUT /api/users/:id/permissions
     * Update user permissions (Admin only)
     */
    updatePermissions: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/users/:id/permissions
     * Get user permissions (Admin only)
     */
    getPermissions: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/users/:id/activate
     * Activate user (Admin only)
     */
    activateUser: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/users/:id/suspend
     * Suspend user (Admin only)
     */
    suspendUser: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Helper: Require admin role
     */
    private requireAdmin;
}
//# sourceMappingURL=UserController.d.ts.map