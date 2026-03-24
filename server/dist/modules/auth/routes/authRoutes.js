"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAuthRoutes = createAuthRoutes;
exports.createUserRoutes = createUserRoutes;
const express_1 = require("express");
const authMiddleware_1 = require("../../../shared/middleware/authMiddleware");
/**
 * Auth Routes Factory
 * Factory Pattern: Creates routes with injected controllers
 */
function createAuthRoutes(authController, userController) {
    const router = (0, express_1.Router)();
    // ==================== Public Routes ====================
    // Login - no auth required
    router.post('/login', authController.login);
    // Refresh tokens - no auth required (uses refresh token)
    router.post('/refresh', authController.refreshTokens);
    // ==================== Protected Routes ====================
    // Apply auth middleware for all routes below
    router.use(authMiddleware_1.authMiddleware);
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
function createUserRoutes(userController) {
    const router = (0, express_1.Router)();
    // Apply auth middleware
    router.use(authMiddleware_1.authMiddleware);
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
//# sourceMappingURL=authRoutes.js.map