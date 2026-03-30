import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../../config/database';
import { HTTP_STATUS } from '../../../config/constants';
import { ResponseDto } from '../../../shared/dto/ResponseDto';
import { ValidationException } from '../../../shared/exceptions/ValidationException';
import { NotFoundException } from '../../../shared/exceptions/NotFoundException';
import { logger } from '../../../config/logger';

/**
 * Device Registration DTOs
 */
const registerDeviceSchema = z.object({
  deviceId: z.string().min(1, 'معرف الجهاز مطلوب'),
  deviceName: z.string().min(1, 'اسم الجهاز مطلوب').optional(),
  deviceType: z.enum(['android', 'ios', 'desktop'], {
    errorMap: () => ({
      message: 'نوع الجهاز يجب أن يكون: android, ios, أو desktop',
    }),
  }),
  fcmToken: z.string().min(10, 'رمز Firebase غير صحيح'),
});

const updateDeviceTokenSchema = z.object({
  fcmToken: z.string().min(10, 'رمز Firebase غير صحيح'),
});

type RegisterDeviceDto = z.infer<typeof registerDeviceSchema>;
type UpdateDeviceTokenDto = z.infer<typeof updateDeviceTokenSchema>;

/**
 * Device Response DTO
 */
class DeviceResponseDto {
  id: string = '';
  deviceId: string = '';
  deviceName?: string | null;
  deviceType: string = '';
  fcmToken?: string | null;
  isOnline: boolean = false;
  lastOnlineAt?: Date | null;
  lastSyncAt?: Date | null;
  createdAt: Date = new Date();
  updatedAt: Date = new Date();

  static fromEntity(device: any): DeviceResponseDto {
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

  static fromEntities(devices: any[]): DeviceResponseDto[] {
    return devices.map((device) => this.fromEntity(device));
  }
}

/**
 * Device Controller
 * Manages device registration and FCM token management
 */
export class DeviceController {
  /**
   * Register a new device with FCM token
   * POST /api/devices/register
   */
  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any)?.userId;
      if (!userId) {
        throw new ValidationException([{ field: 'user', message: 'User not authenticated' }]);
      }

      // Validate request body
      const validation = registerDeviceSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        );
      }

      const data: RegisterDeviceDto = validation.data;

      // Check if device already exists
      const existingDevice = await prisma.device.findUnique({
        where: { deviceId: data.deviceId },
      });

      if (existingDevice) {
        // Update existing device
        const updated = await prisma.device.update({
          where: { deviceId: data.deviceId },
          data: {
            deviceName: data.deviceName,
            deviceType: data.deviceType,
            fcmToken: data.fcmToken,
            lastSyncAt: new Date(),
          },
        });

        logger.info(`Device updated: ${data.deviceId} for user ${userId}`);

        return res.status(HTTP_STATUS.OK).json(
          ResponseDto.success(DeviceResponseDto.fromEntity(updated), 'Device updated successfully'),
        );
      }

      // Create new device
      const newDevice = await prisma.device.create({
        data: {
          deviceId: data.deviceId,
          deviceName: data.deviceName,
          deviceType: data.deviceType,
          fcmToken: data.fcmToken,
          lastSyncAt: new Date(),
        },
      });

      // Also update user's fcmToken and deviceId for quick access
      await prisma.user.update({
        where: { id: userId },
        data: {
          fcmToken: data.fcmToken,
          deviceId: data.deviceId,
        },
      });

      logger.info(`Device registered: ${data.deviceId} for user ${userId}`);

      res.status(HTTP_STATUS.CREATED).json(
        ResponseDto.success(
          DeviceResponseDto.fromEntity(newDevice),
          'Device registered successfully',
        ),
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * Update FCM token for a device
   * PUT /api/devices/:deviceId/token
   */
  updateToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any)?.userId;
      if (!userId) {
        throw new ValidationException([{ field: 'user', message: 'User not authenticated' }]);
      }

      const { deviceId } = req.params;

      // Validate request body
      const validation = updateDeviceTokenSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        );
      }

      const data: UpdateDeviceTokenDto = validation.data;

      // Find device
      const device = await prisma.device.findUnique({
        where: { deviceId },
      });

      if (!device) {
        throw new NotFoundException(`Device not found: ${deviceId}`);
      }

      // Update token
      const updated = await prisma.device.update({
        where: { deviceId },
        data: {
          fcmToken: data.fcmToken,
          lastSyncAt: new Date(),
        },
      });

      // Also update user's FCM token
      await prisma.user.update({
        where: { id: userId },
        data: { fcmToken: data.fcmToken },
      });

      logger.info(`Device token updated: ${deviceId}`);

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(
          DeviceResponseDto.fromEntity(updated),
          'Device token updated successfully',
        ),
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * Get all devices for current user
   * GET /api/devices
   */
  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any)?.userId;
      if (!userId) {
        throw new ValidationException([{ field: 'user', message: 'User not authenticated' }]);
      }

      const devices = await prisma.device.findMany({
        where: {
          // If device has userId relationship, use it
          // Otherwise, return all devices (for now, all devices are global)
        },
        orderBy: { lastSyncAt: 'desc' },
      });

      const responseDevices = DeviceResponseDto.fromEntities(devices);

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(
          {
            devices: responseDevices,
            total: responseDevices.length,
          },
          'Devices retrieved successfully',
        ),
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * Get device by ID
   * GET /api/devices/:deviceId
   */
  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { deviceId } = req.params;

      const device = await prisma.device.findUnique({
        where: { deviceId },
      });

      if (!device) {
        throw new NotFoundException(`Device not found: ${deviceId}`);
      }

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(
          DeviceResponseDto.fromEntity(device),
          'Device retrieved successfully',
        ),
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * Delete (deregister) a device
   * DELETE /api/devices/:deviceId
   */
  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { deviceId } = req.params;

      const device = await prisma.device.findUnique({
        where: { deviceId },
      });

      if (!device) {
        throw new NotFoundException(`Device not found: ${deviceId}`);
      }

      // Delete device
      await prisma.device.delete({
        where: { deviceId },
      });

      logger.info(`Device deleted: ${deviceId}`);

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success({ deviceId }, 'Device deleted successfully'),
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * Mark device as online/offline
   * POST /api/devices/:deviceId/sync
   */
  sync = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { deviceId } = req.params;

      const device = await prisma.device.findUnique({
        where: { deviceId },
      });

      if (!device) {
        throw new NotFoundException(`Device not found: ${deviceId}`);
      }

      // Update device status
      const updated = await prisma.device.update({
        where: { deviceId },
        data: {
          isOnline: true,
          lastOnlineAt: new Date(),
          lastSyncAt: new Date(),
        },
      });

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(
          DeviceResponseDto.fromEntity(updated),
          'Device synced successfully',
        ),
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * Error handler
   */
  private handleError = (error: any, next: NextFunction): void => {
    if (
      error instanceof ValidationException ||
      error instanceof NotFoundException
    ) {
      next(error);
    } else {
      logger.error('Device controller error:', error);
      next(error);
    }
  };
}

export const deviceController = new DeviceController();
