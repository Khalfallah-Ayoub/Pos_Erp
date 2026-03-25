import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config';
import { errorHandler, notFoundHandler, loggerMiddleware } from './shared/middleware';

// Import route factories
import { createAuthRoutes, createUserRoutes } from './modules/auth/routes';
import { createSupplierRoutes } from './modules/suppliers/routes';
import { createProductRoutes } from './modules/products/routes';
import { createStockRoutes } from './modules/stock-management/routes';
import { createAnalyticsRoutes } from './modules/analytics/routes';

// Import controllers and services
import { AuthController, UserController } from './modules/auth/controller';
import { AuthService, UserService, PasswordService, TokenService } from './modules/auth/service';
import { UserRepository, UserPermissionRepository } from './modules/auth/repository';

// Import Supplier module
import { SupplierController } from './modules/suppliers/controller';
import { SupplierService } from './modules/suppliers/service';
import { SupplierRepository } from './modules/suppliers/repository';

// Import Products module
import { ProductController, CategoryController, InventoryController } from './modules/products/controller';
import { ProductService, CategoryService, InventoryService } from './modules/products/service';
import { ProductRepository, CategoryRepository, StockMovementRepository } from './modules/products/repository';

// Import Stock Management module
import { StockController } from './modules/stock-management/controller';
import { StockService } from './modules/stock-management/service';
import { StockRepository, MovementRepository, AlertRepository } from './modules/stock-management/repository';

// Import Analytics module
import { AnalyticsController } from './modules/analytics/controller/AnalyticsController';
import { AnalyticsService } from './modules/analytics/service/AnalyticsService';
import { AnalyticsRepository } from './modules/analytics/repository/AnalyticsRepository';

import { prisma } from './config/database';

/**
 * Create Express Application
 * Factory Pattern: Creates and configures the Express app
 */
export function createApp(): Application {
  const app = express();

  // ===========================================
  // Security Middlewares
  // ===========================================

  // Helmet for security headers
  app.use(helmet());

  // CORS
  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Rate limiting
  app.use(
    rateLimit({
      windowMs: env.rateLimit.windowMs,
      limit: env.rateLimit.maxRequests,
      message: {
        success: false,
        error: {
          code: 'RATE_LIMIT_ERROR',
          message: 'طلبات كثيرة جداً. يرجى المحاولة لاحقاً',
        },
      },
    })
  );

  // ===========================================
  // Body Parsers
  // ===========================================

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // ===========================================
  // Logger Middleware
  // ===========================================

  app.use(loggerMiddleware);

  // ===========================================
  // Initialize Dependencies (DI Container)
  // ===========================================

  // Repositories
  const userRepository = new UserRepository(prisma);
  const permissionRepository = new UserPermissionRepository(prisma);

  // Services
  const passwordService = new PasswordService();
  const tokenService = new TokenService();
  const authService = new AuthService(userRepository, tokenService, passwordService);
  const userService = new UserService(userRepository, permissionRepository, passwordService);

  // Controllers
  const authController = new AuthController(authService, userService);
  const userController = new UserController(userService);

  // Supplier Dependencies
  const supplierRepository = new SupplierRepository(prisma);
  const supplierService = new SupplierService(supplierRepository);
  const supplierController = new SupplierController(supplierService);

  // Products Module Dependencies
  const productRepository = new ProductRepository(prisma);
  const categoryRepository = new CategoryRepository(prisma);
  const inventoryRepository = new StockMovementRepository(prisma);

  const productService = new ProductService(productRepository, categoryRepository);
  const categoryService = new CategoryService(categoryRepository);
  const inventoryService = new InventoryService(inventoryRepository, productRepository);

  const productController = new ProductController(productService);
  const categoryController = new CategoryController(categoryService);
  const inventoryController = new InventoryController(inventoryService, productService);

  // Stock Management Module Dependencies
  const stockRepository = new StockRepository(prisma);
  const movementRepository = new MovementRepository(prisma);
  const alertRepository = new AlertRepository(prisma);

  const stockService = new StockService(stockRepository, movementRepository, alertRepository);
  const stockController = new StockController(stockService);

  // Analytics Module Dependencies
  const analyticsRepository = new AnalyticsRepository(prisma);
  const analyticsService = new AnalyticsService(analyticsRepository, prisma);
  const analyticsController = new AnalyticsController(analyticsService);

  // ===========================================
  // Routes
  // ===========================================

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // API Routes
  app.use('/auth', createAuthRoutes(authController, userController));
  app.use('/users', createUserRoutes(userController));
  app.use('/suppliers', createSupplierRoutes(supplierController));
  app.use('/api', createProductRoutes(productController, categoryController, inventoryController));
  app.use('/api/stock', createStockRoutes(stockController));
  app.use('/api/analytics', createAnalyticsRoutes(analyticsController));

  // ===========================================
  // Error Handlers
  // ===========================================

  // 404 handler
  app.use(notFoundHandler);

  // Global error handler
  app.use(errorHandler);

  return app;
}
