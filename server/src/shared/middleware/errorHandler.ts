import { Request, Response, NextFunction } from 'express';
import { AppException } from '../exceptions';
import { ResponseDto } from '../dto';
import { logger, HTTP_STATUS, ERROR_CODES } from '../../config';

/**
 * Global Error Handler Middleware
 * Catches all errors and returns standardized response
 */
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void => {
  // Log error
  logger.error(`Error: ${error.message}`, {
    stack: error.stack,
    path: req.path,
    method: req.method,
    body: req.body,
    user: req.user?.userId,
  });

  // Handle known AppException
  if (error instanceof AppException) {
    res.status(error.statusCode).json(error.toJSON());
    return;
  }

  // Handle custom errors from services
  if (error.name === 'ReturnNotFoundError' ||
      error.name === 'SaleNotFoundError' ||
      error.name === 'InvalidReturnQuantityError' ||
      error.name === 'PurchaseOrderNotFoundError' ||
      error.name === 'SupplierNotFoundError' ||
      error.name === 'ProductNotFoundError' ||
      error.name === 'UserNotFoundError' ||
      error.name === 'PurchaseOrderItemNotFoundError' ||
      error.name === 'ExpenseNotFoundError' ||
      error.name === 'ShiftNotFoundError') {
    res.status(HTTP_STATUS.NOT_FOUND).json(
      ResponseDto.error(ERROR_CODES.NOT_FOUND_ERROR, error.message)
    );
    return;
  }

  if (error.name === 'InvalidReturnStatusError' ||
      error.name === 'ReturnAlreadyProcessedError' ||
      error.name === 'InvalidRefundMethodError' ||
      error.name === 'InvalidPurchaseOrderStatusError' ||
      error.name === 'InvalidQuantityError' ||
      error.name === 'InvalidPurchaseOrderTransitionError' ||
      error.name === 'PurchaseOrderAlreadyReceivedError' ||
      error.name === 'EmptyPurchaseOrderError' ||
      error.name === 'InvalidExpenseStatusError' ||
      error.name === 'InvalidExpenseAmountError' ||
      error.name === 'InvalidExpenseCategoryError' ||
      error.name === 'ExpenseAlreadyPaidError' ||
      error.name === 'ExpenseAlreadyCancelledError' ||
      error.name === 'InvalidOpeningCashError' ||
      error.name === 'InvalidActualCashError' ||
      error.name === 'ShiftAlreadyClosedError' ||
      error.name === 'ShiftNotClosedError' ||
      error.name === 'ShiftLimitExceededError') {
    res.status(HTTP_STATUS.UNPROCESSABLE_ENTITY).json(
      ResponseDto.error(ERROR_CODES.VALIDATION_ERROR, error.message)
    );
    return;
  }

  // Handle conflict errors
  if (error.name === 'PurchaseOrderNumberAlreadyExistsError' ||
      error.name === 'PaymentAmountExceedsError' ||
      error.name === 'ShiftAlreadyOpenError' ||
      error.name === 'NoActiveShiftError') {
    res.status(HTTP_STATUS.CONFLICT).json(
      ResponseDto.error(ERROR_CODES.CONFLICT_ERROR, error.message)
    );
    return;
  }

  // Handle Prisma errors
  if (error.name === 'PrismaClientKnownRequestError') {
    const prismaError = error as any;

    // Unique constraint violation
    if (prismaError.code === 'P2002') {
      res.status(HTTP_STATUS.CONFLICT).json(
        ResponseDto.error(ERROR_CODES.CONFLICT_ERROR, 'البيانات موجودة بالفعل')
      );
      return;
    }

    // Record not found
    if (prismaError.code === 'P2001' || prismaError.code === 'P2025') {
      res.status(HTTP_STATUS.NOT_FOUND).json(
        ResponseDto.error(ERROR_CODES.NOT_FOUND_ERROR, 'السجل غير موجود')
      );
      return;
    }
  }

  // Handle validation errors from Zod
  if (error.name === 'ZodError') {
    res.status(HTTP_STATUS.BAD_REQUEST).json(
      ResponseDto.error(ERROR_CODES.VALIDATION_ERROR, 'بيانات غير صالحة', error)
    );
    return;
  }

  // Handle unknown errors
  res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(
    ResponseDto.error(
      ERROR_CODES.INTERNAL_ERROR,
      'حدث خطأ داخلي. يرجى المحاولة لاحقاً'
    )
  );
};

/**
 * Not Found Handler
 * Handles 404 errors for undefined routes
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(HTTP_STATUS.NOT_FOUND).json(
    ResponseDto.error(ERROR_CODES.NOT_FOUND_ERROR, `المسار غير موجود: ${req.path}`)
  );
};
