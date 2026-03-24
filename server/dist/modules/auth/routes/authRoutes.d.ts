import { Router } from 'express';
import { AuthController } from '../controller/AuthController';
import { UserController } from '../controller/UserController';
/**
 * Auth Routes Factory
 * Factory Pattern: Creates routes with injected controllers
 */
export declare function createAuthRoutes(authController: AuthController, userController: UserController): Router;
/**
 * User Routes Factory
 * All routes require authentication and admin role
 */
export declare function createUserRoutes(userController: UserController): Router;
//# sourceMappingURL=authRoutes.d.ts.map