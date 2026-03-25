import { Router } from 'express';
import { CustomerController } from '../controller';
/**
 * Create customer routes
 * Order matters: specific routes before generic ones
 * GET queries before GET :id
 */
export declare function createCustomerRoutes(controller: CustomerController): Router;
//# sourceMappingURL=index.d.ts.map