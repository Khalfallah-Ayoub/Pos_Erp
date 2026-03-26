import { Request, Response, NextFunction } from 'express';
import { HTTP_STATUS } from '../../../config/constants';
import { ResponseDto } from '../../../shared/dto';
import { ValidationException, NotFoundException } from '../../../shared/exceptions';
import { IReportService } from '../interfaces/IReport';
import {
  dateRangeSchema,
  dailyFinancialSchema,
  monthlyFinancialSchema,
  dashboardPeriodSchema,
  weeklyComparisonByDateSchema,
  yearOverYearTwoYearSchema,
} from '../dto/report.dto';
import { FinancialReportResponseDto } from '../dto/response.dto';

/**
 * Report Controller
 * HTTP handlers for all reporting endpoints
 */
export class ReportController {
  constructor(private readonly reportService: IReportService) {}

  // ============================================================
  // FINANCIAL REPORTS
  // ============================================================

  /**
   * GET /api/reports/financial/daily?date=YYYY-MM-DD
   */
  getDailyFinancial = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dailyFinancialSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const date = validation.data.date as Date;
      const report = await this.reportService.getDailyFinancial(date);
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/reports/financial/monthly?year=2026&month=3
   */
  getMonthlyFinancial = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = { data: { year: Number(req.query.year), month: Number(req.query.month) } };

      if (!validation.data.year || !validation.data.month || validation.data.month < 1 || validation.data.month > 12) {
        throw new ValidationException([
          { field: 'month', message: 'Month must be between 1 and 12' },
        ]);
      }

      const report = await this.reportService.getMonthlyFinancial(validation.data.year, validation.data.month);
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/reports/financial/period?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
   */
  getPeriodFinancial = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dateRangeSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const startDate = validation.data.startDate as Date;
      const endDate = validation.data.endDate as Date;
      const report = await this.reportService.getPeriodFinancial(startDate, endDate);
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/reports/financial/p-and-l?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
   */
  getProfitLoss = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dateRangeSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const startDate = validation.data.startDate as Date;
      const endDate = validation.data.endDate as Date;
      const report = await this.reportService.getProfitLoss(startDate, endDate);
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/reports/financial/cash-flow?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
   */
  getCashFlow = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dateRangeSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const startDate = validation.data.startDate as Date;
      const endDate = validation.data.endDate as Date;
      const report = await this.reportService.getCashFlow(startDate, endDate);
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/reports/financial/expenses?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
   */
  getExpenseBreakdown = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dateRangeSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const startDate = validation.data.startDate as Date;
      const endDate = validation.data.endDate as Date;
      const report = await this.reportService.getExpenseBreakdown(startDate, endDate);
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/reports/financial/revenue?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
   */
  getRevenueBreakdown = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dateRangeSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const startDate = validation.data.startDate as Date;
      const endDate = validation.data.endDate as Date;
      const report = await this.reportService.getRevenueBreakdown(startDate, endDate);
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  // ============================================================
  // PERFORMANCE REPORTS
  // ============================================================

