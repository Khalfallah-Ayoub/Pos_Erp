import { Request, Response, NextFunction } from 'express';
import {
  ISaleService,
  ISale,
  ISaleStatistics,
  ISaleBalance,
} from '../interfaces';
import { IShiftService } from '../../shifts/interfaces';
import {
  createSaleSchema,
  updateSaleSchema,
  recordPaymentSchema,
  saleQuerySchema,
  saleByDateRangeSchema,
  saleSearchSchema,
} from '../dto';
import {
  SaleResponseDto,
  SaleWithItemsResponseDto,
  SaleStatisticsResponseDto,
  SaleBalanceResponseDto,
} from '../dto/response.dto';
import {
  ValidationException,
  NotFoundException,
  UnprocessableEntityException,
  UnauthorizedException,
} from '../../../shared/exceptions';
import { ResponseDto } from '../../../shared/dto';
import { HTTP_STATUS } from '../../../config/constants';

export class SaleController {
  constructor(
    private readonly saleService: ISaleService,
    private readonly shiftService: IShiftService,
  ) {}

  /**
   * CREATE - إنشاء مبيعة جديدة
   */
  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Extract userId from JWT token
      const userId = (req as any).user?.userId;
      if (!userId) {
        throw new UnauthorizedException('معرف المستخدم مطلوب');
      }

      const validation = createSaleSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      // Pass userId to service - service will validate shift exists
      const sale = await this.saleService.createSale(validation.data, userId);
      const response = SaleWithItemsResponseDto.fromEntity(sale);
      res.status(HTTP_STATUS.CREATED).json(
        ResponseDto.success(response, 'تم إنشاء المبيعة بنجاح')
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET ALL - الحصول على جميع المبيعات
   */
  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = saleQuerySchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const result = await this.saleService.getAllSales(validation.data);
      const response = SaleResponseDto.fromEntities(result.sales);
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.paginated(response, {
          page: validation.data.page,
          limit: validation.data.limit,
          total: result.total,
          totalPages: result.pagination.totalPages,
        })
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET BY ID - الحصول على مبيعة بالمعرف
   */
  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const sale = await this.saleService.getSaleById(id);

      if (!sale) {
        throw new NotFoundException('المبيعة غير موجودة');
      }

      const response = SaleWithItemsResponseDto.fromEntity(sale);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET BY INVOICE - الحصول على مبيعة برقم الفاتورة
   */
  getByInvoice = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { invoiceNumber } = req.params;
      const sale = await this.saleService.getSaleById(invoiceNumber);

      if (!sale) {
        throw new NotFoundException('الفاتورة غير موجودة');
      }

      const response = SaleWithItemsResponseDto.fromEntity(sale);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * UPDATE - تحديث مبيعة (الملاحظات فقط)
   */
  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const validation = updateSaleSchema.safeParse(req.body);

      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const sale = await this.saleService.updateSale(id, validation.data);
      const response = SaleResponseDto.fromEntity(sale);
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(response, 'تم تحديث المبيعة بنجاح')
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * CANCEL - إلغاء مبيعة
   */
  cancel = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      await this.saleService.cancelSale(id);

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(null, 'تم إلغاء المبيعة بنجاح')
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * SEARCH - البحث عن مبيعات
   */
  search = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = saleSearchSchema.safeParse(req.query);

      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const sales = await this.saleService.searchSales(
        validation.data.q,
        validation.data.limit
      );
      const response = SaleResponseDto.fromEntities(sales);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET BY CUSTOMER - المبيعات حسب العميل
   */
  getByCustomer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { customerId } = req.params;
      const validation = saleQuerySchema.safeParse(req.query);

      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const result = await this.saleService.getSalesByCustomer(customerId, validation.data);
      const response = SaleResponseDto.fromEntities(result.sales);
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.paginated(response, {
          page: validation.data.page,
          limit: validation.data.limit,
          total: result.total,
          totalPages: result.pagination.totalPages,
        })
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET BY DATE RANGE - المبيعات حسب التاريخ
   */
  getByDateRange = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = saleByDateRangeSchema.safeParse(req.query);

      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const result = await this.saleService.getSalesByDateRange(
        new Date(validation.data.startDate),
        new Date(validation.data.endDate),
        {
          page: validation.data.page,
          limit: validation.data.limit,
          sortBy: validation.data.sortBy,
          sortOrder: validation.data.sortOrder,
        }
      );
      const response = SaleResponseDto.fromEntities(result.sales);
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.paginated(response, {
          page: validation.data.page,
          limit: validation.data.limit,
          total: result.total,
          totalPages: result.pagination.totalPages,
        })
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET BY STATUS - المبيعات حسب الحالة
   */
  getByStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { status } = req.params;
      const validation = saleQuerySchema.safeParse(req.query);

      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const result = await this.saleService.getSalesByStatus(status, validation.data);
      const response = SaleResponseDto.fromEntities(result.sales);
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.paginated(response, {
          page: validation.data.page,
          limit: validation.data.limit,
          total: result.total,
          totalPages: result.pagination.totalPages,
        })
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET PENDING PAYMENT - المبيعات التي تحتاج دفع
   */
  getPendingPayment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = saleQuerySchema.safeParse(req.query);

      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const result = await this.saleService.getPendingPaymentSales(validation.data);
      const response = SaleResponseDto.fromEntities(result.sales);
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.paginated(response, {
          page: validation.data.page,
          limit: validation.data.limit,
          total: result.total,
          totalPages: result.pagination.totalPages,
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

      const sale = await this.saleService.recordPayment(id, validation.data);
      const response = SaleResponseDto.fromEntity(sale);
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(response, 'تم تسجيل الدفعة بنجاح')
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET BALANCE - الحصول على رصيد المبيعة
   */
  getBalance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const balance = await this.saleService.getBalance(id);
      const response = SaleBalanceResponseDto.fromEntity(balance);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET STATISTICS - إحصائيات المبيعات
   */
  getStatistics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { startDate, endDate } = req.query;

      const stats = await this.saleService.getStatistics(
        startDate ? new Date(startDate as string) : undefined,
        endDate ? new Date(endDate as string) : undefined
      );

      const response = SaleStatisticsResponseDto.fromEntity(stats);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET DAILY STATS - إحصائيات اليوم
   */
  getDailyStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { date } = req.query;
      const statsDate = date ? new Date(date as string) : new Date();

      const stats = await this.saleService.getDailyStats(statsDate);
      const response = SaleStatisticsResponseDto.fromEntity(stats);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * Error handler
   */
  private handleError(error: unknown, next: NextFunction): void {
    if (error instanceof ValidationException) {
      next(error);
    } else if (error instanceof NotFoundException) {
      next(error);
    } else if (error instanceof UnprocessableEntityException) {
      next(error);
    } else if (error instanceof Error) {
      if (error.name === 'SaleNotFoundError') {
        next(new NotFoundException(error.message));
      } else if (error.name === 'InvalidSaleDataError' || error.name === 'InvalidPaymentError') {
        next(new UnprocessableEntityException([
          {
            field: 'sale',
            message: error.message,
          },
        ]));
      } else if (error.name === 'ProductNotFoundError') {
        next(new NotFoundException(error.message));
      } else if (error.name === 'InsufficientStockError') {
        next(new UnprocessableEntityException([
          {
            field: 'stock',
            message: error.message,
          },
        ]));
      } else {
        next(error);
      }
    } else {
      next(error);
    }
  }
}

export { SaleController as default };
