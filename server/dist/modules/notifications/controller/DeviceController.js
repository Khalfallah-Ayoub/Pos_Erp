"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deviceController = exports.DeviceController = void 0;
const zod_1 = require("zod");
const database_1 = require("../../../config/database");
const constants_1 = require("../../../config/constants");
const ResponseDto_1 = require("../../../shared/dto/ResponseDto");
const ValidationException_1 = require("../../../shared/exceptions/ValidationException");
const NotFoundException_1 = require("../../../shared/exceptions/NotFoundException");
const logger_1 = require("../../../config/logger");
/**
 * Device Registration DTOs
 */
const registerDeviceSchema = zod_1.z.object({
    deviceId: zod_1.z.string().min(1, 'معرف الجهاز مطلوب'),
    deviceName: zod_1.z.string().min(1, 'اسم الجهاز مطلوب').optional(),
    deviceType: zod_1.z.enum(['android', 'ios', 'desktop'], {
        errorMap: () => ({
            message: 'نوع الجهاز يجب أن يكون: android, ios, أو desktop',
        }),
    }),
    fcmToken: zod_1.z.string().min(10, 'رمز Firebase غير صحيح'),
});
const updateDeviceTokenSchema = zod_1.z.object({
    fcmToken: zod_1.z.string().min(10, 'رمز Firebase غير صحيح'),
});
/**
 * Device Response DTO
 */
class DeviceResponseDto {
    id = '';
    deviceId = '';
    deviceName;
    deviceType = '';
    fcmToken;
    isOnline = false;
    lastOnlineAt;
    lastSyncAt;
    createdAt = new Date();
    updatedAt = new Date();
    static fromEntity(device) {
        const dto = new DeviceResponseDto();
        dto.id = device.id;
        dto.deviceId = device.deviceId;
        dto.deviceName = device.deviceName;
        dto.deviceType = device.deviceType;
        dto.fcmToken = device.fcmToken?.substring(0, 20) + '...' || null; // Masked for security
        dto.isOnline = device.isOnline;
        dto.lastOnlineAt = device.lastOnlineAt;
        dto.lastSyncAt = device.lastSyncAt;
        dto.createdAt = device.createdAt;
        dto.updatedAt = device.updatedAt;
        return dto;
    }
    static fromEntities(devices) {
        return devices.map((device) => this.fromEntity(device));
    }
}
/**
 * Device Controller
 * Manages device registration and FCM token management
 */
