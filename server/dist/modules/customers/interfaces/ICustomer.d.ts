import { Decimal } from '@prisma/client/runtime/library';
import { Sale, Debt, Task, SaleReturn } from '@prisma/client';
export interface ICustomer {
    id: string;
    name: string;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
    latitude?: Decimal | null;
    longitude?: Decimal | null;
    locationNote?: string | null;
    totalPurchases: Decimal;
    totalDebt: Decimal;
    creditLimit?: Decimal | null;
    notes?: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
    sales?: Sale[];
    debts?: Debt[];
    deliveryTasks?: Task[];
    saleReturns?: SaleReturn[];
}
export interface ICreateCustomerData {
    name: string;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
    latitude?: number;
    longitude?: number;
    locationNote?: string | null;
    creditLimit?: number;
    notes?: string | null;
}
export interface IUpdateCustomerData {
    name?: string;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
    latitude?: number;
    longitude?: number;
    locationNote?: string | null;
    creditLimit?: number;
    notes?: string | null;
}
export interface ICustomerQueryOptions {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: 'name' | 'totalPurchases' | 'totalDebt' | 'createdAt';
    sortOrder?: 'asc' | 'desc';
    includeDeleted?: boolean;
    withDebt?: boolean;
    highValue?: boolean;
    creditExceeded?: boolean;
}
export interface ICustomerStatement {
    customer: ICustomer;
    totalPurchases: number;
    totalDebt: number;
    outstandingDebts: number;
    creditLimitUsed: number;
    creditLimitRemaining: number;
}
export interface ICustomerStatistics {
    totalCustomers: number;
    activeCustomers: number;
    customersWithDebt: number;
    totalDebtAmount: number;
    totalPurchasesAmount: number;
    averageBalance: number;
    averageCreditUsage: number;
}
//# sourceMappingURL=ICustomer.d.ts.map