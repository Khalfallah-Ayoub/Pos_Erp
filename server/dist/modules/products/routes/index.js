"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createProductRoutes = createProductRoutes;
const express_1 = require("express");
const authMiddleware_1 = require("../../../shared/middleware/authMiddleware");
/**
 * Product Routes Factory
 * Factory Pattern: Creates routes with injected controllers
 * All routes require authentication
 */
function createProductRoutes(productController, categoryController, inventoryController) {
    const mainRouter = (0, express_1.Router)();
    // ==================== AUTHENTICATION ====================
    // Apply auth middleware for ALL routes
    mainRouter.use(authMiddleware_1.authMiddleware);
    // ==================== PRODUCTS ROUTES ====================
    const productRouter = (0, express_1.Router)();
    // === CRITICAL: Query Routes (Specific paths BEFORE :id) ===
    // GET /products/code/:code - Get product by code
    productRouter.get('/code/:code', productController.getByCode);
    // GET /products/barcode/:barcode - Get product by barcode
    productRouter.get('/barcode/:barcode', productController.getByBarcode);
    // GET /products/search?q=query - Search products
    productRouter.get('/search', productController.search);
    // === CRUD Routes - Collection ===
    // POST /products - Create new product
    productRouter.post('/', productController.create);
    // GET /products - Get all products with pagination
    productRouter.get('/', productController.getAll);
    // === Parameterized Routes (come after specific ones) ===
    // GET /products/:id/price-history - Get price history
    productRouter.get('/:id/price-history', productController.getPriceHistory);
    // GET /products/:id - Get product by ID
    productRouter.get('/:id', productController.getById);
    // PUT /products/:id - Update product
    productRouter.put('/:id', productController.update);
    // PUT /products/:id/reorder-level - Update min/max stock
    productRouter.put('/:id/reorder-level', productController.updateReorderLevel);
    // POST /products/:id/price-update - Update product price
    productRouter.post('/:id/price-update', productController.updatePrice);
    // DELETE /products/:id - Soft delete product
    productRouter.delete('/:id', productController.delete);
    // POST /products/:id/restore - Restore product
    productRouter.post('/:id/restore', productController.restore);
    mainRouter.use('/products', productRouter);
    // ==================== CATEGORIES ROUTES ====================
    const categoryRouter = (0, express_1.Router)();
    // === Query Routes ===
    // GET /categories/tree - Get category tree (hierarchical)
    categoryRouter.get('/tree', categoryController.getTree);
    // === CRUD Routes ===
    // POST /categories - Create category
    categoryRouter.post('/', categoryController.create);
    // GET /categories - Get all categories with pagination
    categoryRouter.get('/', categoryController.getAll);
    // === Parameterized Routes ===
    // GET /categories/:id - Get category by ID
    categoryRouter.get('/:id', categoryController.getById);
    // GET /categories/:id/products - Get category with products
    categoryRouter.get('/:id/products', categoryController.getProducts);
    // PUT /categories/:id - Update category
    categoryRouter.put('/:id', categoryController.update);
    // DELETE /categories/:id - Soft delete category
    categoryRouter.delete('/:id', categoryController.delete);
    // POST /categories/:id/restore - Restore category
    categoryRouter.post('/:id/restore', categoryController.restore);
    mainRouter.use('/categories', categoryRouter);
    // ==================== INVENTORY ROUTES ====================
    const inventoryRouter = (0, express_1.Router)();
    // === Stock Operations ===
    // POST /inventory/:id/add - Add stock to product
    inventoryRouter.post('/:id/add', inventoryController.addStock);
    // POST /inventory/:id/remove - Remove stock from product
    inventoryRouter.post('/:id/remove', inventoryController.removeStock);
    // POST /inventory/:id/adjust - Adjust stock to specific quantity
    inventoryRouter.post('/:id/adjust', inventoryController.adjustStock);
    // POST /inventory/transfer - Transfer stock between products
    inventoryRouter.post('/transfer', inventoryController.transfer);
    // === Balance & Movements ===
    // GET /inventory/:id/balance - Get current stock balance
    inventoryRouter.get('/:id/balance', inventoryController.getBalance);
    // GET /inventory/:id/movements - Get stock movements (paginated)
    inventoryRouter.get('/:id/movements', inventoryController.getMovements);
    // GET /inventory/:id/movements/by-type - Get movements by type
    inventoryRouter.get('/:id/movements/by-type', inventoryController.getMovementsByType);
    // === Reports ===
    // GET /inventory/low-stock - Get low stock products
    inventoryRouter.get('/low-stock', inventoryController.getLowStock);
    // GET /inventory/summary - Get inventory summary
    inventoryRouter.get('/summary', inventoryController.getSummary);
    // GET /inventory/report - Get comprehensive inventory report
    inventoryRouter.get('/report', inventoryController.getReport);
    mainRouter.use('/inventory', inventoryRouter);
    return mainRouter;
}
//# sourceMappingURL=index.js.map