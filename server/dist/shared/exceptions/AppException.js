"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppException = void 0;
const constants_1 = require("../../config/constants");
/**
 * Base Application Exception
 * Open/Closed Principle: Base class for all custom exceptions
 */
class AppException extends Error {
    statusCode;
    code;
    details;
    isOperational;
    constructor(message, statusCode = constants_1.HTTP_STATUS.INTERNAL_SERVER_ERROR, code = constants_1.ERROR_CODES.INTERNAL_ERROR, details) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
        this.isOperational = true;
        // Capture stack trace
        Error.captureStackTrace(this, this.constructor);
    }
    toJSON() {
        return {
            success: false,
            error: {
                code: this.code,
                message: this.message,
                details: this.details,
            },
            timestamp: new Date().toISOString(),
        };
    }
}
exports.AppException = AppException;
//# sourceMappingURL=AppException.js.map