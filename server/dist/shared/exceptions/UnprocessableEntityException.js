"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnprocessableEntityException = void 0;
const AppException_1 = require("./AppException");
const constants_1 = require("../../config/constants");
/**
 * Unprocessable Entity Exception
 * Thrown when a business logic validation fails (422 Unprocessable Entity)
 * Used for semantic/business rule violations (e.g., price validation)
 */
class UnprocessableEntityException extends AppException_1.AppException {
    constructor(errors) {
        const message = typeof errors === 'string' ? errors : 'بيانات غير قابلة للمعالجة';
        const details = typeof errors === 'string' ? undefined : errors;
        super(message, constants_1.HTTP_STATUS.UNPROCESSABLE_ENTITY, constants_1.ERROR_CODES.VALIDATION_ERROR, details);
    }
}
exports.UnprocessableEntityException = UnprocessableEntityException;
//# sourceMappingURL=UnprocessableEntityException.js.map