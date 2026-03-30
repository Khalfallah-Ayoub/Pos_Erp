import { Request, Response, NextFunction } from 'express';
/**
 * Device Controller
 * Manages device registration and FCM token management
 */
export declare class DeviceController {
    /**
     * Register a new device with FCM token
     * POST /api/devices/register
     */
    register: (req: Request, res: Response, next: NextFunction) => Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Update FCM token for a device
     * PUT /api/devices/:deviceId/token
     */
    updateToken: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Get all devices for current user
     * GET /api/devices
     */
    getAll: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Get device by ID
     * GET /api/devices/:deviceId
     */
    getById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Delete (deregister) a device
     * DELETE /api/devices/:deviceId
     */
    delete: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Mark device as online/offline
     * POST /api/devices/:deviceId/sync
     */
    sync: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Error handler
     */
    private handleError;
}
export declare const deviceController: DeviceController;
//# sourceMappingURL=DeviceController.d.ts.map