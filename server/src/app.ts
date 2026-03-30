import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config';
import { errorHandler, notFoundHandler, loggerMiddleware } from './shared/middleware';
import { createAuditMiddleware } from './shared/middleware/auditMiddleware';

// Import route factories
import { createAuthRoutes, createUserRoutes } from './modules/auth/routes';
import { createSupplierRoutes } from './modules/suppliers/routes';
import { createProductRoutes } from './modules/products/routes';
import { createStockRoutes } from './modules/stock-management/routes';
import { createAnalyticsRoutes } from './modules/analytics/routes';
import { createCustomerRoutes } from './modules/customers/routes';
import { createSaleRoutes } from './modules/sales/routes';
import { createDebtRoutes } from './modules/debts/routes';
import { createReturnRoutes } from './modules/returns/routes';
import { createPurchaseOrderRoutes } from './modules/purchases/routes';
import { createExpenseRoutes } from './modules/expenses/routes';
import { createShiftRoutes } from './modules/shifts/routes';
import { createTaskRoutes } from './modules/tasks/routes';
import { createNotificationRoutes, createDeviceRoutes } from './modules/notifications/routes';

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

// Import Customers module
import { CustomerController } from './modules/customers/controller';
import { CustomerService } from './modules/customers/service';
import { CustomerRepository } from './modules/customers/repository';

// Import Sales module
import { SaleController } from './modules/sales/controller';
import { SaleService } from './modules/sales/service';
import { SaleRepository } from './modules/sales/repository';

// Import Debts module
import { DebtController } from './modules/debts/controller';
import { DebtService } from './modules/debts/service';
import { DebtRepository } from './modules/debts/repository';

// Import Returns module
import { ReturnController } from './modules/returns/controller';
import { ReturnService } from './modules/returns/service';
import { ReturnRepository } from './modules/returns/repository';

// Import Purchase Orders module
import { PurchaseOrderController } from './modules/purchases/controller';
import { PurchaseOrderService } from './modules/purchases/service';
import { PurchaseOrderRepository } from './modules/purchases/repository';

// Import Expenses module
import { ExpenseController } from './modules/expenses/controller';
import { ExpenseService } from './modules/expenses/service';
import { ExpenseRepository } from './modules/expenses/repository';

// Import Shifts module
import { ShiftController } from './modules/shifts/controller';
import { ShiftService } from './modules/shifts/service';
import { ShiftRepository } from './modules/shifts/repository';

// Import Tasks module
import { TaskController } from './modules/tasks/controller';
import { TaskService } from './modules/tasks/service';
import { TaskRepository } from './modules/tasks/repository';

// Import Reports module
import { createReportRoutes } from './modules/reports/routes';
import { ReportController } from './modules/reports/controller';
import { ReportService } from './modules/reports/service';
import { ReportRepository } from './modules/reports/repository';

// Import Audit module
import { AuditService, AuditController, createAuditRoutes } from './modules/audit';

// Import Notifications module
import { NotificationController, DeviceController } from './modules/notifications/controller';
import { NotificationService, NotificationQueueService } from './modules/notifications/service';
import { NotificationRepository, NotificationQueueRepository } from './modules/notifications/repository';

import { prisma } from './config/database';

/**
 * Create Express Application
 * Factory Pattern: Creates and configures the Express app
 */
