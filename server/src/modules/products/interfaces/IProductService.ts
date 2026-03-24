import { IProduct, ICreateProductData, IUpdateProductData, IProductQueryOptions, IProductStatistics } from './IProduct';

/**
 * Product Service Contract
 */
export interface IProductService {
  // CRUD
  createProduct(data: ICreateProductData): Promise<IProduct>;
  updateProduct(id: string, data: IUpdateProductData): Promise<IProduct>;
  deleteProduct(id: string): Promise<void>;
  restoreProduct(id: string): Promise<void>;

  // Fetch
  getProductById(id: string): Promise<IProduct>;
  getProductByCode(code: string): Promise<IProduct | null>;
  getProductByBarcode(barcode: string): Promise<IProduct | null>;
  getAllProducts(options?: IProductQueryOptions): Promise<{ products: IProduct[]; total: number; pagination: any }>;
  getProductDetails(id: string): Promise<IProduct>;

  // Advanced queries
  searchProducts(query: string): Promise<IProduct[]>;
  getProductsByCategory(categoryId: string): Promise<IProduct[]>;
  getLowStockProducts(): Promise<IProduct[]>;
  getProductStatistics(): Promise<IProductStatistics>;

  // Price management
  updatePrice(id: string, costPrice?: number, sellingPrice?: number, wholesalePrice?: number | null, reason?: string): Promise<IProduct>;
  updateReorderLevel(id: string, minStock: number, maxStock?: number | null): Promise<IProduct>;
  getPriceHistory(productId: string): Promise<any[]>;

  // Validation
  validateCategoryExists(categoryId: string): Promise<void>;
  validateSupplierExists(supplierId: string): Promise<void>;
}
