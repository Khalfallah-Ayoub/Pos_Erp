"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dateRangeSchema = exports.dashboardQuerySchema = exports.profitQuerySchema = void 0;
const zod_1 = require("zod");
// Profit query parameters
exports.profitQuerySchema = zod_1.z.object({
    startDate: zod_1.z.string().datetime().optional(),
    endDate: zod_1.z.string().datetime().optional(),
    period: zod_1.z.enum(['daily', 'monthly', 'yearly']).default('daily'),
});
// Dashboard query
exports.dashboardQuerySchema = zod_1.z.object({
    period: zod_1.z.enum(['today', 'week', 'month', 'year']).default('month'),
});
// Date range query
exports.dateRangeSchema = zod_1.z.object({
    startDate: zod_1.z.string().datetime(),
    endDate: zod_1.z.string().datetime(),
});
//# sourceMappingURL=analytics.dto.js.map