  /**
   * GET /api/reports/performance/sales?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
   */
  getSalesPerformance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dateRangeSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const startDate = validation.data.startDate as Date;
      const endDate = validation.data.endDate as Date;
      const report = await this.reportService.getSalesPerformance(startDate, endDate);
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  getProductPerformance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dateRangeSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path?.join('.') || 'unknown',
            message: e.message,
          }))
        );
      }
      const startDate = validation.data.startDate as Date;
      const endDate = validation.data.endDate as Date;
      const report = await this.reportService.getProductPerformance(startDate, endDate);
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  getCategoryPerformance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dateRangeSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path?.join('.') || 'unknown',
            message: e.message,
          }))
        );
      }
      const startDate = validation.data.startDate as Date;
      const endDate = validation.data.endDate as Date;
      const report = await this.reportService.getCategoryPerformance(startDate, endDate);
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  getEmployeePerformance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const report = await this.reportService.getEmployeePerformance();
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  getCustomerPerformance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const report = await this.reportService.getCustomerPerformance();
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  getShiftPerformance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dateRangeSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path?.join('.') || 'unknown',
            message: e.message,
          }))
        );
      }
      const startDate = validation.data.startDate as Date;
      const endDate = validation.data.endDate as Date;
      const report = await this.reportService.getShiftPerformance(startDate, endDate);
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  getReturnRate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dateRangeSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path?.join('.') || 'unknown',
            message: e.message,
          }))
        );
      }
      const startDate = validation.data.startDate as Date;
      const endDate = validation.data.endDate as Date;
      const report = await this.reportService.getReturnRate(startDate, endDate);
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  getInventoryMovement = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dateRangeSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path?.join('.') || 'unknown',
            message: e.message,
          }))
        );
      }
      const startDate = validation.data.startDate as Date;
      const endDate = validation.data.endDate as Date;
      const report = await this.reportService.getInventoryMovement(startDate, endDate);
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  getDiscountPromotion = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dateRangeSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path?.join('.') || 'unknown',
            message: e.message,
          }))
        );
      }
      const startDate = validation.data.startDate as Date;
      const endDate = validation.data.endDate as Date;
      const report = await this.reportService.getDiscountPromotion(startDate, endDate);
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  getDebtCollection = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const report = await this.reportService.getDebtCollection();
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  // ============================================================
  // DASHBOARDS
  // ============================================================

  /**
   * GET /api/reports/dashboards/executive?period=today|week|month|year
   */
  getExecutiveDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dashboardPeriodSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const dashboard = await this.reportService.getExecutiveDashboard(validation.data.period);
      const cleaned = FinancialReportResponseDto.cleanDecimals(dashboard);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/reports/dashboards/sales?period=today|week|month|year
   */
  getSalesDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dashboardPeriodSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const dashboard = await this.reportService.getSalesDashboard(validation.data.period);
      const cleaned = FinancialReportResponseDto.cleanDecimals(dashboard);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/reports/dashboards/financial?period=today|week|month|year
   */
  getFinancialDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dashboardPeriodSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const dashboard = await this.reportService.getFinancialDashboard(validation.data.period);
      const cleaned = FinancialReportResponseDto.cleanDecimals(dashboard);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/reports/dashboards/trends?days=30
   */
  getTrendDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const days = Math.min(Math.max(parseInt(req.query.days as string) || 30, 1), 365);
      const dashboard = await this.reportService.getTrendDashboard(days);
      const cleaned = FinancialReportResponseDto.cleanDecimals(dashboard);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  getInventoryDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dashboardPeriodSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path?.join('.') || 'unknown',
            message: e.message,
          }))
        );
      }
      const dashboard = await this.reportService.getInventoryDashboard(validation.data.period);
      const cleaned = FinancialReportResponseDto.cleanDecimals(dashboard);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  getEmployeeDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dashboardPeriodSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path?.join('.') || 'unknown',
            message: e.message,
          }))
        );
      }
      const dashboard = await this.reportService.getEmployeeDashboard(validation.data.period);
      const cleaned = FinancialReportResponseDto.cleanDecimals(dashboard);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  getCustomerDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = dashboardPeriodSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path?.join('.') || 'unknown',
            message: e.message,
          }))
        );
      }
      const dashboard = await this.reportService.getCustomerDashboard(validation.data.period);
      const cleaned = FinancialReportResponseDto.cleanDecimals(dashboard);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  getHealthDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dashboard = await this.reportService.getHealthDashboard();
      const cleaned = FinancialReportResponseDto.cleanDecimals(dashboard);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  // ============================================================
  // COMPARISON REPORTS
  // ============================================================

  compareDailyPeriods = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { date1, date2 } = req.query;
      if (!date1 || !date2) throw new ValidationException([{ field: 'dates', message: 'date1 and date2 required' }]);
      const report = await this.reportService.compareDailyPeriods(new Date(date1 as string), new Date(date2 as string));
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  compareWeeklyPeriods = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = weeklyComparisonByDateSchema.safeParse({
        startDate1: req.query.startDate1,
        endDate1: req.query.endDate1,
        startDate2: req.query.startDate2,
        endDate2: req.query.endDate2,
      });

      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const startDate1 = validation.data.startDate1 as Date;
      const endDate1 = validation.data.endDate1 as Date;
      const startDate2 = validation.data.startDate2 as Date;
      const endDate2 = validation.data.endDate2 as Date;

      const report = await this.reportService.compareWeeklyByDateRange(
        startDate1,
        endDate1,
        startDate2,
        endDate2
      );
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  compareMonthlyPeriods = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { month1, year1, month2, year2 } = req.query;
      if (!month1 || !year1 || !month2 || !year2) throw new ValidationException([{ field: 'params', message: 'month1, year1, month2, year2 required' }]);
      const report = await this.reportService.compareMonthly(parseInt(month1 as string), parseInt(year1 as string), parseInt(month2 as string), parseInt(year2 as string));
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  compareYearOverYear = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = yearOverYearTwoYearSchema.safeParse({
        year1: req.query.year1 ? parseInt(req.query.year1 as string) : undefined,
        year2: req.query.year2 ? parseInt(req.query.year2 as string) : undefined,
      });

      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const report = await this.reportService.compareYearOverYear(
        validation.data.year1,
        validation.data.year2
      );
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };

  compareCustomPeriods = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { startDate1, endDate1, startDate2, endDate2 } = req.query;
      if (!startDate1 || !endDate1 || !startDate2 || !endDate2) throw new ValidationException([{ field: 'dates', message: 'All date parameters required' }]);
      const report = await this.reportService.compareCustomPeriods(
        new Date(startDate1 as string),
        new Date(endDate1 as string),
        new Date(startDate2 as string),
        new Date(endDate2 as string)
      );
      const cleaned = FinancialReportResponseDto.cleanDecimals(report);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(cleaned));
    } catch (error) {
      next(error);
    }
  };
}
