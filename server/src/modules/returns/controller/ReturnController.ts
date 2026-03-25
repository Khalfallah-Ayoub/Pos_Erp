import { Request, Response, NextFunction } from 'express';
import { HTTP_STATUS } from '../../../config/constants';
import { ResponseDto } from '../../../shared/dto';
import { ValidationException } from '../../../shared/exceptions/ValidationException';
import {
  createReturnSchema,
  updateReturnSchema,
  approveReturnSchema,
  rejectReturnSchema,
  processRefundSchema,
  returnQuerySchema,
} from '../dto';
import { ReturnResponseDto, ReturnItemResponseDto } from '../dto/response.dto';
import { IReturnService } from '../interfaces';
import {
  ReturnNotFoundError,
  InvalidReturnStatusError,
  SaleNotFoundError,
  InvalidReturnQuantityError,
  ReturnAlreadyProcessedError,
  InvalidRefundMethodError,
} from '../service';

export class ReturnController {
  constructor(private readonly service: IReturnService) {}

  // CRUD Endpoints

  /**
   * POST /api/returns
   * Create a new return
   */
  createReturn = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validation = createReturnSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const saleReturn = await this.service.createReturn(validation.data);
      const response = ReturnResponseDto.fromEntity(saleReturn);
      res
        .status(HTTP_STATUS.CREATED)
        .json(ResponseDto.success(response, 'Return created successfully'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/returns/:id
   * Get a return by ID
   */
  getReturnById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      const saleReturn = await this.service.getReturnById(id);
      if (!saleReturn) {
        res
          .status(HTTP_STATUS.NOT_FOUND)
          .json(ResponseDto.error('NOT_FOUND', 'Return not found'));
        return;
      }

      const response = ReturnResponseDto.fromEntity(saleReturn);
      res.json(ResponseDto.success(response));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/returns
   * Get all returns with pagination
   */
  getAllReturns = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validation = returnQuerySchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join("."),
            message: e.message,
          }))
        );
      }

      const { returns, total } = await this.service.getAllReturns({
        ...validation.data,
        startDate: validation.data.startDate
          ? new Date(validation.data.startDate)
          : undefined,
        endDate: validation.data.endDate
          ? new Date(validation.data.endDate)
          : undefined,
      });

      const response = {
        data: ReturnResponseDto.fromEntities(returns),
        pagination: {
          page: validation.data.page,
          limit: validation.data.limit,
          total,
          totalPages: Math.ceil(total / validation.data.limit),
        },
      };

      res.json(ResponseDto.success(response));
    } catch (error) {
      next(error);
    }
  };

  /**
   * PUT /api/returns/:id
   * Update a return (only PENDING returns)
   */
  updateReturn = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const validation = updateReturnSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join("."),
            message: e.message,
          }))
        );
      }

      const saleReturn = await this.service.updateReturn(id, validation.data);
      const response = ReturnResponseDto.fromEntity(saleReturn);
      res.json(ResponseDto.success(response, 'Return updated successfully'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * DELETE /api/returns/:id
   * Delete (soft) a return
   */
  deleteReturn = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      await this.service.deleteReturn(id);
      res.json(ResponseDto.success(null, 'Return deleted successfully'));
    } catch (error) {
      next(error);
    }
  };

  // Query Endpoints

  /**
   * GET /api/returns/by-customer/:customerId
   * Get returns for a specific customer
   */
  getReturnsByCustomer = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { customerId } = req.params;
      const validation = returnQuerySchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join("."),
            message: e.message,
          }))
        );
      }

      const { returns, total } = await this.service.getReturnsByCustomer(customerId, {
        ...validation.data,
        startDate: validation.data.startDate
          ? new Date(validation.data.startDate)
          : undefined,
        endDate: validation.data.endDate
          ? new Date(validation.data.endDate)
          : undefined,
      });

      const response = {
        data: ReturnResponseDto.fromEntities(returns),
        pagination: {
          page: validation.data.page,
          limit: validation.data.limit,
          total,
          totalPages: Math.ceil(total / validation.data.limit),
        },
      };

      res.json(ResponseDto.success(response));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/returns/by-status/:status
   * Get returns filtered by status
   */
  getReturnsByStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { status } = req.params;
      const validation = returnQuerySchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join("."),
            message: e.message,
          }))
        );
      }

      const { returns, total } = await this.service.getReturnsByStatus(status, {
        ...validation.data,
        startDate: validation.data.startDate
          ? new Date(validation.data.startDate)
          : undefined,
        endDate: validation.data.endDate
          ? new Date(validation.data.endDate)
          : undefined,
      });

      const response = {
        data: ReturnResponseDto.fromEntities(returns),
        pagination: {
          page: validation.data.page,
          limit: validation.data.limit,
          total,
          totalPages: Math.ceil(total / validation.data.limit),
        },
      };

      res.json(ResponseDto.success(response));
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/returns/by-sale/:saleId
   * Get all returns for a specific sale
   */
  getReturnsBySale = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { saleId } = req.params;

      const returns = await this.service.getReturnsBySale(saleId);
      const response = ReturnResponseDto.fromEntities(returns);
      res.json(ResponseDto.success(response));
    } catch (error) {
      next(error);
    }
  };

  // Processing Endpoints

  /**
   * POST /api/returns/:id/approve
   * Approve a return
   */
  approveReturn = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const validation = approveReturnSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join("."),
            message: e.message,
          }))
        );
      }

      const saleReturn = await this.service.approveReturn(id, validation.data);
      const response = ReturnResponseDto.fromEntity(saleReturn);
      res.json(
        ResponseDto.success(response, 'Return approved successfully')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/returns/:id/reject
   * Reject a return
   */
  rejectReturn = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const validation = rejectReturnSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join("."),
            message: e.message,
          }))
        );
      }

      const saleReturn = await this.service.rejectReturn(id, validation.data.reason);
      const response = ReturnResponseDto.fromEntity(saleReturn);
      res.json(
        ResponseDto.success(response, 'Return rejected successfully')
      );
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/returns/:id/process-refund
   * Process refund for approved return
   */
  processRefund = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const validation = processRefundSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join("."),
            message: e.message,
          }))
        );
      }

      const saleReturn = await this.service.processRefund(
        id,
        validation.data.refundMethod
      );
      const response = ReturnResponseDto.fromEntity(saleReturn);
      res.json(
        ResponseDto.success(response, 'Refund processed successfully')
      );
    } catch (error) {
      next(error);
    }
  };

  // Analytics Endpoint

  /**
   * GET /api/returns/statistics
   * Get return statistics
   */
  getStatistics = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const statistics = await this.service.getReturnStatistics();
      res.json(ResponseDto.success(statistics));
    } catch (error) {
      next(error);
    }
  };

  // Error Handler
  private handleError(error: unknown, next: NextFunction) {
    if (
      error instanceof ReturnNotFoundError ||
      error instanceof SaleNotFoundError
    ) {
      next({
        status: HTTP_STATUS.NOT_FOUND,
        message: error.message,
      });
    } else if (
      error instanceof InvalidReturnStatusError ||
      error instanceof InvalidReturnQuantityError ||
      error instanceof InvalidRefundMethodError
    ) {
      next({
        status: HTTP_STATUS.BAD_REQUEST,
        message: error.message,
      });
    } else if (
      error instanceof ReturnAlreadyProcessedError
    ) {
      next({
        status: HTTP_STATUS.CONFLICT,
        message: error.message,
      });
    } else {
      next(error);
    }
  }
}
