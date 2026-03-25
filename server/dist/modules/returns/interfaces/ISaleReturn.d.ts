import { Decimal } from '@prisma/client/runtime/library';
import { User, Customer, Sale, SaleReturnItem } from '@prisma/client';
export interface ISaleReturn {
    id: string;
    returnNumber: string;
    saleId: string;
    sale?: Sale | null;
    customerId?: string | null;
    customer?: Customer | null;
    processedById?: string | null;
    processedBy?: User | null;
    reason?: string | null;
    status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED';
    subtotal: Decimal;
    discountAmount: Decimal;
    totalRefund: Decimal;
    refundMethod?: 'CASH' | 'STORE_CREDIT' | 'EXCHANGE' | 'TRANSFER' | null;
    restockToInventory: boolean;
    notes?: string | null;
    items?: SaleReturnItem[];
    localId?: string | null;
    isSynced: boolean;
    syncedAt?: Date | null;
    createdAt: Date;
    updatedAt: Date;
}
export interface ISaleReturnItem {
    id: string;
    saleReturnId: string;
    saleItemId?: string | null;
    productId: string;
    quantity: number;
    restockedQuantity: number;
    unitRefund: Decimal;
    unitCostAtReturn: Decimal;
    totalRefund: Decimal;
    createdAt: Date;
    updatedAt: Date;
}
export interface ICreateReturnData {
    saleId: string;
    reason?: string;
    items: Array<{
        saleItemId?: string;
        productId: string;
        quantity: number;
        unitRefund: number;
        unitCostAtReturn: number;
    }>;
    discountAmount?: number;
    restockToInventory?: boolean;
    notes?: string;
}
export interface IUpdateReturnData {
    reason?: string;
    notes?: string;
}
export interface IApproveReturnData {
    refundMethod: 'CASH' | 'STORE_CREDIT' | 'EXCHANGE' | 'TRANSFER';
    processedById: string;
    notes?: string;
}
export interface IReturnQueryOptions {
    page?: number;
    limit?: number;
    status?: string;
    customerId?: string;
    saleId?: string;
    sortBy?: 'createdAt' | 'totalRefund' | 'returnNumber';
    sortOrder?: 'asc' | 'desc';
    startDate?: Date;
    endDate?: Date;
}
export interface IReturnStatistics {
    totalReturns: number;
    pendingReturns: number;
    approvedReturns: number;
    rejectedReturns: number;
    completedReturns: number;
    totalRefunded: number;
    averageRefundValue: number;
    returnRate: number;
}
//# sourceMappingURL=ISaleReturn.d.ts.map