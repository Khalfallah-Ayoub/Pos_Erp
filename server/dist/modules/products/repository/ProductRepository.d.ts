import { PrismaClient } from '@prisma/client';
import { IProductRepository, IProduct, ICreateProductData, IUpdateProductData, IProductQueryOptions, IProductStatistics } from '../interfaces';
/**
 * Product Repository
 * Repository Pattern: Handles all database operations for Product entity
 * Single Responsibility: Only database operations
 * Dependency Inversion: Implements IProductRepository interface
 */
export declare class ProductRepository implements IProductRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    findById(id: string): Promise<IProduct | null>;
    findWithDetails(id: string): Promise<IProduct | null>;
    findByCode(code: string): Promise<IProduct | null>;
    findByBarcode(barcode: string): Promise<IProduct | null>;
    create(data: ICreateProductData): Promise<IProduct>;
    update(id: string, data: IUpdateProductData): Promise<IProduct>;
    softDelete(id: string): Promise<void>;
    restore(id: string): Promise<void>;
    findAll(options?: IProductQueryOptions): Promise<{
        products: IProduct[];
        total: number;
    }>;
    findByCategory(categoryId: string): Promise<IProduct[]>;
    findLowStock(limit?: number): Promise<IProduct[]>;
    search(query: string, limit?: number): Promise<IProduct[]>;
    getBalance(productId: string): Promise<number>;
    updateStock(productId: string, newQuantity: number, reason?: string): Promise<IProduct>;
    getStatistics(): Promise<IProductStatistics>;
    /**
     * Get price history for a product
     */
    getPriceHistory(productId: string): Promise<any[]>;
}
//# sourceMappingURL=ProductRepository.d.ts.map