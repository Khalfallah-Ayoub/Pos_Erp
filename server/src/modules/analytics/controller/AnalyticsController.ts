import { Request, Response, NextFunction } from 'express';
import { HTTP_STATUS } from '../../../config/constants';
import { ResponseDto } from '../../../shared/dto';
import { ValidationException, NotFoundException } from '../../../shared/exceptions';
import { profitQuerySchema, dashboardQuerySchema } from '../dto/analytics.dto';
import { AnalyticsService } from '../service/AnalyticsService';

/**
 * Analytics Controller
 */
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  /**
   * GET /api/analytics/profit/daily - الأرباح اليومية
   */
  getDailyProfit = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const date = req.query.date ? new Date(req.query.date as string) : new Date();

      const profit = await this.analyticsService.getDailyProfit(date);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(profit));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/analytics/profit/monthly - الأرباح الشهرية
   */
  getMonthlyProfit = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const now = new Date();
      const year = req.query.year ? Number(req.query.year) : now.getFullYear();
      const month = req.query.month ? Number(req.query.month) : now.getMonth() + 1;

      const profit = await this.analyticsService.getMonthlyProfit(year, month);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(profit));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/analytics/profit/period - الأرباح لفترة معينة
   */
  getProfitByPeriod = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = profitQuerySchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const startDate = validation.data.startDate ? new Date(validation.data.startDate) : new Date();
      const endDate = validation.data.endDate ? new Date(validation.data.endDate) : new Date();

      // Validate date range
      if (endDate < startDate) {
        throw new ValidationException([
          { field: 'endDate', message: 'End date must be greater than or equal to start date' },
        ]);
      }

      const profit = await this.analyticsService.calculateProfit(startDate, endDate);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(profit));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/analytics/profit/product/:productId - أرباح المنتج
   */
  getProductProfit = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { productId } = req.params;

      // Validate product exists
      const product = await this.analyticsService.validateProductExists(productId);
      if (!product) {
        throw new NotFoundException('Product not found');
      }

      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : new Date();
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : new Date();

      // Validate date range
      if (endDate < startDate) {
        throw new ValidationException([
          { field: 'endDate', message: 'End date must be greater than or equal to start date' },
        ]);
      }

      const profit = await this.analyticsService.getProductProfit(productId, startDate, endDate);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(profit));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/analytics/kpi/today - KPI لليوم
   */
  getTodayKPI = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const kpi = await this.analyticsService.getTodayKPI();
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(kpi));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/analytics/kpi/month - KPI للشهر
   */
  getMonthKPI = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const kpi = await this.analyticsService.getMonthKPI();
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(kpi));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/analytics/kpi/period - KPI لفترة معينة
   */
  getKPIByPeriod = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : new Date();
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : new Date();

      // Validate date range
      if (endDate < startDate) {
        throw new ValidationException([
          { field: 'endDate', message: 'End date must be greater than or equal to start date' },
        ]);
      }

      const kpi = await this.analyticsService.getDashboardKPI(startDate, endDate);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(kpi));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/analytics/inventory/performance/:productId - أداء المنتج
   */
  getProductPerformance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { productId } = req.params;

      // Validate product exists
      const product = await this.analyticsService.validateProductExists(productId);
      if (!product) {
        throw new NotFoundException('Product not found');
      }

      const performance = await this.analyticsService.getInventoryPerformance(productId);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(performance));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/analytics/daily-summaries - الملخصات اليومية
   */
  getDailySummaries = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : new Date();
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : new Date();

      const summaries = await this.analyticsService.getDailySummaries(startDate, endDate);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(summaries));
    } catch (error) {
      next(error);
    }
  };
}
