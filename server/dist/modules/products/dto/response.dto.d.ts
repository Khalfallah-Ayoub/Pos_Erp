import { IProduct, ICategory, IProductStatistics } from '../interfaces';
import { IStockMovement, IInventorySummary } from '../interfaces';
/**
 * Product Response DTO
 */
export declare class ProductResponseDto {
    id: string;
    code: string | null;
    name: string;
    description: string | null;
    barcode: string | null;
    sku: string | null;
    costPrice: number;
    sellingPrice: number;
    wholesalePrice: number | null;
    currentStock: number;
    minStock: number;
    maxStock: number | null;
    unit: string;
    categoryId: string | null;
    preferredSupplierId: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    constructor(product: IProduct);
    static fromEntity(product: IProduct): ProductResponseDto;
    static fromEntities(products: IProduct[]): ProductResponseDto[];
}
/**
 * Category Response DTO
 */
export declare class CategoryResponseDto {
    id: string;
    name: string;
    description: string | null;
    parentId: string | null;
    createdAt: Date;
    updatedAt: Date;
    children?: CategoryResponseDto[];
    productCount?: number;
    constructor(category: ICategory);
    static fromEntity(category: ICategory): CategoryResponseDto;
    static fromEntities(categories: ICategory[]): CategoryResponseDto[];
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
    reason: string | null;
    reference: string | null;
    createdById: string | null;
    createdAt: Date;
    constructor(movement: IStockMovement);
    static fromEntity(movement: IStockMovement): StockMovementResponseDto;
    static fromEntities(movements: IStockMovement[]): StockMovementResponseDto[];
}
/**
 * Product Statistics Response DTO
 */
export declare class ProductStatisticsResponseDto {
    totalProducts: number;
    activeProducts: number;
    totalValue: number;
    lowStockCount: number;
    averageCostPrice: number;
    averageSellingPrice: number;
    constructor(stats: IProductStatistics);
    static fromEntity(stats: IProductStatistics): ProductStatisticsResponseDto;
}
/**
 * Inventory Summary Response DTO
 */
export declare class InventorySummaryResponseDto {
    totalItems: number;
    totalValue: number;
    lowStockProducts: number;
    overStockProducts: number;
    averageStockLevel: number;
    constructor(summary: IInventorySummary);
    static fromEntity(summary: IInventorySummary): InventorySummaryResponseDto;
}
//# sourceMappingURL=response.dto.d.ts.map