export function createApp(): Application {
  const app = express();
  app.set('trust proxy', 1);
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

  // Notifications Module Dependencies (Must be early - before all other services)
  const notificationRepository = new NotificationRepository(prisma);
  const notificationQueueRepository = new NotificationQueueRepository(prisma);
  const notificationService = new NotificationService(
    notificationRepository,
    notificationQueueRepository
  );
  const notificationQueueService = new NotificationQueueService(notificationQueueRepository);
  const notificationController = new NotificationController(notificationService);
  const deviceController = new DeviceController();

  // Supplier Dependencies
  const supplierRepository = new SupplierRepository(prisma);
  const supplierService = new SupplierService(supplierRepository);
  const supplierController = new SupplierController(supplierService);

  // Products Module Dependencies
  const productRepository = new ProductRepository(prisma);
  const categoryRepository = new CategoryRepository(prisma);
  const inventoryRepository = new StockMovementRepository(prisma);

  const productService = new ProductService(
    productRepository,
    categoryRepository,
    notificationService,
    userRepository
  );
  const categoryService = new CategoryService(categoryRepository);
  const inventoryService = new InventoryService(inventoryRepository, productRepository);

  const productController = new ProductController(productService);
  const categoryController = new CategoryController(categoryService);
  const inventoryController = new InventoryController(inventoryService, productService);

  // Stock Management Module Dependencies
  const stockRepository = new StockRepository(prisma);
  const movementRepository = new MovementRepository(prisma);
  const alertRepository = new AlertRepository(prisma);

  const stockService = new StockService(
    stockRepository,
    movementRepository,
    alertRepository,
    notificationService,
    userRepository
  );
  const stockController = new StockController(stockService);

  // Analytics Module Dependencies
  const analyticsRepository = new AnalyticsRepository(prisma);
  const analyticsService = new AnalyticsService(analyticsRepository, prisma);
  const analyticsController = new AnalyticsController(analyticsService);

  // Customers Module Dependencies
  const customerRepository = new CustomerRepository(prisma);
  const customerService = new CustomerService(customerRepository);
  const customerController = new CustomerController(customerService);

  // Shifts Module Dependencies (Must be before Sales & Expenses)
  const shiftRepository = new ShiftRepository(prisma);
  const shiftService = new ShiftService(
    shiftRepository,
    prisma,
    notificationService,
    userRepository
  );
  const shiftController = new ShiftController(shiftService);

  // Sales Module Dependencies
  const saleRepository = new SaleRepository(prisma);
  const saleService = new SaleService(
    saleRepository,
    shiftService,
    notificationService,
    userRepository
  );
  const saleController = new SaleController(saleService, shiftService);

  // Debts Module Dependencies
  const debtRepository = new DebtRepository(prisma);
  const debtService = new DebtService(debtRepository, customerRepository, prisma);
  const debtController = new DebtController(debtService);

  // Returns Module Dependencies
  const returnRepository = new ReturnRepository(prisma);
  const returnService = new ReturnService(
    returnRepository,
    prisma,
    notificationService,
    userRepository
  );
  const returnController = new ReturnController(returnService);

  // Purchase Orders Module Dependencies
  const purchaseOrderRepository = new PurchaseOrderRepository(prisma);
  const purchaseOrderService = new PurchaseOrderService(purchaseOrderRepository, prisma);
  const purchaseOrderController = new PurchaseOrderController(purchaseOrderService);

  // Expenses Module Dependencies
  const expenseRepository = new ExpenseRepository(prisma);
  const expenseService = new ExpenseService(expenseRepository, prisma);
  const expenseController = new ExpenseController(expenseService, shiftService);

  // Tasks Module Dependencies
  const taskRepository = new TaskRepository(prisma);
  const taskService = new TaskService(
    taskRepository,
    prisma,
    notificationService,
    userRepository
  );
  const taskController = new TaskController(taskService);

  // Reports Module Dependencies
  const reportRepository = new ReportRepository(prisma);
  const reportService = new ReportService(reportRepository, prisma);
  const reportController = new ReportController(reportService);

  // Audit Module Dependencies
  const auditService = new AuditService(prisma);
  const auditController = new AuditController(auditService);

  // Apply Audit Middleware - تسجيل العمليات المهمة
  app.use(createAuditMiddleware(auditService));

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
  app.use('/api/customers', createCustomerRoutes(customerController));
  app.use('/api/sales', createSaleRoutes(saleController));
  app.use('/api/debts', createDebtRoutes(debtController));
  app.use('/api/returns', createReturnRoutes(returnController));
  app.use('/api/purchases', createPurchaseOrderRoutes(purchaseOrderController));
  app.use('/api/expenses', createExpenseRoutes(expenseController));
  app.use('/api/shifts', createShiftRoutes(shiftController));
  app.use('/api/tasks', createTaskRoutes(taskController));
  app.use('/api/reports', createReportRoutes(reportController));
  app.use('/api/audit-logs', createAuditRoutes(auditController));
  app.use('/api/notifications', createNotificationRoutes(notificationController));
  app.use('/api/devices', createDeviceRoutes(deviceController));

  // ===========================================
  // Error Handlers
  // ===========================================

  // 404 handler
  app.use(notFoundHandler);

  // Global error handler
  app.use(errorHandler);

  return app;
}
