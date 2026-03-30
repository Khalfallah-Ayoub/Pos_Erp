import { Router } from 'express';
import { DeviceController } from '../controller/DeviceController';
import { authMiddleware } from '../../../shared/middleware';

/**
 * Device Routes Factory
 * Factory Pattern: Creates Express Router with device endpoints
 */
export function createDeviceRoutes(controller: DeviceController): Router {
  const router = Router();

  // ✅ Apply authentication middleware to all routes
  router.use(authMiddleware);

  // ============================================================================
  // Device Management Routes
  // ============================================================================

  // POST /api/devices/register - Register new device with FCM token
  router.post('/register', controller.register);

  // PUT /api/devices/:deviceId/token - Update FCM token
  router.put('/:deviceId/token', controller.updateToken);

  // POST /api/devices/:deviceId/sync - Mark device as online/sync
  router.post('/:deviceId/sync', controller.sync);

  // GET /api/devices - Get all devices for user
  router.get('/', controller.getAll);

  // GET /api/devices/:deviceId - Get device by ID
  router.get('/:deviceId', controller.getById);

  // DELETE /api/devices/:deviceId - Deregister device
  router.delete('/:deviceId', controller.delete);

  return router;
}
