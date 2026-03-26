"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.queryOptionsSchema = exports.receiveItemsSchema = exports.recordPaymentSchema = exports.updateItemSchema = exports.addItemSchema = exports.updatePurchaseOrderSchema = exports.createPurchaseOrderSchema = exports.createPurchaseOrderItemSchema = void 0;
const zod_1 = require("zod");
// ============================================================
// Create Purchase Order Schema
// ============================================================
exports.createPurchaseOrderItemSchema = zod_1.z.object({
    productId: zod_1.z.string().uuid('يجب أن يكون معرف المنتج UUID صحيح'),
    quantity: zod_1.z.number().int().positive('الكمية يجب أن تكون رقماً موجباً'),
    unitCost: zod_1.z.number().positive('سعر الوحدة يجب أن يكون موجباً'),
    expiryDate: zod_1.z.date().optional(),
});
exports.createPurchaseOrderSchema = zod_1.z.object({
    orderNumber: zod_1.z
        .string()
        .min(1, 'رقم الطلب مطلوب')
        .max(50, 'رقم الطلب لا يجب أن يتجاوز 50 حرف'),
    supplierId: zod_1.z.string().uuid('معرف المورد يجب أن يكون UUID صحيح'),
    items: zod_1.z.array(exports.createPurchaseOrderItemSchema).min(1, 'يجب أن يكون هناك عنصر واحد على الأقل'),
    discountAmount: zod_1.z.number().nonnegative('الخصم يجب أن يكون رقماً موجباً').optional().default(0),
    taxAmount: zod_1.z.number().nonnegative('الضريبة يجب أن تكون رقماً موجباً').optional().default(0),
    expectedAt: zod_1.z.date().optional(),
    notes: zod_1.z.string().max(500, 'الملاحظات لا يجب أن تتجاوز 500 حرف').optional(),
});
// ============================================================
// Update Purchase Order Schema
// ============================================================
exports.updatePurchaseOrderSchema = zod_1.z.object({
    discountAmount: zod_1.z.number().nonnegative('الخصم يجب أن يكون رقماً موجباً').optional(),
    taxAmount: zod_1.z.number().nonnegative('الضريبة يجب أن تكون رقماً موجباً').optional(),
    expectedAt: zod_1.z.date().optional(),
    notes: zod_1.z.string().max(500, 'الملاحظات لا يجب أن تتجاوز 500 حرف').optional(),
});
// ============================================================
// Add Item Schema
// ============================================================
exports.addItemSchema = zod_1.z.object({
    productId: zod_1.z.string().uuid('معرف المنتج غير صحيح'),
    quantity: zod_1.z.number().int().positive('الكمية يجب أن تكون رقماً موجباً'),
    unitCost: zod_1.z.number().positive('سعر الوحدة يجب أن يكون موجباً'),
    expiryDate: zod_1.z.date().optional(),
});
// ============================================================
// Update Item Schema
// ============================================================
exports.updateItemSchema = zod_1.z.object({
    quantity: zod_1.z.number().int().positive('الكمية يجب أن تكون رقماً موجباً').optional(),
    unitCost: zod_1.z.number().positive('سعر الوحدة يجب أن يكون موجباً').optional(),
    expiryDate: zod_1.z.date().optional(),
});
// ============================================================
// Payment Schema
// ============================================================
exports.recordPaymentSchema = zod_1.z.object({
    amount: zod_1.z.number().positive('المبلغ يجب أن يكون موجباً'),
    method: zod_1.z.enum(['CASH', 'DEFERRED', 'MIXED', 'CARD', 'TRANSFER'], {
        errorMap: () => ({ message: 'طريقة الدفع غير صحيحة' }),
    }),
    reference: zod_1.z.string().optional(),
    notes: zod_1.z.string().max(500, 'الملاحظات لا يجب أن تتجاوز 500 حرف').optional(),
    receivedById: zod_1.z.string().uuid().optional(),
});
// ============================================================
// Receive Items Schema
// ============================================================
exports.receiveItemsSchema = zod_1.z.object({
    receivedQuantity: zod_1.z.number().int().nonnegative('الكمية المستلمة يجب أن تكون رقماً غير سالب'),
});
// ============================================================
// Query Options Schema
// ============================================================
exports.queryOptionsSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().min(1).optional().default(1),
    limit: zod_1.z.coerce.number().int().min(1).max(100).optional().default(10),
    sortBy: zod_1.z.string().optional(),
    sortOrder: zod_1.z.enum(['asc', 'desc']).optional().default('asc'),
});
//# sourceMappingURL=purchase.dto.js.map