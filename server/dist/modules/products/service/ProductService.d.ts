import { IProductService, IProductRepository, ICategoryRepository, IProduct, ICreateProductData, IUpdateProductData, IProductQueryOptions, IProductStatistics } from '../interfaces';
import { INotificationService } from '../../notifications/interfaces';
import { UserRepository } from '../../auth/repository';
/**
 * Custom Error Classes for Product Operations
 */
export declare class ProductNotFoundError extends Error {
    constructor(id: string);
}
export declare class DuplicateProductError extends Error {
    constructor(field: string, value: string);
}
export declare class InvalidPriceError extends Error {
    constructor(message: string);
}
export declare class CategoryNotFoundError extends Error {
    constructor(id: string);
}
export declare class InvalidStockError extends Error {
    constructor(message: string);
}
/**
 * Product Service Implementation
 *
 * Design Patterns Applied:
 * - Repository Pattern: Data access abstraction via IProductRepository
 * - Service Layer Pattern: Business logic encapsulation
 *
 * SOLID Principles Applied:
 * - Single Responsibility: Only handles product business logic
 * - Open/Closed: Extensible via interface, closed for modification
 * - Dependency Inversion: Depends on IProductRepository abstraction
 */
export declare class ProductService implements IProductService {
    private readonly productRepository;
    private readonly categoryRepository;
    private readonly notificationService?;
    private readonly userRepository?;
    constructor(productRepository: IProductRepository, categoryRepository: ICategoryRepository, notificationService?: INotificationService | undefined, userRepository?: UserRepository | undefined);
    /**
     * Create a new product
     * Validates uniqueness of code and barcode
     * Validates category exists
     * Validates selling price > cost price
     */
    createProduct(data: ICreateProductData): Promise<IProduct>;
    /**
     * Update an existing product
     * Smart duplicate checking: only check if field actually changed
     */
    updateProduct(id: string, data: IUpdateProductData): Promise<IProduct>;
    /**
     * Soft delete a product
     */
    deleteProduct(id: string): Promise<void>;
    /**
     * Restore a soft-deleted product
     */
    restoreProduct(id: string): Promise<void>;
    /**
     * Get product by ID
     */
    getProductById(id: string): Promise<IProduct>;
    /**
     * Get product by code (may return null)
     */
    getProductByCode(code: string): Promise<IProduct | null>;
    /**
     * Get product by barcode (may return null)
     */
    getProductByBarcode(barcode: string): Promise<IProduct | null>;
    /**
     * Get all products with pagination
     */
    getAllProducts(options?: IProductQueryOptions): Promise<{
        products: IProduct[];
        total: number;
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    /**
     * Get product details with relations
     */
    getProductDetails(id: string): Promise<IProduct>;
    /**
     * Search products by name, code, or barcode
     */
    searchProducts(query: string): Promise<IProduct[]>;
    /**
     * Get products by category
     */
    getProductsByCategory(categoryId: string): Promise<IProduct[]>;
    /**
     * Get low stock products
     */
    getLowStockProducts(): Promise<IProduct[]>;
    /**
     * Get product statistics
     */
    getProductStatistics(): Promise<IProductStatistics>;
    /**
     * Update product prices
     * Validates prices and creates history entry
     */
    updatePrice(id: string, costPrice?: number, sellingPrice?: number, wholesalePrice?: number | null, reason?: string): Promise<IProduct>;
    /**
     * Update reorder level
     */
    updateReorderLevel(id: string, minStock: number, maxStock?: number | null): Promise<IProduct>;
    /**
     * Get price history for a product
     */
    getPriceHistory(productId: string): Promise<any[]>;
    /**
     * Validate category exists
     */
    validateCategoryExists(categoryId: string): Promise<void>;
    /**
     * Validate supplier exists (placeholder - implement as needed)
     */
    validateSupplierExists(supplierId: string): Promise<void>;
}
//# sourceMappingURL=ProductService.d.ts.map