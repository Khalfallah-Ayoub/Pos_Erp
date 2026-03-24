import { Router } from 'express';
import { AuthController } from '../controller/AuthController';
import { UserController } from '../controller/UserController';
import { authMiddleware } from '../../../shared/middleware/authMiddleware';

/**
 * Auth Routes Factory
 * Factory Pattern: Creates routes with injected controllers
 */
export function createAuthRoutes(
  authController: AuthController,
  userController: UserController
): Router {
  const router = Router();

  // ==================== Public Routes ====================

  // Login - no auth required
  router.post('/login', authController.login);

  // Refresh tokens - no auth required (uses refresh token)
  router.post('/refresh', authController.refreshTokens);

  // ==================== Protected Routes ====================

  // Apply auth middleware for all routes below
  router.use(authMiddleware);

  // Logout
  router.post('/logout', authController.logout); 

  // Get current user
  router.get('/me', authController.getCurrentUser);

  // Change password
  router.post('/change-password', authController.changePassword);

  // Register device for FCM
  router.post('/register-device', authController.registerDevice);

  return router;
}

/**
 * User Routes Factory
 * All routes require authentication and admin role
 */
export function createUserRoutes(userController: UserController): Router {
  const router = Router();

  // Apply auth middleware
  router.use(authMiddleware);

  // CRUD operations (Admin only - checked in controller)
  router.post('/', userController.create);
  router.get('/', userController.getAll);
  router.get('/:id', userController.getById);
  router.put('/:id', userController.update);
  router.delete('/:id', userController.delete);

  // Permissions management
  router.get('/:id/permissions', userController.getPermissions);
  router.put('/:id/permissions', userController.updatePermissions);

  // Status management
  router.post('/:id/activate', userController.activateUser);
  router.post('/:id/suspend', userController.suspendUser);

  return router;
}
