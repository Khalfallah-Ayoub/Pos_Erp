"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConflictException = void 0;
const AppException_1 = require("./AppException");
const constants_1 = require("../../config/constants");
/**
 * Conflict Exception
 * Thrown when there's a conflict (e.g., duplicate entry)
 */
class ConflictException extends AppException_1.AppException {
    constructor(message = 'تعارض في البيانات') {
        super(message, constants_1.HTTP_STATUS.CONFLICT, constants_1.ERROR_CODES.CONFLICT_ERROR);
    }
}
exports.ConflictException = ConflictException;
//# sourceMappingURL=ConflictException.js.map