class DeviceController {
    /**
     * Register a new device with FCM token
     * POST /api/devices/register
     */
    register = async (req, res, next) => {
        try {
            const userId = req.user?.userId;
            if (!userId) {
                throw new ValidationException_1.ValidationException([{ field: 'user', message: 'User not authenticated' }]);
            }
            // Validate request body
            const validation = registerDeviceSchema.safeParse(req.body);
            if (!validation.success) {
                throw new ValidationException_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const data = validation.data;
            // Check if device already exists
            const existingDevice = await database_1.prisma.device.findUnique({
                where: { deviceId: data.deviceId },
            });
            if (existingDevice) {
                // Update existing device
                const updated = await database_1.prisma.device.update({
                    where: { deviceId: data.deviceId },
                    data: {
                        deviceName: data.deviceName,
                        deviceType: data.deviceType,
                        fcmToken: data.fcmToken,
                        lastSyncAt: new Date(),
                    },
                });
                logger_1.logger.info(`Device updated: ${data.deviceId} for user ${userId}`);
                return res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success(DeviceResponseDto.fromEntity(updated), 'Device updated successfully'));
            }
            // Create new device
            const newDevice = await database_1.prisma.device.create({
                data: {
                    deviceId: data.deviceId,
                    deviceName: data.deviceName,
                    deviceType: data.deviceType,
                    fcmToken: data.fcmToken,
                    lastSyncAt: new Date(),
                },
            });
            // Also update user's fcmToken and deviceId for quick access
            await database_1.prisma.user.update({
                where: { id: userId },
                data: {
                    fcmToken: data.fcmToken,
                    deviceId: data.deviceId,
                },
            });
            logger_1.logger.info(`Device registered: ${data.deviceId} for user ${userId}`);
            res.status(constants_1.HTTP_STATUS.CREATED).json(ResponseDto_1.ResponseDto.success(DeviceResponseDto.fromEntity(newDevice), 'Device registered successfully'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * Update FCM token for a device
     * PUT /api/devices/:deviceId/token
     */
    updateToken = async (req, res, next) => {
        try {
            const userId = req.user?.userId;
            if (!userId) {
                throw new ValidationException_1.ValidationException([{ field: 'user', message: 'User not authenticated' }]);
            }
            const { deviceId } = req.params;
            // Validate request body
            const validation = updateDeviceTokenSchema.safeParse(req.body);
            if (!validation.success) {
                throw new ValidationException_1.ValidationException(validation.error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const data = validation.data;
            // Find device
            const device = await database_1.prisma.device.findUnique({
                where: { deviceId },
            });
            if (!device) {
                throw new NotFoundException_1.NotFoundException(`Device not found: ${deviceId}`);
            }
            // Update token
            const updated = await database_1.prisma.device.update({
                where: { deviceId },
                data: {
                    fcmToken: data.fcmToken,
                    lastSyncAt: new Date(),
                },
            });
            // Also update user's FCM token
            await database_1.prisma.user.update({
                where: { id: userId },
                data: { fcmToken: data.fcmToken },
            });
            logger_1.logger.info(`Device token updated: ${deviceId}`);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success(DeviceResponseDto.fromEntity(updated), 'Device token updated successfully'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * Get all devices for current user
     * GET /api/devices
     */
    getAll = async (req, res, next) => {
        try {
            const userId = req.user?.userId;
            if (!userId) {
                throw new ValidationException_1.ValidationException([{ field: 'user', message: 'User not authenticated' }]);
            }
            const devices = await database_1.prisma.device.findMany({
                where: {
                // If device has userId relationship, use it
                // Otherwise, return all devices (for now, all devices are global)
                },
                orderBy: { lastSyncAt: 'desc' },
            });
            const responseDevices = DeviceResponseDto.fromEntities(devices);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success({
                devices: responseDevices,
                total: responseDevices.length,
            }, 'Devices retrieved successfully'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * Get device by ID
     * GET /api/devices/:deviceId
     */
    getById = async (req, res, next) => {
        try {
            const { deviceId } = req.params;
            const device = await database_1.prisma.device.findUnique({
                where: { deviceId },
            });
            if (!device) {
                throw new NotFoundException_1.NotFoundException(`Device not found: ${deviceId}`);
            }
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success(DeviceResponseDto.fromEntity(device), 'Device retrieved successfully'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * Delete (deregister) a device
     * DELETE /api/devices/:deviceId
     */
    delete = async (req, res, next) => {
        try {
            const { deviceId } = req.params;
            const device = await database_1.prisma.device.findUnique({
                where: { deviceId },
            });
            if (!device) {
                throw new NotFoundException_1.NotFoundException(`Device not found: ${deviceId}`);
            }
            // Delete device
            await database_1.prisma.device.delete({
                where: { deviceId },
            });
            logger_1.logger.info(`Device deleted: ${deviceId}`);
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success({ deviceId }, 'Device deleted successfully'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * Mark device as online/offline
     * POST /api/devices/:deviceId/sync
     */
    sync = async (req, res, next) => {
        try {
            const { deviceId } = req.params;
            const device = await database_1.prisma.device.findUnique({
                where: { deviceId },
            });
            if (!device) {
                throw new NotFoundException_1.NotFoundException(`Device not found: ${deviceId}`);
            }
            // Update device status
            const updated = await database_1.prisma.device.update({
                where: { deviceId },
                data: {
                    isOnline: true,
                    lastOnlineAt: new Date(),
                    lastSyncAt: new Date(),
                },
            });
            res.status(constants_1.HTTP_STATUS.OK).json(ResponseDto_1.ResponseDto.success(DeviceResponseDto.fromEntity(updated), 'Device synced successfully'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * Error handler
     */
    handleError = (error, next) => {
        if (error instanceof ValidationException_1.ValidationException ||
            error instanceof NotFoundException_1.NotFoundException) {
            next(error);
        }
        else {
            logger_1.logger.error('Device controller error:', error);
            next(error);
        }
    };
}
exports.DeviceController = DeviceController;
exports.deviceController = new DeviceController();
//# sourceMappingURL=DeviceController.js.map