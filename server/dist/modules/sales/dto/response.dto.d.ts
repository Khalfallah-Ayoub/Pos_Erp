import { ISale, ISaleItem, ISaleStatistics, ISaleBalance } from '../interfaces';
/**
 * Sale response DTO
 * Converts database entities to API-safe response objects
 */
export declare class SaleResponseDto {
    id: string;
    invoiceNumber: string;
    customerId?: string | null;
    sellerId: string;
    shiftId?: string | null;
    subtotal: number;
    discountAmount: number;
    discountPercent?: number | null;
    taxAmount: number;
    total: number;
    paymentMethod: string;
    paidAmount: number;
    remainingAmount: number;
    status: string;
    notes?: string | null;
    needsDelivery: boolean;
    createdAt: Date;
    updatedAt: Date;
    constructor(sale: ISale);
    static fromEntity(sale: ISale): SaleResponseDto;
    static fromEntities(sales: ISale[]): SaleResponseDto[];
}
/**
 * Sale with items response DTO
 */
export declare class SaleWithItemsResponseDto extends SaleResponseDto {
    items: SaleItemResponseDto[];
    constructor(sale: ISale);
    static fromEntity(sale: ISale): SaleWithItemsResponseDto;
    static fromEntities(sales: ISale[]): SaleWithItemsResponseDto[];
}
/**
 * Sale item response DTO
 */
export declare class SaleItemResponseDto {
    id: string;
    saleId: string;
    productId: string;
    quantity: number;
    unitPrice: number;
    costPrice: number;
    originalCostPrice: number;
    discount: number;
    total: number;
    constructor(item: ISaleItem);
    static fromEntity(item: ISaleItem): SaleItemResponseDto;
    static fromEntities(items: ISaleItem[]): SaleItemResponseDto[];
}
/**
 * Sale statistics response DTO
 */
export declare class SaleStatisticsResponseDto {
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
    constructor(stats: ISaleStatistics);
    static fromEntity(stats: ISaleStatistics): SaleStatisticsResponseDto;
}
/**
 * Sale balance response DTO
 */
export declare class SaleBalanceResponseDto {
    totalAmount: number;
    paidAmount: number;
    remainingAmount: number;
    paymentMethod: string;
    status: string;
    constructor(balance: ISaleBalance);
    static fromEntity(balance: ISaleBalance): SaleBalanceResponseDto;
}
//# sourceMappingURL=response.dto.d.ts.map