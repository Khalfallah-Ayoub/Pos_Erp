import { Request, Response, NextFunction } from 'express';
import { ExpenseService } from '../service';
import { IShiftService } from '../../shifts/interfaces';
import {
  createExpenseSchema,
  updateExpenseSchema,
  markAsPaidSchema,
  cancelExpenseSchema,
  querySchema,
  dateRangeSchema,
} from '../dto';
import { ExpenseResponseDto, ExpenseStatsResponseDto } from '../dto/response.dto';
import { ResponseDto } from '../../../shared/dto/ResponseDto';
import { HTTP_STATUS, ERROR_CODES } from '../../../config/constants';

/**
 * Expense Controller - HTTP Handling Layer
 */
export class ExpenseController {
  constructor(
    private readonly service: ExpenseService,
    private readonly shiftService: IShiftService,
  ) {}

  /**
   * Create new expense
   * POST /api/expenses
   * Auto-links to current open shift if one exists
   */
  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = createExpenseSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(HTTP_STATUS.BAD_REQUEST).json(
          ResponseDto.error(ERROR_CODES.VALIDATION_ERROR, 'بيانات غير صالحة', validation.error.errors)
        );
        return;
      }

      const userId = (req as any).user?.userId;

      // Auto-link to current shift if one exists and no shiftId provided
      let shiftId = validation.data.shiftId;
      if (!shiftId && userId) {
        const currentShift = await this.shiftService.getCurrentShift(userId);
        if (currentShift) {
          shiftId = currentShift.id;
        }
      }

      const data = {
        ...validation.data,
        shiftId,  // Use auto-linked or provided shiftId (may be null if no shift)
        createdById: userId,
      };

      const expense = await this.service.createExpense(data);
      res.status(HTTP_STATUS.CREATED).json(
        ResponseDto.success(ExpenseResponseDto.fromEntity(expense), 'تم إنشاء المصروف بنجاح')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get all expenses
   * GET /api/expenses
   */
  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const queryData = {
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 10,
        sortBy: req.query.sortBy as string | undefined,
        sortOrder: (req.query.sortOrder as 'asc' | 'desc' | undefined),
      };

      const validation = querySchema.safeParse(queryData);
      if (!validation.success) {
        res.status(HTTP_STATUS.BAD_REQUEST).json(
          ResponseDto.error(ERROR_CODES.VALIDATION_ERROR, 'بيانات استعلام غير صالحة')
        );
        return;
      }

      const { expenses, total } = await this.service.getAllExpenses(validation.data);

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success({
          data: ExpenseResponseDto.fromMultiple(expenses),
          pagination: {
            page: validation.data.page,
            limit: validation.data.limit,
            total,
            totalPages: Math.ceil(total / (validation.data.limit || 10)),
          },
        })
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get expense by ID
   * GET /api/expenses/:id
   */
  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const expense = await this.service.getExpenseById(req.params.id);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(ExpenseResponseDto.fromEntity(expense)));
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update expense
   * PUT /api/expenses/:id
   */
  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = updateExpenseSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(HTTP_STATUS.BAD_REQUEST).json(
          ResponseDto.error(ERROR_CODES.VALIDATION_ERROR, 'بيانات غير صالحة')
        );
        return;
      }

      const expense = await this.service.updateExpense(req.params.id, validation.data);
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(ExpenseResponseDto.fromEntity(expense), 'تم تحديث المصروف بنجاح')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * Mark expense as paid
   * POST /api/expenses/:id/mark-paid
   */
  markAsPaid = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const expense = await this.service.markAsPaid(req.params.id);
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(ExpenseResponseDto.fromEntity(expense), 'تم تحديث حالة المصروف إلى مدفوع')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * Cancel expense
   * POST /api/expenses/:id/cancel
   */
  cancel = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validation = cancelExpenseSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(HTTP_STATUS.BAD_REQUEST).json(
          ResponseDto.error(ERROR_CODES.VALIDATION_ERROR, 'بيانات غير صالحة')
        );
        return;
      }

      const expense = await this.service.cancelExpense(req.params.id);
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(ExpenseResponseDto.fromEntity(expense), 'تم إلغاء المصروف بنجاح')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * Delete expense
   * DELETE /api/expenses/:id
   */
  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.service.deleteExpense(req.params.id);
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(null, 'تم حذف المصروف بنجاح')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get expenses by category
   * GET /api/expenses/category/:category
   */
  getByCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const queryData = {
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 10,
        sortBy: req.query.sortBy as string | undefined,
        sortOrder: (req.query.sortOrder as 'asc' | 'desc' | undefined),
      };

      const validation = querySchema.safeParse(queryData);
      if (!validation.success) {
        res.status(HTTP_STATUS.BAD_REQUEST).json(
          ResponseDto.error(ERROR_CODES.VALIDATION_ERROR, 'بيانات استعلام غير صالحة')
        );
        return;
      }

      const { expenses, total } = await this.service.getExpensesByCategory(req.params.category as any, validation.data);

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success({
          data: ExpenseResponseDto.fromMultiple(expenses),
          pagination: {
            page: validation.data.page,
            limit: validation.data.limit,
            total,
            totalPages: Math.ceil(total / (validation.data.limit || 10)),
          },
        })
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get expenses by status
   * GET /api/expenses/status/:status
   */
  getByStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const queryData = {
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 10,
        sortBy: req.query.sortBy as string | undefined,
        sortOrder: (req.query.sortOrder as 'asc' | 'desc' | undefined),
      };

      const validation = querySchema.safeParse(queryData);
      if (!validation.success) {
        res.status(HTTP_STATUS.BAD_REQUEST).json(
          ResponseDto.error(ERROR_CODES.VALIDATION_ERROR, 'بيانات استعلام غير صالحة')
        );
        return;
      }

      const { expenses, total } = await this.service.getExpensesByStatus(req.params.status as any, validation.data);

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success({
          data: ExpenseResponseDto.fromMultiple(expenses),
          pagination: {
            page: validation.data.page,
            limit: validation.data.limit,
            total,
            totalPages: Math.ceil(total / (validation.data.limit || 10)),
          },
        })
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get expenses by date range
   * GET /api/expenses/date-range?startDate=&endDate=
   */
  getByDateRange = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const queryData = {
        ...req.query,
        startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
        endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 10,
      };

      const validation = dateRangeSchema.safeParse(queryData);
      if (!validation.success) {
        res.status(HTTP_STATUS.BAD_REQUEST).json(
          ResponseDto.error(ERROR_CODES.VALIDATION_ERROR, 'بيانات استعلام غير صالحة')
        );
        return;
      }

      const { expenses, total } = await this.service.getExpensesByDateRange(validation.data.startDate, validation.data.endDate, {
        page: validation.data.page,
        limit: validation.data.limit,
      });

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success({
          data: ExpenseResponseDto.fromMultiple(expenses),
          pagination: {
            page: validation.data.page,
            limit: validation.data.limit,
            total,
            totalPages: Math.ceil(total / validation.data.limit),
          },
        })
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * Search expenses
   * GET /api/expenses/search?q=
   */
  search = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.query.q as string;
      if (!query) {
        res.status(HTTP_STATUS.BAD_REQUEST).json(
          ResponseDto.error(ERROR_CODES.VALIDATION_ERROR, 'يجب توفير كلمة البحث')
        );
        return;
      }

      const queryData = {
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 10,
        sortBy: req.query.sortBy as string | undefined,
        sortOrder: (req.query.sortOrder as 'asc' | 'desc' | undefined),
      };

      const validation = querySchema.safeParse(queryData);
      if (!validation.success) {
        res.status(HTTP_STATUS.BAD_REQUEST).json(
          ResponseDto.error(ERROR_CODES.VALIDATION_ERROR, 'بيانات استعلام غير صالحة')
        );
        return;
      }

      const { expenses, total } = await this.service.searchExpenses(query, validation.data);

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success({
          data: ExpenseResponseDto.fromMultiple(expenses),
          pagination: {
            page: validation.data.page,
            limit: validation.data.limit,
            total,
            totalPages: Math.ceil(total / (validation.data.limit || 10)),
          },
        })
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get expense statistics
   * GET /api/expenses/statistics?startDate=&endDate=
   */
  getStatistics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : new Date();

      if (startDate >= endDate) {
        res.status(HTTP_STATUS.BAD_REQUEST).json(
          ResponseDto.error(ERROR_CODES.VALIDATION_ERROR, 'تاريخ البداية يجب أن يكون قبل تاريخ النهاية')
        );
        return;
      }

      const stats = await this.service.getExpenseStatistics(startDate, endDate);
      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(ExpenseStatsResponseDto.fromEntity(stats))
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * Handle errors and pass to global error handler
   */
  private handleError(error: any, next: NextFunction) {
    next(error);
  }
}
