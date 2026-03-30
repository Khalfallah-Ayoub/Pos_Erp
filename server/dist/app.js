"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const config_1 = require("./config");
const middleware_1 = require("./shared/middleware");
const auditMiddleware_1 = require("./shared/middleware/auditMiddleware");
// Import route factories
const routes_1 = require("./modules/auth/routes");
const routes_2 = require("./modules/suppliers/routes");
const routes_3 = require("./modules/products/routes");
const routes_4 = require("./modules/stock-management/routes");
const routes_5 = require("./modules/analytics/routes");
const routes_6 = require("./modules/customers/routes");
const routes_7 = require("./modules/sales/routes");
const routes_8 = require("./modules/debts/routes");
const routes_9 = require("./modules/returns/routes");
const routes_10 = require("./modules/purchases/routes");
const routes_11 = require("./modules/expenses/routes");
const routes_12 = require("./modules/shifts/routes");
const routes_13 = require("./modules/tasks/routes");
const routes_14 = require("./modules/notifications/routes");
// Import controllers and services
const controller_1 = require("./modules/auth/controller");
const service_1 = require("./modules/auth/service");
const repository_1 = require("./modules/auth/repository");
// Import Supplier module
const controller_2 = require("./modules/suppliers/controller");
const service_2 = require("./modules/suppliers/service");
const repository_2 = require("./modules/suppliers/repository");
// Import Products module
const controller_3 = require("./modules/products/controller");
const service_3 = require("./modules/products/service");
const repository_3 = require("./modules/products/repository");
// Import Stock Management module
const controller_4 = require("./modules/stock-management/controller");
const service_4 = require("./modules/stock-management/service");
const repository_4 = require("./modules/stock-management/repository");
// Import Analytics module
const AnalyticsController_1 = require("./modules/analytics/controller/AnalyticsController");
const AnalyticsService_1 = require("./modules/analytics/service/AnalyticsService");
const AnalyticsRepository_1 = require("./modules/analytics/repository/AnalyticsRepository");
// Import Customers module
const controller_5 = require("./modules/customers/controller");
const service_5 = require("./modules/customers/service");
const repository_5 = require("./modules/customers/repository");
// Import Sales module
const controller_6 = require("./modules/sales/controller");
const service_6 = require("./modules/sales/service");
const repository_6 = require("./modules/sales/repository");
// Import Debts module
const controller_7 = require("./modules/debts/controller");
const service_7 = require("./modules/debts/service");
const repository_7 = require("./modules/debts/repository");
// Import Returns module
const controller_8 = require("./modules/returns/controller");
const service_8 = require("./modules/returns/service");
const repository_8 = require("./modules/returns/repository");
// Import Purchase Orders module
const controller_9 = require("./modules/purchases/controller");
const service_9 = require("./modules/purchases/service");
const repository_9 = require("./modules/purchases/repository");
// Import Expenses module
const controller_10 = require("./modules/expenses/controller");
const service_10 = require("./modules/expenses/service");
const repository_10 = require("./modules/expenses/repository");
// Import Shifts module
const controller_11 = require("./modules/shifts/controller");
const service_11 = require("./modules/shifts/service");
const repository_11 = require("./modules/shifts/repository");
// Import Tasks module
const controller_12 = require("./modules/tasks/controller");
const service_12 = require("./modules/tasks/service");
const repository_12 = require("./modules/tasks/repository");
// Import Reports module
const routes_15 = require("./modules/reports/routes");
const controller_13 = require("./modules/reports/controller");
const service_13 = require("./modules/reports/service");
const repository_13 = require("./modules/reports/repository");
// Import Audit module
const audit_1 = require("./modules/audit");
// Import Notifications module
const controller_14 = require("./modules/notifications/controller");
const service_14 = require("./modules/notifications/service");
const repository_14 = require("./modules/notifications/repository");
const database_1 = require("./config/database");
/**
 * Create Express Application
 * Factory Pattern: Creates and configures the Express app
 */
