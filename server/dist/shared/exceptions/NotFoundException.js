"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotFoundException = void 0;
const AppException_1 = require("./AppException");
const constants_1 = require("../../config/constants");
/**
 * Not Found Exception
 * Thrown when a resource is not found
 */
class NotFoundException extends AppException_1.AppException {
    constructor(resource = 'المورد', id) {
        const message = id ? `${resource} غير موجود: ${id}` : `${resource} غير موجود`;
        super(message, constants_1.HTTP_STATUS.NOT_FOUND, constants_1.ERROR_CODES.NOT_FOUND_ERROR);
    }
}
exports.NotFoundException = NotFoundException;
//# sourceMappingURL=NotFoundException.js.map