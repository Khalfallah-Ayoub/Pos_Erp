import { Router } from 'express';
import { SupplierController } from '../controller';
/**
 * Supplier Routes Factory
 * Factory Pattern: Creates routes with injected controller
 * All routes require authentication
 */
export declare function createSupplierRoutes(supplierController: SupplierController): Router;
//# sourceMappingURL=supplierRoutes.d.ts.map