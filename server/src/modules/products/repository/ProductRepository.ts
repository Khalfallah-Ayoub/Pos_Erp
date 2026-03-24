import { PrismaClient, Prisma } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import {
  IProductRepository,
  IProduct,
  ICreateProductData,
  IUpdateProductData,
  IProductQueryOptions,
  IProductStatistics,
} from '../interfaces';

/**
 * Product Repository
 * Repository Pattern: Handles all database operations for Product entity
 * Single Responsibility: Only database operations
 * Dependency Inversion: Implements IProductRepository interface
 */
export class ProductRepository implements IProductRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<IProduct | null> {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });
    return product as IProduct | null;
  }

  async findWithDetails(id: string): Promise<IProduct | null> {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        preferredSupplier: true,
        _count: {
          select: {
            stockMovements: true,
            saleItems: true,
            purchaseOrderItems: true,
          },
        },
      },
    });
    return product as IProduct | null;
  }

  async findByCode(code: string): Promise<IProduct | null> {
    const product = await this.prisma.product.findFirst({
      where: {
        code: {
          equals: code,
          mode: 'insensitive',
        },
        deletedAt: null,
      },
    });
    return product as IProduct | null;
  }

  async findByBarcode(barcode: string): Promise<IProduct | null> {
    const product = await this.prisma.product.findFirst({
      where: {
        barcode: {
          equals: barcode,
          mode: 'insensitive',
        },
        deletedAt: null,
      },
    });
    return product as IProduct | null;
  }

  async create(data: ICreateProductData): Promise<IProduct> {
    const product = await this.prisma.product.create({
      data: {
        code: data.code,
        name: data.name,
        description: data.description || null,
        barcode: data.barcode || null,
        sku: data.sku || null,
        costPrice: new Decimal(data.costPrice),
        sellingPrice: new Decimal(data.sellingPrice),
        wholesalePrice: data.wholesalePrice ? new Decimal(data.wholesalePrice) : null,
        currentStock: data.currentStock || 0,
        minStock: data.minStock || 0,
        maxStock: data.maxStock || null,
        unit: data.unit || 'قطعة',
        categoryId: data.categoryId,
        preferredSupplierId: data.preferredSupplierId || null,
        isActive: true,
      },
    });
    return product as IProduct;
  }

  async update(id: string, data: IUpdateProductData): Promise<IProduct> {
    const product = await this.prisma.product.update({
      where: { id },
      data: {
        ...(data.code !== undefined && { code: data.code }),
        ...(data.name !== undefined && { name: data.name }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.barcode !== undefined && { barcode: data.barcode }),
        ...(data.sku !== undefined && { sku: data.sku }),
        ...(data.costPrice !== undefined && { costPrice: new Decimal(data.costPrice) }),
        ...(data.sellingPrice !== undefined && { sellingPrice: new Decimal(data.sellingPrice) }),
        ...(data.wholesalePrice !== undefined && {
          wholesalePrice: data.wholesalePrice ? new Decimal(data.wholesalePrice) : null,
        }),
        ...(data.minStock !== undefined && { minStock: data.minStock }),
        ...(data.maxStock !== undefined && { maxStock: data.maxStock }),
        ...(data.unit !== undefined && { unit: data.unit }),
        ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
        ...(data.preferredSupplierId !== undefined && { preferredSupplierId: data.preferredSupplierId }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
      },
    });
    return product as IProduct;
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.product.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false,
      },
    });
  }

  async restore(id: string): Promise<void> {
    await this.prisma.product.update({
      where: { id },
      data: {
        deletedAt: null,
        isActive: true,
      },
    });
  }

  async findAll(
    options?: IProductQueryOptions
  ): Promise<{ products: IProduct[]; total: number }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {
      deletedAt: null,
      ...(options?.isActive !== undefined && { isActive: options.isActive }),
      ...(options?.categoryId !== undefined && { categoryId: options.categoryId }),
      ...(options?.inStock !== undefined &&
        options.inStock && { currentStock: { gt: 0 } }),
      ...(options?.search && {
        OR: [
          { name: { contains: options.search, mode: 'insensitive' as Prisma.QueryMode } },
          { code: { contains: options.search, mode: 'insensitive' as Prisma.QueryMode } },
          { barcode: { contains: options.search, mode: 'insensitive' as Prisma.QueryMode } },
          { sku: { contains: options.search, mode: 'insensitive' as Prisma.QueryMode } },
        ],
      }),
    };

    const orderBy: Prisma.ProductOrderByWithRelationInput = {
      [options?.sortBy || 'createdAt']: options?.sortOrder || 'desc',
    };

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          category: true,
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return { products: products as IProduct[], total };
  }

  async findByCategory(categoryId: string): Promise<IProduct[]> {
    const products = await this.prisma.product.findMany({
      where: {
        categoryId,
        deletedAt: null,
        isActive: true,
      },
      orderBy: { name: 'asc' },
      include: {
        category: true,
      },
    });
    return products as IProduct[];
  }

  async findLowStock(limit: number = 10): Promise<IProduct[]> {
    const products = await this.prisma.product.findMany({
      where: {
        deletedAt: null,
        isActive: true,
      },
      orderBy: { currentStock: 'asc' },
    });

    // Filter products where currentStock <= minStock
    const lowStockProducts = products.filter((p) => p.currentStock <= p.minStock).slice(0, limit);
    return lowStockProducts as IProduct[];
  }

  async search(query: string, limit: number = 20): Promise<IProduct[]> {
    const products = await this.prisma.product.findMany({
      where: {
        deletedAt: null,
        isActive: true,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { code: { contains: query, mode: 'insensitive' } },
          { barcode: { contains: query, mode: 'insensitive' } },
          { sku: { contains: query, mode: 'insensitive' } },
        ],
      },
      orderBy: { name: 'asc' },
      take: limit,
      include: {
        category: true,
      },
    });
    return products as IProduct[];
  }

  async getBalance(productId: string): Promise<number> {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: { currentStock: true },
    });
    return product?.currentStock || 0;
  }

  async updateStock(productId: string, newQuantity: number, reason?: string): Promise<IProduct> {
    const product = await this.prisma.product.update({
      where: { id: productId },
      data: {
        currentStock: newQuantity,
      },
    });
    return product as IProduct;
  }

  async getStatistics(): Promise<IProductStatistics> {
    const [total, active, productsForStats, totalValueData, avgCostData, avgSellingData] = await Promise.all([
      this.prisma.product.count({ where: { deletedAt: null } }),
      this.prisma.product.count({ where: { isActive: true, deletedAt: null } }),
      this.prisma.product.findMany({
        where: { deletedAt: null, isActive: true },
        select: { costPrice: true, currentStock: true, minStock: true },
      }),
      this.prisma.product.aggregate({
        where: { deletedAt: null, isActive: true },
        _sum: {
          currentStock: true,
        },
      }),
      this.prisma.product.aggregate({
        where: { deletedAt: null },
        _avg: { costPrice: true },
      }),
      this.prisma.product.aggregate({
        where: { deletedAt: null },
        _avg: { sellingPrice: true },
      }),
    ]);

    // Count products where currentStock <= minStock
    const lowStockCount = productsForStats.filter((p) => p.currentStock <= p.minStock).length;

    // Calculate total value (sum of costPrice * currentStock)
    const productsForValue = await this.prisma.product.findMany({
      where: { deletedAt: null, isActive: true },
      select: { costPrice: true, currentStock: true },
    });

    let totalValue = new Decimal(0);
    for (const product of productsForValue) {
      totalValue = totalValue.plus(new Decimal(product.costPrice).times(product.currentStock));
    }

    return {
      totalProducts: total,
      activeProducts: active,
      totalValue,
      lowStockCount,
      averageCostPrice: avgCostData._avg.costPrice || new Decimal(0),
      averageSellingPrice: avgSellingData._avg.sellingPrice || new Decimal(0),
    };
  }

  /**
   * Get price history for a product
   */
  async getPriceHistory(productId: string): Promise<any[]> {
    return this.prisma.productPriceHistory.findMany({
      where: { productId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
