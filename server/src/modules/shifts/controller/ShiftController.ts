import { Request, Response, NextFunction } from 'express';
import { HTTP_STATUS, ERROR_CODES } from '../../../config/constants';
import { ResponseDto } from '../../../shared/dto/ResponseDto';
import { ForbiddenException } from '../../../shared/exceptions';
import {
  openShiftSchema,
  closeShiftSchema,
  reconcileShiftSchema,
  reopenShiftSchema,
  queryShiftSchema,
} from '../dto';
import { ShiftResponseDto } from '../dto/response.dto';
import { IShiftService } from '../interfaces';
import { IReportService } from '../../reports/interfaces/IReport';

/**
 * Shift Controller - HTTP Request Handlers
 */
export class ShiftController {
  constructor(
    private readonly service: IShiftService,
    private readonly reportService?: IReportService
  ) {}

  /**
   * ① POST /api/shifts - Open new shift
   */
  openShift = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = openShiftSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(HTTP_STATUS.BAD_REQUEST).json(
          ResponseDto.error(ERROR_CODES.VALIDATION_ERROR, 'بيانات غير صالحة'),
        );
        return;
      }

      const userId = req.user?.userId;
      if (!userId) {
        res.status(HTTP_STATUS.UNAUTHORIZED).json(
          ResponseDto.error(ERROR_CODES.AUTHENTICATION_ERROR, 'غير مصرح'),
        );
        return;
      }

      const shift = await this.service.openShift(validation.data, userId);
      const response = ShiftResponseDto.fromEntity(shift);

      res.status(HTTP_STATUS.CREATED).json(
        ResponseDto.success(response, 'تم فتح الوردية بنجاح'),
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * ② GET /api/shifts/current - Get current active shift
   */
  getCurrentShift = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(HTTP_STATUS.UNAUTHORIZED).json(
          ResponseDto.error(ERROR_CODES.AUTHENTICATION_ERROR, 'غير مصرح'),
        );
        return;
      }

      const shift = await this.service.getCurrentShift(userId);

      if (!shift) {
        res.status(HTTP_STATUS.NOT_FOUND).json(
          ResponseDto.error(ERROR_CODES.NOT_FOUND_ERROR, 'لا يوجد وردية مفتوحة حالياً'),
        );
        return;
      }

      const response = ShiftResponseDto.currentShift(shift);
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(response),
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * ③ GET /api/shifts/:id - Get shift by ID
   */
  getShiftById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const shift = await this.service.getShiftById(id);

      if (!shift) {
        res.status(HTTP_STATUS.NOT_FOUND).json(
          ResponseDto.error(ERROR_CODES.NOT_FOUND_ERROR, 'الوردية غير موجودة'),
        );
        return;
      }

      const response = ShiftResponseDto.fromEntity(shift);
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(response),
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * ④ GET /api/shifts - Get all shifts with filters
   */
  getAllShifts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Parse and coerce query parameters
      const queryParams = {
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 10,
        status: req.query.status as any,
        userId: req.query.userId as string | undefined,
        sortBy: (req.query.sortBy as string) || 'openedAt',
        sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc',
      };

      const validation = queryShiftSchema.safeParse(queryParams);
      if (!validation.success) {
        res.status(HTTP_STATUS.BAD_REQUEST).json(
          ResponseDto.error(ERROR_CODES.VALIDATION_ERROR, 'بيانات استعلام غير صالحة'),
        );
        return;
      }

      const result = await this.service.getAllShifts(validation.data);

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success({
          shifts: ShiftResponseDto.fromEntities(result.shifts),
          pagination: {
            page: validation.data.page,
            limit: validation.data.limit,
            total: result.total,
            totalPages: Math.ceil(result.total / (validation.data.limit || 10)),
          },
        }),
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * ⑤ POST /api/shifts/:id/close - Close shift
   */
  closeShift = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(HTTP_STATUS.UNAUTHORIZED).json(
          ResponseDto.error(ERROR_CODES.AUTHENTICATION_ERROR, 'غير مصرح'),
        );
        return;
      }

      const validation = closeShiftSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(HTTP_STATUS.BAD_REQUEST).json(
          ResponseDto.error(ERROR_CODES.VALIDATION_ERROR, 'بيانات غير صالحة'),
        );
        return;
      }

      const shift = await this.service.closeShift(id, validation.data, userId);
      const response = ShiftResponseDto.closedSummary(shift);

      // Populate daily summary (non-blocking)
      if (this.reportService && shift.closedAt) {
        this.reportService.populateDailySummary(shift.closedAt).catch(err => {
          console.error('Failed to populate daily summary:', err);
        });
      }

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(response, 'تم إغلاق الوردية بنجاح'),
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * ⑥ POST /api/shifts/:id/reconcile - Reconcile (Admin approval)
   */
  reconcileShift = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;
      const userRole = req.user?.role;

      if (!userId) {
        res.status(HTTP_STATUS.UNAUTHORIZED).json(
          ResponseDto.error(ERROR_CODES.AUTHENTICATION_ERROR, 'غير مصرح'),
        );
        return;
      }

      // Check permission (Admin only)
      if (userRole !== 'ADMIN') {
        throw new ForbiddenException('ليس لديك صلاحية لهذه العملية');
      }

      const validation = reconcileShiftSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(HTTP_STATUS.BAD_REQUEST).json(
          ResponseDto.error(ERROR_CODES.VALIDATION_ERROR, 'بيانات غير صالحة'),
        );
        return;
      }

      const shift = await this.service.reconcileShift(id, validation.data, userId);
      const response = ShiftResponseDto.fromEntity(shift);

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(response, 'تم توثيق الوردية بنجاح'),
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * ⑦ POST /api/shifts/:id/reopen - Reopen shift
   */
  reopenShift = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;
      const userRole = req.user?.role;

      if (!userId) {
        res.status(HTTP_STATUS.UNAUTHORIZED).json(
          ResponseDto.error(ERROR_CODES.AUTHENTICATION_ERROR, 'غير مصرح'),
        );
        return;
      }

      // Check permission (Admin only)
      if (userRole !== 'ADMIN') {
        throw new ForbiddenException('ليس لديك صلاحية لهذه العملية');
      }

      const validation = reopenShiftSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(HTTP_STATUS.BAD_REQUEST).json(
          ResponseDto.error(ERROR_CODES.VALIDATION_ERROR, 'بيانات غير صالحة'),
        );
        return;
      }

      const shift = await this.service.reopenShift(id, validation.data, userId);
      const response = ShiftResponseDto.fromEntity(shift);

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(response, 'تم استرجاع الوردية بنجاح'),
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * ⑧ GET /api/shifts/:id/summary - Get shift summary
   */
  getShiftSummary = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      const summary = await this.service.getShiftSummary(id);

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(summary),
      );
    } catch (error) {
      next(error);
    }
  };
}
