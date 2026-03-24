import { Decimal } from '@prisma/client/runtime/library';
/**
 * Core Supplier Entity Interface
 * Represents the supplier data structure in the database
 */
export interface ISupplier {
    id: string;
    name: string;
    phone: string | null;
    email: string | null;
    address: string | null;
    taxNumber: string | null;
    notes: string | null;
    balance: Decimal;
    isActive: boolean;
    localId: string | null;
    isSynced: boolean;
    syncedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
}
/**
 * Purchase Order Summary for Supplier Relations
 */
export interface IPurchaseOrderSummary {
    id: string;
    orderNumber: string;
    status: string;
    total: Decimal;
    paidAmount: Decimal;
    remainingAmount: Decimal;
    orderedAt: Date | null;
}
/**
 * Supplier with its Relations
 */
export interface ISupplierWithRelations extends ISupplier {
    purchaseOrders?: IPurchaseOrderSummary[];
    paymentsCount?: number;
    totalPurchases?: Decimal;
}
/**
 * Data required to create a new supplier
 */
export interface ICreateSupplierData {
    name: string;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
    taxNumber?: string | null;
    notes?: string | null;
    balance?: number;
}
/**
 * Data for updating an existing supplier
 */
export interface IUpdateSupplierData {
    name?: string;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
    taxNumber?: string | null;
    notes?: string | null;
    balance?: number;
    isActive?: boolean;
}
/**
 * Query options for fetching suppliers
 */
export interface ISupplierQueryOptions {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: boolean;
    sortBy?: 'name' | 'balance' | 'createdAt';
    sortOrder?: 'asc' | 'desc';
}
/**
 * Supplier Statistics
 */
export interface ISupplierStatistics {
    totalSuppliers: number;
    activeSuppliers: number;
    inactiveSuppliers: number;
    totalBalance: Decimal;
    suppliersWithDebt: number;
}
//# sourceMappingURL=ISupplier.d.ts.map