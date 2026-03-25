import { Request, Response, NextFunction } from 'express';
import {
  createDebtSchema,
  updateDebtSchema,
  recordPaymentSchema,
  debtQuerySchema,
  dateRangeSchema,
} from '../dto';
import {
  DebtResponseDto,
  DebtWithPaymentsResponseDto,
  DebtStatisticsResponseDto,
  AgingReportResponseDto,
} from '../dto/response.dto';
import {
  ValidationException,
  NotFoundException,
  UnprocessableEntityException,
} from '../../../shared/exceptions';
import { ResponseDto } from '../../../shared/dto';
import { HTTP_STATUS } from '../../../config/constants';
import { IDebtService } from '../interfaces';
import {
  DebtNotFoundError,
  CustomerNotFoundError,
  InvalidPaymentAmountError,
  DebtAlreadyPaidError,
  InvalidDueDateError,
} from '../service';

export class DebtController {
  constructor(private readonly debtService: IDebtService) {}

  /**
   * CREATE - إنشاء دين جديد
   */
  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = createDebtSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const data = {
        ...validation.data,
        dueDate: validation.data.dueDate ? new Date(validation.data.dueDate) : undefined,
      };

      const debt = await this.debtService.createDebt(data);
      const response = DebtWithPaymentsResponseDto.fromEntity(debt);
      res.status(HTTP_STATUS.CREATED).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET ALL - الحصول على جميع الديون مع التصفيح والترتيب
   */
  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = debtQuerySchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const result = await this.debtService.getAllDebts(validation.data);
      const response = DebtResponseDto.fromEntities(result.debts);

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.paginated(response, {
          page: validation.data.page,
          limit: validation.data.limit,
          total: result.total,
          totalPages: Math.ceil(result.total / validation.data.limit),
        })
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET BY ID - الحصول على دين محدد مع الدفعات
   */
  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const debt = await this.debtService.getDebtById(id);
      const response = DebtWithPaymentsResponseDto.fromEntity(debt);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      if (error instanceof DebtNotFoundError) {
        return next(new NotFoundException(error.message));
      }
      this.handleError(error, next);
    }
  };

  /**
   * UPDATE - تحديث معلومات الدين (تاريخ الاستحقاق والملاحظات فقط)
   */
  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const validation = updateDebtSchema.safeParse(req.body);

      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const data = {
        ...validation.data,
        dueDate: validation.data.dueDate ? new Date(validation.data.dueDate) : undefined,
      };

      const debt = await this.debtService.updateDebt(id, data);
      const response = DebtWithPaymentsResponseDto.fromEntity(debt);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      if (error instanceof DebtNotFoundError) {
        return next(new NotFoundException(error.message));
      }
      if (error instanceof InvalidDueDateError) {
        return next(new UnprocessableEntityException(error.message));
      }
      this.handleError(error, next);
    }
  };

  /**
   * DELETE - حذف دين (soft delete)
   */
  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const debt = await this.debtService.deleteDebt(id);
      const response = DebtResponseDto.fromEntity(debt);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      if (error instanceof DebtNotFoundError) {
        return next(new NotFoundException(error.message));
      }
      this.handleError(error, next);
    }
  };

  /**
   * RESTORE - استعادة دين محذوف
   */
  restore = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const debt = await this.debtService.restoreDebt(id);
      const response = DebtWithPaymentsResponseDto.fromEntity(debt);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      if (error instanceof DebtNotFoundError) {
        return next(new NotFoundException(error.message));
      }
      this.handleError(error, next);
    }
  };

  /**
   * GET BY CUSTOMER - الحصول على ديون عميل محدد
   */
  getByCustomer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { customerId } = req.params;
      const validation = debtQuerySchema.safeParse(req.query);

      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const result = await this.debtService.getDebtsByCustomer(customerId, validation.data);
      const response = DebtResponseDto.fromEntities(result.debts);

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.paginated(response, {
          page: validation.data.page,
          limit: validation.data.limit,
          total: result.total,
          totalPages: Math.ceil(result.total / validation.data.limit),
        })
      );
    } catch (error) {
      if (error instanceof CustomerNotFoundError) {
        return next(new NotFoundException(error.message));
      }
      this.handleError(error, next);
    }
  };

  /**
   * GET BY STATUS - الحصول على ديون حسب الحالة
   */
  getByStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { status } = req.params;
      const validation = debtQuerySchema.safeParse(req.query);

      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const result = await this.debtService.getDebtsByStatus(status, validation.data);
      const response = DebtResponseDto.fromEntities(result.debts);

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.paginated(response, {
          page: validation.data.page,
          limit: validation.data.limit,
          total: result.total,
          totalPages: Math.ceil(result.total / validation.data.limit),
        })
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET OVERDUE - الحصول على الديون المتأخرة
   */
  getOverdue = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = debtQuerySchema.safeParse(req.query);

      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const result = await this.debtService.getOverdueDebts(validation.data);
      const response = DebtResponseDto.fromEntities(result.debts);

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.paginated(response, {
          page: validation.data.page,
          limit: validation.data.limit,
          total: result.total,
          totalPages: Math.ceil(result.total / validation.data.limit),
        })
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * SEARCH - البحث عن ديون
   */
  search = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { q } = req.query;

      if (!q || typeof q !== 'string') {
        throw new ValidationException([{ field: 'q', message: 'نص البحث مطلوب' }]);
      }

      const validation = debtQuerySchema.safeParse({ ...req.query, page: parseInt(req.query.page as string) || 1 });

      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const result = await this.debtService.searchDebts(q, validation.data);
      const response = DebtResponseDto.fromEntities(result.debts);

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.paginated(response, {
          page: validation.data.page,
          limit: validation.data.limit,
          total: result.total,
          totalPages: Math.ceil(result.total / validation.data.limit),
        })
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * RECORD PAYMENT - تسجيل دفعة
   */
  recordPayment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const validation = recordPaymentSchema.safeParse(req.body);

      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const debt = await this.debtService.recordPayment(id, validation.data);
      const response = DebtWithPaymentsResponseDto.fromEntity(debt);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      if (error instanceof DebtNotFoundError) {
        return next(new NotFoundException(error.message));
      }
      if (
        error instanceof InvalidPaymentAmountError ||
        error instanceof DebtAlreadyPaidError
      ) {
        return next(new UnprocessableEntityException(error.message));
      }
      this.handleError(error, next);
    }
  };

  /**
   * GET STATISTICS - الحصول على إحصائيات الديون
   */
  getStatistics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const stats = await this.debtService.getStatistics();
      const response = DebtStatisticsResponseDto.fromEntity(stats);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET AGING REPORT - تقرير الآجال/التقادم
   */
  getAgingReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { customerId } = req.query;

      const reports = await this.debtService.getAgingReport(
        customerId ? (customerId as string) : undefined
      );
      const response = AgingReportResponseDto.fromEntities(reports);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      if (error instanceof CustomerNotFoundError) {
        return next(new NotFoundException(error.message));
      }
      this.handleError(error, next);
    }
  };

  /**
   * Error handler
   */
  private handleError(error: any, next: NextFunction): void {
    const errorName = error.name || error.constructor.name;

    if (error.name === 'ValidationException') {
      return next(error);
    }

    // Handle custom domain errors
    if (errorName === 'DebtNotFoundError') {
      return next(new NotFoundException(error.message));
    }
    if (errorName === 'CustomerNotFoundError') {
      return next(new ValidationException([{
        field: 'customerId',
        message: error.message,
      }]));
    }
    if (errorName === 'InvalidPaymentAmountError') {
      return next(new UnprocessableEntityException(error.message));
    }
    if (errorName === 'InvalidDueDateError') {
      return next(new UnprocessableEntityException(error.message));
    }
    if (errorName === 'DebtAlreadyPaidError') {
      return next(new UnprocessableEntityException(error.message));
    }

    // Generic error
    next(new Error(error.message || 'حدث خطأ غير متوقع'));
  }
}
