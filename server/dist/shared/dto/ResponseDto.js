"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResponseDto = void 0;
/**
 * Response Builder
 * Factory Pattern: Creates standardized responses
 */
class ResponseDto {
    static success(data, message) {
        return {
            success: true,
            data,
            message,
            timestamp: new Date().toISOString(),
        };
    }
    static paginated(data, pagination, message) {
        return {
            success: true,
            data,
            pagination,
            message,
            timestamp: new Date().toISOString(),
        };
    }
    static error(code, message, details) {
        return {
            success: false,
            error: {
                code,
                message,
                details,
            },
            timestamp: new Date().toISOString(),
        };
    }
}
exports.ResponseDto = ResponseDto;
//# sourceMappingURL=ResponseDto.js.map