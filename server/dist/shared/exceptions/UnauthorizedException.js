"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnauthorizedException = void 0;
const AppException_1 = require("./AppException");
const constants_1 = require("../../config/constants");
/**
 * Unauthorized Exception
 * Thrown when authentication fails
 */
class UnauthorizedException extends AppException_1.AppException {
    constructor(message = 'غير مصرح - يرجى تسجيل الدخول') {
        super(message, constants_1.HTTP_STATUS.UNAUTHORIZED, constants_1.ERROR_CODES.AUTHENTICATION_ERROR);
    }
}
exports.UnauthorizedException = UnauthorizedException;
//# sourceMappingURL=UnauthorizedException.js.map