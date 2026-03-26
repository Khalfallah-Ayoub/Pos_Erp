"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.saleSearchSchema = exports.saleByDateRangeSchema = exports.saleQuerySchema = exports.recordPaymentSchema = exports.updateSaleSchema = exports.createSaleSchema = void 0;
const zod_1 = require("zod");
/**
 * Sale item schema
 */
const saleItemSchema = zod_1.z.object({
    productId: zod_1.z.string().uuid('معرف المنتج غير صحيح'),
    quantity: zod_1.z.number().int().positive('الكمية يجب أن تكون أكبر من صفر'),
    unitPrice: zod_1.z.number().positive('السعر يجب أن يكون أكبر من صفر'),
    discount: zod_1.z.number().nonnegative('الخصم يجب أن يكون موجباً أو صفر').optional(),
});
/**
 * Create sale validation schema
 */
exports.createSaleSchema = zod_1.z.object({
    customerId: zod_1.z.string().uuid().optional().nullable(),
    sellerId: zod_1.z.string().uuid('معرف البائع مطلوب'),
    shiftId: zod_1.z.string().uuid().optional().nullable(), // Optional in input - service auto-links
    items: zod_1.z
        .array(saleItemSchema, { required_error: 'عناصر البيع مطلوبة' })
        .min(1, 'يجب أن يكون هناك عنصر واحد على الأقل'),
    discountAmount: zod_1.z.number().nonnegative('الخصم يجب أن يكون موجباً أو صفر').default(0),
    discountPercent: zod_1.z
        .number()
        .min(0)
        .max(100, 'نسبة الخصم يجب أن تكون بين 0 و 100')
        .optional(),
    taxAmount: zod_1.z.number().nonnegative('الضريبة يجب أن تكون موجبة أو صفر').default(0),
    paymentMethod: zod_1.z.enum(['CASH', 'DEFERRED', 'MIXED', 'CARD', 'TRANSFER'], {
        required_error: 'طريقة الدفع مطلوبة',
    }),
    paidAmount: zod_1.z.number().nonnegative('المبلغ المدفوع يجب أن يكون موجباً أو صفر'),
    needsDelivery: zod_1.z.boolean().default(false),
    notes: zod_1.z
        .string()
        .max(500, 'الملاحظات يجب أن لا تتجاوز 500 حرف')
        .optional()
        .nullable(),
});
/**
 * Update sale validation schema (notes only)
 */
exports.updateSaleSchema = zod_1.z.object({
    notes: zod_1.z
        .string()
        .max(500, 'الملاحظات يجب أن لا تتجاوز 500 حرف')
        .optional()
        .nullable(),
});
/**
 * Record payment validation schema
 */
exports.recordPaymentSchema = zod_1.z.object({
    amount: zod_1.z
        .number({ message: 'المبلغ يجب أن يكون رقماً' })
        .positive('المبلغ يجب أن يكون أكبر من صفر'),
    paymentMethod: zod_1.z.enum(['CASH', 'CARD', 'TRANSFER'], {
        required_error: 'طريقة الدفع مطلوبة',
    }),
    notes: zod_1.z
        .string()
        .max(300, 'الملاحظات يجب أن لا تتجاوز 300 حرف')
        .optional()
        .nullable(),
});
/**
 * Sale query filters validation
 */
exports.saleQuerySchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(10),
    status: zod_1.z
        .enum(['PENDING', 'COMPLETED', 'CANCELLED', 'REFUNDED'])
        .optional(),
    paymentMethod: zod_1.z
        .enum(['CASH', 'DEFERRED', 'MIXED', 'CARD', 'TRANSFER'])
        .optional(),
    customerId: zod_1.z.string().uuid().optional(),
    sellerId: zod_1.z.string().uuid().optional(),
    sortBy: zod_1.z.enum(['createdAt', 'total', 'invoiceNumber']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
/**
 * Date range query validation
 */
exports.saleByDateRangeSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(10),
    startDate: zod_1.z.string().datetime('تاريخ البداية غير صحيح'),
    endDate: zod_1.z.string().datetime('تاريخ النهاية غير صحيح'),
    sortBy: zod_1.z.enum(['createdAt', 'total']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
/**
 * Search validation
 */
exports.saleSearchSchema = zod_1.z.object({
    q: zod_1.z.string().min(1, 'كلمة البحث مطلوبة').max(100),
    limit: zod_1.z.coerce.number().int().positive().max(50).default(10),
});
//# sourceMappingURL=sale.dto.js.map