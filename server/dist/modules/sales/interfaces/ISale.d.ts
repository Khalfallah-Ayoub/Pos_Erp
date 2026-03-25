import { Decimal } from '@prisma/client/runtime/library';
import { User, Customer, Shift, Task, SaleItem, Debt, SaleReturn } from '@prisma/client';
export interface ISale {
    id: string;
    invoiceNumber: string;
    customerId?: string | null;
    customer?: Customer | null;
    sellerId: string;
    seller?: User | null;
    shiftId?: string | null;
    shift?: Shift | null;
    subtotal: Decimal;
    discountAmount: Decimal;
    discountPercent?: Decimal | null;
    taxAmount: Decimal;
    total: Decimal;
    paymentMethod: 'CASH' | 'DEFERRED' | 'MIXED' | 'CARD' | 'TRANSFER';
    paidAmount: Decimal;
    remainingAmount: Decimal;
    status: 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'REFUNDED';
    notes?: string | null;
    needsDelivery: boolean;
    deliveryTask?: Task | null;
    items?: SaleItem[];
    debt?: Debt | null;
    returns?: SaleReturn[];
    localId?: string | null;
    isSynced: boolean;
    syncedAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
}
export interface ISaleItem {
    id: string;
    saleId: string;
    productId: string;
    quantity: number;
    unitPrice: Decimal;
    costPrice: Decimal;
    originalCostPrice: Decimal;
    discount: Decimal;
    total: Decimal;
    deletedAt?: Date | null;
}
export interface ICreateSaleData {
    customerId?: string | null;
    sellerId: string;
    shiftId?: string | null;
    items: Array<{
        productId: string;
        quantity: number;
        unitPrice: number;
        discount?: number;
    }>;
    discountAmount?: number;
    discountPercent?: number;
    taxAmount?: number;
    paymentMethod: 'CASH' | 'DEFERRED' | 'MIXED' | 'CARD' | 'TRANSFER';
    paidAmount: number;
    needsDelivery?: boolean;
    notes?: string | null;
}
export interface IUpdateSaleData {
    notes?: string | null;
}
export interface IRecordPaymentData {
    amount: number;
    paymentMethod: 'CASH' | 'CARD' | 'TRANSFER';
    notes?: string | null;
}
export interface ISaleQueryOptions {
    page?: number;
    limit?: number;
    status?: string;
    paymentMethod?: string;
    customerId?: string;
    sellerId?: string;
    sortBy?: 'createdAt' | 'total' | 'invoiceNumber';
    sortOrder?: 'asc' | 'desc';
    startDate?: Date;
    endDate?: Date;
}
export interface ISaleStatistics {
    totalSales: number;
    totalQuantity: number;
    totalRevenue: number;
    totalCost: number;
    totalProfit: number;
    averageSaleValue: number;
    completedSales: number;
    cancelledSales: number;
    deferredSales: number;
    cashSales: number;
}
export interface ISaleBalance {
    totalAmount: number;
    paidAmount: number;
    remainingAmount: number;
    paymentMethod: string;
    status: string;
}
//# sourceMappingURL=ISale.d.ts.map