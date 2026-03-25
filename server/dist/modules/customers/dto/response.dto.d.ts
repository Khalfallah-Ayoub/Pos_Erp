import { ICustomer, ICustomerStatement, ICustomerStatistics } from '../interfaces';
/**
 * Response DTO for single customer
 * Converts Decimal to number for JSON serialization
 */
export declare class CustomerResponseDto {
    id: string;
    name: string;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    locationNote?: string | null;
    totalPurchases: number;
    totalDebt: number;
    creditLimit?: number | null;
    notes?: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
    constructor(customer: ICustomer);
    static fromEntity(customer: ICustomer): CustomerResponseDto;
    static fromEntities(customers: ICustomer[]): CustomerResponseDto[];
}
/**
 * Response DTO for customer statement
 */
export declare class CustomerStatementResponseDto {
    customerId: string;
    customerName: string;
    totalPurchases: number;
    totalDebt: number;
    outstandingDebts: number;
    creditLimit?: number | null;
    creditLimitUsed: number;
    creditLimitRemaining: number;
    constructor(statement: ICustomerStatement);
    static fromEntity(statement: ICustomerStatement): CustomerStatementResponseDto;
}
/**
 * Response DTO for customer statistics
 */
export declare class CustomerStatisticsResponseDto {
    totalCustomers: number;
    activeCustomers: number;
    customersWithDebt: number;
    totalDebtAmount: number;
    totalPurchasesAmount: number;
    averageBalance: number;
    averageCreditUsage: number;
    constructor(stats: ICustomerStatistics);
    static fromEntity(stats: ICustomerStatistics): CustomerStatisticsResponseDto;
}
//# sourceMappingURL=response.dto.d.ts.map