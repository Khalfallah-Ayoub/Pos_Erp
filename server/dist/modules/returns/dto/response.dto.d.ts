import { ISaleReturn, ISaleReturnItem } from '../interfaces';
export declare class ReturnResponseDto {
    id: string;
    returnNumber: string;
    saleId: string;
    customerId?: string | null;
    processedById?: string | null;
    reason?: string | null;
    status: string;
    subtotal: number;
    discountAmount: number;
    totalRefund: number;
    refundMethod?: string | null;
    restockToInventory: boolean;
    notes?: string | null;
    itemCount: number;
    createdAt: Date;
    updatedAt: Date;
    constructor(data: Partial<ISaleReturn> & {
        items?: ISaleReturnItem[];
    });
    private decimalToNumber;
    static fromEntity(data: ISaleReturn & {
        items?: ISaleReturnItem[];
    }): ReturnResponseDto;
    static fromEntities(items: (ISaleReturn & {
        items?: ISaleReturnItem[];
    })[]): ReturnResponseDto[];
}
export declare class ReturnItemResponseDto {
    id: string;
    saleReturnId: string;
    saleItemId?: string | null;
    productId: string;
    quantity: number;
    restockedQuantity: number;
    unitRefund: number;
    unitCostAtReturn: number;
    totalRefund: number;
    constructor(data: ISaleReturnItem);
    private decimalToNumber;
    static fromEntity(data: ISaleReturnItem): ReturnItemResponseDto;
    static fromEntities(items: ISaleReturnItem[]): ReturnItemResponseDto[];
}
//# sourceMappingURL=response.dto.d.ts.map