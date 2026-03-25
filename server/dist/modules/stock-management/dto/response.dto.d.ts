import { IStockBalance, IStockMovement, IStockAlert, AlertLevel } from '../interfaces';
/**
 * Stock Balance Response DTO
 */
export declare class StockBalanceResponseDto {
    id: string;
    productId: string;
    productName: string;
    code: string | null;
    costPrice: number;
    sellingPrice: number;
    unit: string;
    currentStock: number;
    minStock: number;
    maxStock?: number | null;
    alertLevel: AlertLevel;
    daysToStockout?: number;
    value: number;
    constructor(balance: IStockBalance);
    static fromEntity(balance: IStockBalance): StockBalanceResponseDto;
    static fromEntities(balances: IStockBalance[]): StockBalanceResponseDto[];
}
/**
 * Stock Movement Response DTO
 */
export declare class StockMovementResponseDto {
    id: string;
    productId: string;
    type: string;
    quantity: number;
    previousStock: number;
    newStock: number;
    reason?: string | null;
    reference?: string | null;
    createdBy?: string | null;
    createdAt: Date;
    constructor(movement: IStockMovement);
    static fromEntity(movement: IStockMovement): StockMovementResponseDto;
    static fromEntities(movements: IStockMovement[]): StockMovementResponseDto[];
}
/**
 * Stock Alert Response DTO
 */
export declare class StockAlertResponseDto {
    productId: string;
    productName: string;
    currentStock: number;
    minStock: number;
    maxStock?: number | null;
    level: AlertLevel;
    message: string;
    daysToStockout?: number;
    suggestedAction?: string;
    constructor(alert: IStockAlert);
    static fromEntity(alert: IStockAlert): StockAlertResponseDto;
    static fromEntities(alerts: IStockAlert[]): StockAlertResponseDto[];
}
//# sourceMappingURL=response.dto.d.ts.map