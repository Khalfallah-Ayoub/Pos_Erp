"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ForbiddenException = void 0;
const AppException_1 = require("./AppException");
const constants_1 = require("../../config/constants");
/**
 * Forbidden Exception
 * Thrown when user doesn't have permission
 */
class ForbiddenException extends AppException_1.AppException {
    constructor(message = 'ليس لديك صلاحية للوصول لهذا المورد') {
        super(message, constants_1.HTTP_STATUS.FORBIDDEN, constants_1.ERROR_CODES.AUTHORIZATION_ERROR);
    }
}
exports.ForbiddenException = ForbiddenException;
//# sourceMappingURL=ForbiddenException.js.map