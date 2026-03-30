import { Router } from 'express';
import { NotificationController } from '../controller';
export { createDeviceRoutes } from './deviceRoutes';
/**
 * Notification Routes Factory
 * Factory Pattern: ينشئ Express Router مع جميع endpoints
 */
export declare function createNotificationRoutes(controller: NotificationController): Router;
//# sourceMappingURL=index.d.ts.map