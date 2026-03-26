"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFoundHandler = exports.errorHandler = void 0;
const exceptions_1 = require("../exceptions");
const dto_1 = require("../dto");
const config_1 = require("../../config");
/**
 * Global Error Handler Middleware
 * Catches all errors and returns standardized response
 */
const errorHandler = (error, req, res, 
// eslint-disable-next-line @typescript-eslint/no-unused-vars
next) => {
    // Log error
    config_1.logger.error(`Error: ${error.message}`, {
        stack: error.stack,
        path: req.path,
        method: req.method,
        body: req.body,
        user: req.user?.userId,
    });
    // Handle known AppException
    if (error instanceof exceptions_1.AppException) {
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
        res.status(config_1.HTTP_STATUS.NOT_FOUND).json(dto_1.ResponseDto.error(config_1.ERROR_CODES.NOT_FOUND_ERROR, error.message));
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
        res.status(config_1.HTTP_STATUS.UNPROCESSABLE_ENTITY).json(dto_1.ResponseDto.error(config_1.ERROR_CODES.VALIDATION_ERROR, error.message));
        return;
    }
    // Handle conflict errors
    if (error.name === 'PurchaseOrderNumberAlreadyExistsError' ||
        error.name === 'PaymentAmountExceedsError' ||
        error.name === 'ShiftAlreadyOpenError' ||
        error.name === 'NoActiveShiftError') {
        res.status(config_1.HTTP_STATUS.CONFLICT).json(dto_1.ResponseDto.error(config_1.ERROR_CODES.CONFLICT_ERROR, error.message));
        return;
    }
    // Handle Prisma errors
    if (error.name === 'PrismaClientKnownRequestError') {
        const prismaError = error;
        // Unique constraint violation
        if (prismaError.code === 'P2002') {
            res.status(config_1.HTTP_STATUS.CONFLICT).json(dto_1.ResponseDto.error(config_1.ERROR_CODES.CONFLICT_ERROR, 'البيانات موجودة بالفعل'));
            return;
        }
        // Record not found
        if (prismaError.code === 'P2001' || prismaError.code === 'P2025') {
            res.status(config_1.HTTP_STATUS.NOT_FOUND).json(dto_1.ResponseDto.error(config_1.ERROR_CODES.NOT_FOUND_ERROR, 'السجل غير موجود'));
            return;
        }
    }
    // Handle validation errors from Zod
    if (error.name === 'ZodError') {
        res.status(config_1.HTTP_STATUS.BAD_REQUEST).json(dto_1.ResponseDto.error(config_1.ERROR_CODES.VALIDATION_ERROR, 'بيانات غير صالحة', error));
        return;
    }
    // Handle unknown errors
    res.status(config_1.HTTP_STATUS.INTERNAL_SERVER_ERROR).json(dto_1.ResponseDto.error(config_1.ERROR_CODES.INTERNAL_ERROR, 'حدث خطأ داخلي. يرجى المحاولة لاحقاً'));
};
exports.errorHandler = errorHandler;
/**
 * Not Found Handler
 * Handles 404 errors for undefined routes
 */
const notFoundHandler = (req, res) => {
    res.status(config_1.HTTP_STATUS.NOT_FOUND).json(dto_1.ResponseDto.error(config_1.ERROR_CODES.NOT_FOUND_ERROR, `المسار غير موجود: ${req.path}`));
};
exports.notFoundHandler = notFoundHandler;
//# sourceMappingURL=errorHandler.js.map