function createApp() {
    const app = (0, express_1.default)();
    app.set('trust proxy', 1);
    // ===========================================
    // Security Middlewares
    // ===========================================
    // Helmet for security headers
    app.use((0, helmet_1.default)());
    // CORS
    app.use((0, cors_1.default)({
        origin: config_1.env.corsOrigin,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    }));
    // Rate limiting
    app.use((0, express_rate_limit_1.default)({
        windowMs: config_1.env.rateLimit.windowMs,
        limit: config_1.env.rateLimit.maxRequests,
        message: {
            success: false,
            error: {
                code: 'RATE_LIMIT_ERROR',
                message: 'طلبات كثيرة جداً. يرجى المحاولة لاحقاً',
            },
        },
    }));
    // ===========================================
    // Body Parsers
    // ===========================================
    app.use(express_1.default.json({ limit: '10mb' }));
    app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
    // ===========================================
    // Logger Middleware
    // ===========================================
    app.use(middleware_1.loggerMiddleware);
    // ===========================================
    // Initialize Dependencies (DI Container)
    // ===========================================
    // Repositories
    const userRepository = new repository_1.UserRepository(database_1.prisma);
    const permissionRepository = new repository_1.UserPermissionRepository(database_1.prisma);
    // Services
    const passwordService = new service_1.PasswordService();
    const tokenService = new service_1.TokenService();
    const authService = new service_1.AuthService(userRepository, tokenService, passwordService);
    const userService = new service_1.UserService(userRepository, permissionRepository, passwordService);
    // Controllers
    const authController = new controller_1.AuthController(authService, userService);
    const userController = new controller_1.UserController(userService);
    // Notifications Module Dependencies (Must be early - before all other services)
    const notificationRepository = new repository_14.NotificationRepository(database_1.prisma);
    const notificationQueueRepository = new repository_14.NotificationQueueRepository(database_1.prisma);
    const notificationService = new service_14.NotificationService(notificationRepository, notificationQueueRepository);
    const notificationQueueService = new service_14.NotificationQueueService(notificationQueueRepository);
    const notificationController = new controller_14.NotificationController(notificationService);
    const deviceController = new controller_14.DeviceController();
    // Supplier Dependencies
    const supplierRepository = new repository_2.SupplierRepository(database_1.prisma);
    const supplierService = new service_2.SupplierService(supplierRepository);
    const supplierController = new controller_2.SupplierController(supplierService);
    // Products Module Dependencies
    const productRepository = new repository_3.ProductRepository(database_1.prisma);
    const categoryRepository = new repository_3.CategoryRepository(database_1.prisma);
    const inventoryRepository = new repository_3.StockMovementRepository(database_1.prisma);
    const productService = new service_3.ProductService(productRepository, categoryRepository, notificationService, userRepository);
    const categoryService = new service_3.CategoryService(categoryRepository);
    const inventoryService = new service_3.InventoryService(inventoryRepository, productRepository);
    const productController = new controller_3.ProductController(productService);
    const categoryController = new controller_3.CategoryController(categoryService);
    const inventoryController = new controller_3.InventoryController(inventoryService, productService);
    // Stock Management Module Dependencies
    const stockRepository = new repository_4.StockRepository(database_1.prisma);
    const movementRepository = new repository_4.MovementRepository(database_1.prisma);
    const alertRepository = new repository_4.AlertRepository(database_1.prisma);
    const stockService = new service_4.StockService(stockRepository, movementRepository, alertRepository, notificationService, userRepository);
    const stockController = new controller_4.StockController(stockService);
    // Analytics Module Dependencies
    const analyticsRepository = new AnalyticsRepository_1.AnalyticsRepository(database_1.prisma);
    const analyticsService = new AnalyticsService_1.AnalyticsService(analyticsRepository, database_1.prisma);
    const analyticsController = new AnalyticsController_1.AnalyticsController(analyticsService);
    // Customers Module Dependencies
    const customerRepository = new repository_5.CustomerRepository(database_1.prisma);
    const customerService = new service_5.CustomerService(customerRepository);
    const customerController = new controller_5.CustomerController(customerService);
    // Shifts Module Dependencies (Must be before Sales & Expenses)
    const shiftRepository = new repository_11.ShiftRepository(database_1.prisma);
    const shiftService = new service_11.ShiftService(shiftRepository, database_1.prisma, notificationService, userRepository);
    const shiftController = new controller_11.ShiftController(shiftService);
    // Sales Module Dependencies
    const saleRepository = new repository_6.SaleRepository(database_1.prisma);
    const saleService = new service_6.SaleService(saleRepository, shiftService, notificationService, userRepository);
    const saleController = new controller_6.SaleController(saleService, shiftService);
    // Debts Module Dependencies
    const debtRepository = new repository_7.DebtRepository(database_1.prisma);
    const debtService = new service_7.DebtService(debtRepository, customerRepository, database_1.prisma);
    const debtController = new controller_7.DebtController(debtService);
    // Returns Module Dependencies
    const returnRepository = new repository_8.ReturnRepository(database_1.prisma);
    const returnService = new service_8.ReturnService(returnRepository, database_1.prisma, notificationService, userRepository);
    const returnController = new controller_8.ReturnController(returnService);
    // Purchase Orders Module Dependencies
    const purchaseOrderRepository = new repository_9.PurchaseOrderRepository(database_1.prisma);
    const purchaseOrderService = new service_9.PurchaseOrderService(purchaseOrderRepository, database_1.prisma);
    const purchaseOrderController = new controller_9.PurchaseOrderController(purchaseOrderService);
    // Expenses Module Dependencies
    const expenseRepository = new repository_10.ExpenseRepository(database_1.prisma);
    const expenseService = new service_10.ExpenseService(expenseRepository, database_1.prisma);
    const expenseController = new controller_10.ExpenseController(expenseService, shiftService);
    // Tasks Module Dependencies
    const taskRepository = new repository_12.TaskRepository(database_1.prisma);
    const taskService = new service_12.TaskService(taskRepository, database_1.prisma, notificationService, userRepository);
    const taskController = new controller_12.TaskController(taskService);
    // Reports Module Dependencies
    const reportRepository = new repository_13.ReportRepository(database_1.prisma);
    const reportService = new service_13.ReportService(reportRepository, database_1.prisma);
    const reportController = new controller_13.ReportController(reportService);
    // Audit Module Dependencies
    const auditService = new audit_1.AuditService(database_1.prisma);
    const auditController = new audit_1.AuditController(auditService);
    // Apply Audit Middleware - تسجيل العمليات المهمة
    app.use((0, auditMiddleware_1.createAuditMiddleware)(auditService));
    // ===========================================
    // Routes
    // ===========================================
    // Health check
    app.get('/health', (req, res) => {
        res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });
    // API Routes
    app.use('/auth', (0, routes_1.createAuthRoutes)(authController, userController));
    app.use('/users', (0, routes_1.createUserRoutes)(userController));
    app.use('/suppliers', (0, routes_2.createSupplierRoutes)(supplierController));
    app.use('/api', (0, routes_3.createProductRoutes)(productController, categoryController, inventoryController));
    app.use('/api/stock', (0, routes_4.createStockRoutes)(stockController));
    app.use('/api/analytics', (0, routes_5.createAnalyticsRoutes)(analyticsController));
    app.use('/api/customers', (0, routes_6.createCustomerRoutes)(customerController));
    app.use('/api/sales', (0, routes_7.createSaleRoutes)(saleController));
    app.use('/api/debts', (0, routes_8.createDebtRoutes)(debtController));
    app.use('/api/returns', (0, routes_9.createReturnRoutes)(returnController));
    app.use('/api/purchases', (0, routes_10.createPurchaseOrderRoutes)(purchaseOrderController));
    app.use('/api/expenses', (0, routes_11.createExpenseRoutes)(expenseController));
    app.use('/api/shifts', (0, routes_12.createShiftRoutes)(shiftController));
    app.use('/api/tasks', (0, routes_13.createTaskRoutes)(taskController));
    app.use('/api/reports', (0, routes_15.createReportRoutes)(reportController));
    app.use('/api/audit-logs', (0, audit_1.createAuditRoutes)(auditController));
    app.use('/api/notifications', (0, routes_14.createNotificationRoutes)(notificationController));
    app.use('/api/devices', (0, routes_14.createDeviceRoutes)(deviceController));
    // ===========================================
    // Error Handlers
    // ===========================================
    // 404 handler
    app.use(middleware_1.notFoundHandler);
    // Global error handler
    app.use(middleware_1.errorHandler);
    return app;
}
//# sourceMappingURL=app.js.map