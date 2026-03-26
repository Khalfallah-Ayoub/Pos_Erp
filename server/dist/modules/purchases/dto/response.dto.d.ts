/**
 * Purchase Order Response DTOs
 * Transform domain objects to API responses
 */
export declare class PurchaseOrderResponseDto {
    static fromEntity(po: any): {
        id: any;
        orderNumber: any;
        supplierId: any;
        supplier: {
            id: any;
            name: any;
            phone: any;
            email: any;
            balance: number;
        } | undefined;
        createdById: any;
        createdBy: {
            id: any;
            fullName: any;
            email: any;
        } | undefined;
        approvedById: any;
        approvedBy: {
            id: any;
            fullName: any;
        } | undefined;
        status: any;
        subtotal: number;
        discountAmount: number;
        taxAmount: number;
        total: number;
        paidAmount: number;
        remainingAmount: number;
        paymentStatus: any;
        orderedAt: any;
        expectedAt: any;
        receivedAt: any;
        notes: any;
        items: any;
        payments: any;
        createdAt: any;
        updatedAt: any;
        deletedAt: any;
    };
    static fromMany(pos: any[]): {
        id: any;
        orderNumber: any;
        supplierId: any;
        supplier: {
            id: any;
            name: any;
            phone: any;
            email: any;
            balance: number;
        } | undefined;
        createdById: any;
        createdBy: {
            id: any;
            fullName: any;
            email: any;
        } | undefined;
        approvedById: any;
        approvedBy: {
            id: any;
            fullName: any;
        } | undefined;
        status: any;
        subtotal: number;
        discountAmount: number;
        taxAmount: number;
        total: number;
        paidAmount: number;
        remainingAmount: number;
        paymentStatus: any;
        orderedAt: any;
        expectedAt: any;
        receivedAt: any;
        notes: any;
        items: any;
        payments: any;
        createdAt: any;
        updatedAt: any;
        deletedAt: any;
    }[];
}
export declare class PurchaseOrderItemResponseDto {
    static fromEntity(item: any): {
        id: any;
        purchaseOrderId: any;
        productId: any;
        product: {
            id: any;
            name: any;
            code: any;
            costPrice: number;
            sellingPrice: number;
            currentStock: any;
        } | undefined;
        quantity: any;
        receivedQuantity: any;
        unitCost: number;
        total: number;
        expiryDate: any;
        createdAt: any;
        updatedAt: any;
    };
    static fromMany(items: any[]): {
        id: any;
        purchaseOrderId: any;
        productId: any;
        product: {
            id: any;
            name: any;
            code: any;
            costPrice: number;
            sellingPrice: number;
            currentStock: any;
        } | undefined;
        quantity: any;
        receivedQuantity: any;
        unitCost: number;
        total: number;
        expiryDate: any;
        createdAt: any;
        updatedAt: any;
    }[];
}
export declare class PurchasePaymentResponseDto {
    static fromEntity(payment: any): {
        id: any;
        purchaseOrderId: any;
        supplierId: any;
        amount: number;
        method: any;
        reference: any;
        notes: any;
        receivedById: any;
        receivedBy: {
            id: any;
            fullName: any;
        } | undefined;
        paidAt: any;
        createdAt: any;
    };
    static fromMany(payments: any[]): {
        id: any;
        purchaseOrderId: any;
        supplierId: any;
        amount: number;
        method: any;
        reference: any;
        notes: any;
        receivedById: any;
        receivedBy: {
            id: any;
            fullName: any;
        } | undefined;
        paidAt: any;
        createdAt: any;
    }[];
}
//# sourceMappingURL=response.dto.d.ts.map