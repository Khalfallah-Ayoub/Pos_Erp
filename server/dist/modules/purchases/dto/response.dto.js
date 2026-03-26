"use strict";
/**
 * Purchase Order Response DTOs
 * Transform domain objects to API responses
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.PurchasePaymentResponseDto = exports.PurchaseOrderItemResponseDto = exports.PurchaseOrderResponseDto = void 0;
class PurchaseOrderResponseDto {
    static fromEntity(po) {
        return {
            id: po.id,
            orderNumber: po.orderNumber,
            supplierId: po.supplierId,
            supplier: po.supplier
                ? {
                    id: po.supplier.id,
                    name: po.supplier.name,
                    phone: po.supplier.phone,
                    email: po.supplier.email,
                    balance: Number(po.supplier.balance),
                }
                : undefined,
            createdById: po.createdById,
            createdBy: po.createdBy
                ? {
                    id: po.createdBy.id,
                    fullName: po.createdBy.fullName,
                    email: po.createdBy.email,
                }
                : undefined,
            approvedById: po.approvedById,
            approvedBy: po.approvedBy
                ? {
                    id: po.approvedBy.id,
                    fullName: po.approvedBy.fullName,
                }
                : undefined,
            status: po.status,
            subtotal: Number(po.subtotal),
            discountAmount: Number(po.discountAmount),
            taxAmount: Number(po.taxAmount),
            total: Number(po.total),
            paidAmount: Number(po.paidAmount),
            remainingAmount: Number(po.remainingAmount),
            paymentStatus: po.paymentStatus,
            orderedAt: po.orderedAt,
            expectedAt: po.expectedAt,
            receivedAt: po.receivedAt,
            notes: po.notes,
            items: po.items?.map((item) => PurchaseOrderItemResponseDto.fromEntity(item)),
            payments: po.payments?.map((p) => PurchasePaymentResponseDto.fromEntity(p)),
            createdAt: po.createdAt,
            updatedAt: po.updatedAt,
            deletedAt: po.deletedAt,
        };
    }
    static fromMany(pos) {
        return pos.map((po) => this.fromEntity(po));
    }
}
exports.PurchaseOrderResponseDto = PurchaseOrderResponseDto;
class PurchaseOrderItemResponseDto {
    static fromEntity(item) {
        return {
            id: item.id,
            purchaseOrderId: item.purchaseOrderId,
            productId: item.productId,
            product: item.product
                ? {
                    id: item.product.id,
                    name: item.product.name,
                    code: item.product.code,
                    costPrice: Number(item.product.costPrice),
                    sellingPrice: Number(item.product.sellingPrice),
                    currentStock: item.product.currentStock,
                }
                : undefined,
            quantity: item.quantity,
            receivedQuantity: item.receivedQuantity,
            unitCost: Number(item.unitCost),
            total: Number(item.total),
            expiryDate: item.expiryDate,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
        };
    }
    static fromMany(items) {
        return items.map((item) => this.fromEntity(item));
    }
}
exports.PurchaseOrderItemResponseDto = PurchaseOrderItemResponseDto;
class PurchasePaymentResponseDto {
    static fromEntity(payment) {
        return {
            id: payment.id,
            purchaseOrderId: payment.purchaseOrderId,
            supplierId: payment.supplierId,
            amount: Number(payment.amount),
            method: payment.method,
            reference: payment.reference,
            notes: payment.notes,
            receivedById: payment.receivedById,
            receivedBy: payment.receivedBy
                ? {
                    id: payment.receivedBy.id,
                    fullName: payment.receivedBy.fullName,
                }
                : undefined,
            paidAt: payment.paidAt,
            createdAt: payment.createdAt,
        };
    }
    static fromMany(payments) {
        return payments.map((p) => this.fromEntity(p));
    }
}
exports.PurchasePaymentResponseDto = PurchasePaymentResponseDto;
//# sourceMappingURL=response.dto.js.map