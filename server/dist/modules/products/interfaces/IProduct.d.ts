import { Decimal } from '@prisma/client/runtime/library';
/**
 * Product Entity Interface
 */
export interface IProduct {
    id: string;
    code: string | null;
    name: string;
    description: string | null;
    barcode: string | null;
    sku: string | null;
    costPrice: Decimal;
    sellingPrice: Decimal;
    wholesalePrice: Decimal | null;
    currentStock: number;
    minStock: number;
    maxStock: number | null;
    unit: string;
    categoryId: string | null;
    preferredSupplierId: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
}
/**
 * Product with Relations
 */
export interface IProductWithRelations extends IProduct {
    category?: any;
    preferredSupplier?: any;
}
/**
 * Data to create product
 */
export interface ICreateProductData {
    code: string;
    name: string;
    description?: string | null;
    barcode?: string | null;
    sku?: string | null;
    costPrice: number;
    sellingPrice: number;
    wholesalePrice?: number | null;
    currentStock?: number;
    minStock?: number;
    maxStock?: number | null;
    unit?: string;
    categoryId: string;
    preferredSupplierId?: string | null;
}
/**
 * Data to update product
 */
export interface IUpdateProductData {
    code?: string;
    name?: string;
    description?: string | null;
    barcode?: string | null;
    sku?: string | null;
    costPrice?: number;
    sellingPrice?: number;
    wholesalePrice?: number | null;
    minStock?: number;
    maxStock?: number | null;
    unit?: string;
    categoryId?: string;
    preferredSupplierId?: string | null;
    isActive?: boolean;
}
/**
 * Product query options
 */
export interface IProductQueryOptions {
    page?: number;
    limit?: number;
    search?: string;
    categoryId?: string;
    isActive?: boolean;
    inStock?: boolean;
    lowStock?: boolean;
    sortBy?: 'name' | 'costPrice' | 'sellingPrice' | 'currentStock' | 'createdAt';
    sortOrder?: 'asc' | 'desc';
}
/**
 * Product Statistics
 */
export interface IProductStatistics {
    totalProducts: number;
    activeProducts: number;
    totalValue: Decimal;
    lowStockCount: number;
    averageCostPrice: Decimal;
    averageSellingPrice: Decimal;
}
//# sourceMappingURL=IProduct.d.ts.map