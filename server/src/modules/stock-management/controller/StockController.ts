import { Request, Response, NextFunction } from 'express';
import { HTTP_STATUS } from '../../../config/constants';
import { ResponseDto } from '../../../shared/dto';
import { ValidationException, NotFoundException } from '../../../shared/exceptions';
import { UnprocessableEntityException } from '../../../shared/exceptions/UnprocessableEntityException';
import {
  addStockSchema,
  removeStockSchema,
  adjustStockSchema,
  transferStockSchema,
  stockQuerySchema,
  movementQuerySchema,
} from '../dto';
import { StockBalanceResponseDto, StockMovementResponseDto, StockAlertResponseDto } from '../dto/response.dto';
import { StockService, ProductNotFoundError, InsufficientStockError, InvalidQuantityError } from '../service';

/**
 * Stock Controller - معالجة الطلبات
 */
export class StockController {
  constructor(private readonly stockService: StockService) {}

  /**
   * POST /api/stock/:productId/add - إضافة مخزون
   */
  add = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = addStockSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const { productId } = req.params;
      const userId = (req as any).userId;

      const movement = await this.stockService.addStock(
        productId,
        validation.data.quantity,
        validation.data.reason,
        validation.data.reference,
        validation.data.notes,
        userId
      );

      const response = new StockMovementResponseDto(movement);
      res.status(HTTP_STATUS.CREATED).json(ResponseDto.success(response, 'تم إضافة المخزون بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/stock/:productId/remove - إنقاص مخزون
   */
  remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = removeStockSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const { productId } = req.params;
      const userId = (req as any).userId;

      const movement = await this.stockService.removeStock(
        productId,
        validation.data.quantity,
        validation.data.reason,
        validation.data.reference,
        validation.data.notes,
        userId
      );

      const response = new StockMovementResponseDto(movement);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'تم إنقاص المخزون بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/stock/:productId/adjust - تصحيح المخزون
   */
  adjust = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = adjustStockSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const { productId } = req.params;
      const userId = (req as any).userId;

      const movement = await this.stockService.adjustStock(
        productId,
        validation.data.newQuantity,
        validation.data.reason,
        validation.data.notes,
        userId
      );

      const response = new StockMovementResponseDto(movement);
      res.status(HTTP_STATUS.CREATED).json(ResponseDto.success(response, 'تم تصحيح المخزون بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/stock/transfer - نقل المخزون
   */
  transfer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = transferStockSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const { productId: fromProductId } = req.params;
      const userId = (req as any).userId;

      await this.stockService.transferStock(
        fromProductId,
        validation.data.toProductId,
        validation.data.quantity,
        validation.data.reason,
        userId
      );

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(null, 'تم نقل المخزون بنجاح'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/stock/:productId/balance - رصيد منتج
   */
  getBalance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { productId } = req.params;

      const balance = await this.stockService.getBalance(productId);
      const response = new StockBalanceResponseDto(balance);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/stock/balances - جميع الأرصدة
   */
  getBalances = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = stockQuerySchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const { balances, total, pagination } = await this.stockService.getBalances(validation.data as any);
      const response = StockBalanceResponseDto.fromEntities(balances);

      res.status(HTTP_STATUS.OK).json(ResponseDto.paginated(response, pagination));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/stock/valuation - قيمة المخزون
   */
  getValuation = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const valuation = await this.stockService.getValuation();
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(valuation));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/stock/summary - ملخص المخزون
   */
  getSummary = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const summary = await this.stockService.getSummary();
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(summary));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/stock/low-stock - المنتجات ذات المخزون المنخفض
   */
  getLowStock = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const limit = req.query.limit ? Number(req.query.limit) : 20;
      const products = await this.stockService.getLowStockProducts(limit);
      const response = StockBalanceResponseDto.fromEntities(products);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/stock/overstock - الإفراط في المخزون
   */
  getOverstock = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const limit = req.query.limit ? Number(req.query.limit) : 20;
      const products = await this.stockService.getOverstockProducts(limit);
      const response = StockBalanceResponseDto.fromEntities(products);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/stock/:productId/movements - حركات المنتج
   */
  getMovements = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = movementQuerySchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const { productId } = req.params;
      const queryData = validation.data as any;

      // Check if product exists
      await this.stockService.getBalance(productId);

      const { movements, total, pagination } = await this.stockService.getMovements({
        ...queryData,
        productId,
        startDate: queryData.startDate ? new Date(queryData.startDate) : undefined,
        endDate: queryData.endDate ? new Date(queryData.endDate) : undefined,
      });

      const response = StockMovementResponseDto.fromEntities(movements);
      res.status(HTTP_STATUS.OK).json(ResponseDto.paginated(response, pagination));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/stock/:productId/balance-history - سجل التوازن
   */
  getBalanceHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { productId } = req.params;

      const history = await this.stockService.getBalanceHistory(productId);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(history));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/stock/alerts/critical - التنبيهات الحرجة
   */
  getCriticalAlerts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const alerts = await this.stockService.getCriticalAlerts();
      const response = StockAlertResponseDto.fromEntities(alerts);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/stock/alerts/warning - تنبيهات التحذير
   */
  getWarningAlerts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const alerts = await this.stockService.getWarningAlerts();
      const response = StockAlertResponseDto.fromEntities(alerts);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * معالجة الأخطاء
   */
  private handleError(error: unknown, next: NextFunction): void {
    if (error instanceof ValidationException) {
      return next(error);
    }

    if (error instanceof ProductNotFoundError) {
      return next(new NotFoundException(error.message));
    }

    if (error instanceof InsufficientStockError) {
      return next(new UnprocessableEntityException(error.message));
    }

    if (error instanceof InvalidQuantityError) {
      return next(new UnprocessableEntityException(error.message));
    }

    // Handle Prisma NotFoundError
    if (error instanceof Error && error.name === 'PrismaClientKnownRequestError') {
      const err = error as any;
      if (err.code === 'P2025') {
        return next(new NotFoundException('Product not found'));
      }
    }

    // Handle generic Prisma NotFoundError
    if (error instanceof Error && error.message.includes('No Product found')) {
      return next(new NotFoundException('Product not found'));
    }

    next(error);
  }
}
