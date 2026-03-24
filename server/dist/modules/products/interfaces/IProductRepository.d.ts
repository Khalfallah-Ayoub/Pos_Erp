import { IProduct, IProductQueryOptions, ICreateProductData, IUpdateProductData, IProductStatistics } from './IProduct';
/**
 * Product Repository Contract
 */
export interface IProductRepository {
    findById(id: string): Promise<IProduct | null>;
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
    findWithDetails(id: string): Promise<IProduct | null>;
    getPriceHistory(productId: string): Promise<any[]>;
}
//# sourceMappingURL=IProductRepository.d.ts.map