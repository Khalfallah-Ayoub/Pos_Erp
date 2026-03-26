"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinancialReportResponseDto = exports.DecimalTransformer = void 0;
const library_1 = require("@prisma/client/runtime/library");
/**
 * Response DTO Transformations
 * Convert Decimal and Date objects to JSON-serializable format
 */
class DecimalTransformer {
    static toNumber(value) {
        if (value === null || value === undefined)
            return null;
        return Number(value);
    }
    static toNumberArray(values) {
        return values.map(v => Number(v));
    }
    static toRecord(record) {
        const result = {};
        for (const key in record) {
            result[key] = Number(record[key]);
        }
        return result;
    }
}
exports.DecimalTransformer = DecimalTransformer;
/**
 * Financial Report Response DTO Utility
 */
class FinancialReportResponseDto {
    static cleanDecimals(obj) {
        if (obj === null || obj === undefined)
            return obj;
        if (obj instanceof library_1.Decimal)
            return Number(obj);
        if (Array.isArray(obj))
            return obj.map(item => this.cleanDecimals(item));
        if (typeof obj === 'object') {
            const cleaned = {};
            for (const key in obj) {
                cleaned[key] = this.cleanDecimals(obj[key]);
            }
            return cleaned;
        }
        return obj;
    }
}
exports.FinancialReportResponseDto = FinancialReportResponseDto;
//# sourceMappingURL=response.dto.js.map