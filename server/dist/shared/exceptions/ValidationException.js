"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidationException = void 0;
const AppException_1 = require("./AppException");
const constants_1 = require("../../config/constants");
/**
 * Validation Exception
 * Thrown when input validation fails
 */
class ValidationException extends AppException_1.AppException {
    constructor(errors) {
        const message = typeof errors === 'string' ? errors : 'بيانات غير صالحة';
        const details = typeof errors === 'string' ? undefined : errors;
        super(message, constants_1.HTTP_STATUS.BAD_REQUEST, constants_1.ERROR_CODES.VALIDATION_ERROR, details);
    }
}
exports.ValidationException = ValidationException;
//# sourceMappingURL=ValidationException.js.map