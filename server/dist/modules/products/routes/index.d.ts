import { Router } from 'express';
import { ProductController, CategoryController, InventoryController } from '../controller';
/**
 * Product Routes Factory
 * Factory Pattern: Creates routes with injected controllers
 * All routes require authentication
 */
export declare function createProductRoutes(productController: ProductController, categoryController: CategoryController, inventoryController: InventoryController): Router;
//# sourceMappingURL=index.d.ts.map