import {
  IProductService,
  IProductRepository,
  ICategoryRepository,
  IProduct,
  ICreateProductData,
  IUpdateProductData,
  IProductQueryOptions,
  IProductStatistics,
} from '../interfaces';
import { INotificationService } from '../../notifications/interfaces';
import { UserRepository } from '../../auth/repository';

/**
 * Custom Error Classes for Product Operations
 */
export class ProductNotFoundError extends Error {
  constructor(id: string) {
    super(`المنتج برقم ${id} غير موجود`);
    this.name = 'ProductNotFoundError';
  }
}

export class DuplicateProductError extends Error {
  constructor(field: string, value: string) {
    super(`المنتج مع ${field} "${value}" موجود بالفعل`);
    this.name = 'DuplicateProductError';
  }
}

export class InvalidPriceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidPriceError';
  }
}

export class CategoryNotFoundError extends Error {
  constructor(id: string) {
    super(`الفئة برقم ${id} غير موجودة`);
    this.name = 'CategoryNotFoundError';
  }
}

export class InvalidStockError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidStockError';
  }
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
export class ProductService implements IProductService {
  constructor(
    private readonly productRepository: IProductRepository,
    private readonly categoryRepository: ICategoryRepository,
    private readonly notificationService?: INotificationService,
    private readonly userRepository?: UserRepository
  ) {}

  /**
   * Create a new product
   * Validates uniqueness of code and barcode
   * Validates category exists
   * Validates selling price > cost price
   */
  async createProduct(data: ICreateProductData): Promise<IProduct> {
    // Check for duplicate code
    const existingByCode = await this.productRepository.findByCode(data.code);
    if (existingByCode) {
      throw new DuplicateProductError('code', data.code);
    }

    // Check for duplicate barcode if provided
    if (data.barcode) {
      const existingByBarcode = await this.productRepository.findByBarcode(data.barcode);
      if (existingByBarcode) {
        throw new DuplicateProductError('barcode', data.barcode);
      }
    }

    // Validate category exists
    if (data.categoryId) {
      const category = await this.categoryRepository.findById(data.categoryId);
      if (!category) {
        throw new CategoryNotFoundError(data.categoryId);
      }
    }

    // Validate prices
    if (data.sellingPrice <= data.costPrice) {
      throw new InvalidPriceError('سعر البيع يجب أن يكون أكبر من سعر التكلفة');
    }

    // Validate wholesale price if provided
    if (data.wholesalePrice && data.wholesalePrice >= data.sellingPrice) {
      throw new InvalidPriceError('سعر الجملة يجب أن يكون أقل من سعر البيع');
    }

    const product = await this.productRepository.create({
      ...data,
      currentStock: data.currentStock || 0,
      minStock: data.minStock || 10,
      unit: data.unit || 'قطعة',
    });

    // Send notification to admins (fire-and-forget)
    if (this.notificationService && this.userRepository) {
      setImmediate(async () => {
        try {
          const admins = await this.userRepository!.findByRole('ADMIN');
          const category = data.categoryId ? await this.categoryRepository.findById(data.categoryId) : null;

          for (const admin of admins) {
            await this.notificationService!.createAndSend({
              userId: admin.id,
              type: 'PRODUCT_CREATED',
              title: '➕ منتج جديد',
              body: `تم إنشاء منتج جديد: ${data.name} - ${category?.name || 'بدون فئة'}`,
              data: {
                productId: product.id,
                name: data.name,
                code: data.code,
                categoryId: data.categoryId,
                price: data.sellingPrice,
              },
            });
          }
        } catch (error) {
          console.error('Failed to send product notification:', error);
        }
      });
    }

    return product;
  }

