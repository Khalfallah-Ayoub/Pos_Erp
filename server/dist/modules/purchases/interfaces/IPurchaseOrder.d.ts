/**
 * Purchase Order Domain Model
 */
export interface IPurchaseOrder {
    id: string;
    orderNumber: string;
    supplierId: string;
    createdById: string;
    approvedById?: string | null;
    status: 'DRAFT' | 'ORDERED' | 'PARTIALLY_RECEIVED' | 'RECEIVED' | 'CANCELLED';
    subtotal: number;
    discountAmount: number;
    taxAmount: number;
    total: number;
    paidAmount: number;
    remainingAmount: number;
    paymentStatus: 'UNPAID' | 'PARTIALLY_PAID' | 'PAID';
    orderedAt: Date;
    expectedAt?: Date | null;
    receivedAt?: Date | null;
    notes?: string | null;
    localId?: string | null;
    isSynced: boolean;
    syncedAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
}
export interface IPurchaseOrderItem {
    id: string;
    purchaseOrderId: string;
    productId: string;
    quantity: number;
    receivedQuantity: number;
    unitCost: number;
    total: number;
    expiryDate?: Date | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
}
export interface IPurchasePayment {
    id: string;
    purchaseOrderId: string;
    supplierId: string;
    amount: number;
    method: 'CASH' | 'DEFERRED' | 'MIXED' | 'CARD' | 'TRANSFER';
    reference?: string | null;
    notes?: string | null;
    receivedById?: string | null;
    paidAt: Date;
    localId?: string | null;
    isSynced: boolean;
    syncedAt?: Date | null;
    createdAt: Date;
    deletedAt?: Date | null;
}
export interface ICreatePurchaseOrderData {
    orderNumber: string;
    supplierId: string;
    createdById: string;
    items: ICreatePurchaseOrderItemData[];
    discountAmount?: number;
    taxAmount?: number;
    expectedAt?: Date;
    notes?: string;
}
export interface ICreatePurchaseOrderItemData {
    productId: string;
    quantity: number;
    unitCost: number;
    expiryDate?: Date;
}
export interface ICreatePaymentData {
    amount: number;
    method: 'CASH' | 'DEFERRED' | 'MIXED' | 'CARD' | 'TRANSFER';
    reference?: string;
    notes?: string;
    receivedById?: string;
}
export interface IUpdatePurchaseOrderData {
    discountAmount?: number;
    taxAmount?: number;
    expectedAt?: Date;
    notes?: string;
}
export interface IUpdatePurchaseOrderItemData {
    quantity?: number;
    unitCost?: number;
    expiryDate?: Date;
}
//# sourceMappingURL=IPurchaseOrder.d.ts.map