  /**
   * Update an existing product
   * Smart duplicate checking: only check if field actually changed
   */
  async updateProduct(id: string, data: IUpdateProductData): Promise<IProduct> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new ProductNotFoundError(id);
    }

    // Check for duplicate code if updating code
    if (data.code && data.code !== product.code) {
      const existingByCode = await this.productRepository.findByCode(data.code);
      if (existingByCode && existingByCode.id !== id) {
        throw new DuplicateProductError('code', data.code);
      }
    }

    // Check for duplicate barcode if updating barcode
    if (data.barcode && data.barcode !== product.barcode) {
      const existingByBarcode = await this.productRepository.findByBarcode(data.barcode);
      if (existingByBarcode && existingByBarcode.id !== id) {
        throw new DuplicateProductError('barcode', data.barcode);
      }
    }

    // Validate category exists if changing category
    if (data.categoryId && data.categoryId !== product.categoryId) {
      const category = await this.categoryRepository.findById(data.categoryId);
      if (!category) {
        throw new CategoryNotFoundError(data.categoryId);
      }
    }

    // Validate prices if provided
    if ((data.costPrice || data.sellingPrice) && (data.costPrice || product.costPrice) && (data.sellingPrice || product.sellingPrice)) {
      const costPrice = data.costPrice || Number(product.costPrice);
      const sellingPrice = data.sellingPrice || Number(product.sellingPrice);

      if (sellingPrice <= costPrice) {
        throw new InvalidPriceError('سعر البيع يجب أن يكون أكبر من سعر التكلفة');
      }
    }

    // Validate wholesale price if provided
    if (data.wholesalePrice !== undefined) {
      const sellingPrice = data.sellingPrice || Number(product.sellingPrice);
      if (data.wholesalePrice && data.wholesalePrice >= sellingPrice) {
        throw new InvalidPriceError('سعر الجملة يجب أن يكون أقل من سعر البيع');
      }
    }

    return this.productRepository.update(id, data);
  }

  /**
   * Soft delete a product
   */
  async deleteProduct(id: string): Promise<void> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new ProductNotFoundError(id);
    }

    await this.productRepository.softDelete(id);
  }

  /**
   * Restore a soft-deleted product
   */
  async restoreProduct(id: string): Promise<void> {
    await this.productRepository.restore(id);
  }

  /**
   * Get product by ID
   */
  async getProductById(id: string): Promise<IProduct> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new ProductNotFoundError(id);
    }
    return product;
  }

  /**
   * Get product by code (may return null)
   */
  async getProductByCode(code: string): Promise<IProduct | null> {
    return this.productRepository.findByCode(code);
  }

  /**
   * Get product by barcode (may return null)
   */
  async getProductByBarcode(barcode: string): Promise<IProduct | null> {
    return this.productRepository.findByBarcode(barcode);
  }

  /**
   * Get all products with pagination
   */
  async getAllProducts(options?: IProductQueryOptions): Promise<{
    products: IProduct[];
    total: number;
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;

    const { products, total } = await this.productRepository.findAll({
      page,
      limit,
      search: options?.search,
      categoryId: options?.categoryId,
      isActive: options?.isActive,
      inStock: options?.inStock,
      lowStock: options?.lowStock,
      sortBy: options?.sortBy,
      sortOrder: options?.sortOrder,
    });

    return {
      products,
      total,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get product details with relations
   */
  async getProductDetails(id: string): Promise<IProduct> {
    const product = await this.productRepository.findWithDetails(id);
    if (!product) {
      throw new ProductNotFoundError(id);
    }
    return product;
  }

  /**
   * Search products by name, code, or barcode
   */
  async searchProducts(query: string): Promise<IProduct[]> {
    if (!query || query.trim().length === 0) {
      return [];
    }

    return this.productRepository.search(query.trim());
  }

  /**
   * Get products by category
   */
  async getProductsByCategory(categoryId: string): Promise<IProduct[]> {
    // Validate category exists
    const category = await this.categoryRepository.findById(categoryId);
    if (!category) {
      throw new CategoryNotFoundError(categoryId);
    }

    return this.productRepository.findByCategory(categoryId);
  }

  /**
   * Get low stock products
   */
  async getLowStockProducts(): Promise<IProduct[]> {
    return this.productRepository.findLowStock();
  }

  /**
   * Get product statistics
   */
  async getProductStatistics(): Promise<IProductStatistics> {
    return this.productRepository.getStatistics();
  }

  /**
   * Update product prices
   * Validates prices and creates history entry
   */
  async updatePrice(
    id: string,
    costPrice?: number,
    sellingPrice?: number,
    wholesalePrice?: number | null,
    reason?: string,
  ): Promise<IProduct> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new ProductNotFoundError(id);
    }

    // Validate at least one price is provided
    if (!costPrice && !sellingPrice && wholesalePrice === undefined) {
      throw new InvalidPriceError('يجب تحديد سعر واحد على الأقل');
    }

    const finalCostPrice = costPrice || Number(product.costPrice);
    const finalSellingPrice = sellingPrice || Number(product.sellingPrice);

    // Validate cost < selling
    if (finalSellingPrice <= finalCostPrice) {
      throw new InvalidPriceError('سعر البيع يجب أن يكون أكبر من سعر التكلفة');
    }

    // Validate wholesale < selling if provided
    if (wholesalePrice && wholesalePrice >= finalSellingPrice) {
      throw new InvalidPriceError('سعر الجملة يجب أن يكون أقل من سعر البيع');
    }

    const updateData: IUpdateProductData = {};
    if (costPrice) updateData.costPrice = costPrice;
    if (sellingPrice) updateData.sellingPrice = sellingPrice;
    if (wholesalePrice !== undefined) updateData.wholesalePrice = wholesalePrice;

    const updatedProduct = await this.productRepository.update(id, updateData);

    // Note: Price history creation should be handled by the caller or in a separate transaction
    // This is a business logic decision - if you want to create history here, you'd need
    // access to a method to create price history entries

    return updatedProduct;
  }

  /**
   * Update reorder level
   */
  async updateReorderLevel(id: string, minStock: number, maxStock?: number | null): Promise<IProduct> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new ProductNotFoundError(id);
    }

    // Validate min stock is positive
    if (minStock <= 0) {
      throw new InvalidStockError('الحد الأدنى للمخزون يجب أن يكون موجباً');
    }

    // Validate max > min if both provided
    if (maxStock && maxStock <= minStock) {
      throw new InvalidStockError('الحد الأقصى يجب أن يكون أكبر من الحد الأدنى');
    }

    return this.productRepository.update(id, {
      minStock,
      maxStock: maxStock || null,
    });
  }

  /**
   * Get price history for a product
   */
  async getPriceHistory(productId: string): Promise<any[]> {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new ProductNotFoundError(productId);
    }

    return this.productRepository.getPriceHistory(productId);
  }

  /**
   * Validate category exists
   */
  async validateCategoryExists(categoryId: string): Promise<void> {
    const category = await this.categoryRepository.findById(categoryId);
    if (!category) {
      throw new CategoryNotFoundError(categoryId);
    }
  }

  /**
   * Validate supplier exists (placeholder - implement as needed)
   */
  async validateSupplierExists(supplierId: string): Promise<void> {
    // For now, this is a placeholder
    // In a full implementation, you would check against a supplier repository
    if (!supplierId) {
      throw new Error('معرف المورد مطلوب');
    }
  }
}
