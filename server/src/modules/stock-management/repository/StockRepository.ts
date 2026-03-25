import { PrismaClient, Prisma } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import {
  IStockBalance,
  IStockRepository,
  IStockQueryOptions,
  IInventoryValuation,
  IInventorySummary,
  AlertLevel,
} from '../interfaces';

/**
 * Stock Repository - Data Access Layer
 * معالجة جميع استعلامات المخزون والأرصدة
 */
export class StockRepository implements IStockRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * احصل على رصيد منتج واحد
   */
  async getBalance(productId: string): Promise<IStockBalance> {
    const product = await this.prisma.product.findUniqueOrThrow({
      where: { id: productId },
      include: { category: true },
    });

    if (!product) {
      throw new Error(`Product ${productId} not found`);
    }

    const value = new Decimal(product.currentStock).times(product.costPrice);
    const alertLevel = this.calculateAlertLevel(product.currentStock, product.minStock, product.maxStock);

    return {
      productId: product.id,
      product: {
        id: product.id,
        name: product.name,
        code: product.code || '',
        costPrice: product.costPrice,
        sellingPrice: product.sellingPrice,
        unit: product.unit,
      },
      currentStock: product.currentStock,
      minStock: product.minStock,
      maxStock: product.maxStock,
      alertLevel,
      value,
    };
  }

  /**
   * احصل على أرصدة جميع المنتجات مع التصفية والترقيم
   */
  async getBalances(options?: IStockQueryOptions): Promise<{
    balances: IStockBalance[];
    total: number;
    pagination: any;
  }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {
      deletedAt: null,
      ...(options?.categoryId && { categoryId: options.categoryId }),
      ...(options?.search && {
        OR: [
          { name: { contains: options.search, mode: 'insensitive' } },
          { code: { contains: options.search, mode: 'insensitive' } },
        ],
      }),
    };

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        include: { category: true },
        orderBy: this.getOrderBy(options?.sortBy || 'name', options?.sortOrder || 'asc'),
      }),
      this.prisma.product.count({ where }),
    ]);

    const balances = products.map(p => {
      const alertLevel = this.calculateAlertLevel(p.currentStock, p.minStock, p.maxStock);
      const value = new Decimal(p.currentStock).times(p.costPrice);
      return {
        productId: p.id,
        product: {
          id: p.id,
          name: p.name,
          code: p.code || '',
          costPrice: p.costPrice,
          sellingPrice: p.sellingPrice,
          unit: p.unit,
        },
        currentStock: p.currentStock,
        minStock: p.minStock,
        maxStock: p.maxStock,
        alertLevel,
        value,
      };
    });

    // Filter by alert level if specified
    let filtered = balances;
    if (options?.alertLevel) {
      filtered = balances.filter(b => b.alertLevel === options.alertLevel);
    }

    return {
      balances: filtered.slice(0, limit),
      total: filtered.length,
      pagination: {
        page,
        limit,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
      },
    };
  }

  /**
   * الحصول على قيمة المخزون الإجمالية
   */
  async getValuation(): Promise<IInventoryValuation> {
    const products = await this.prisma.product.findMany({
      where: { deletedAt: null },
      include: { category: true },
    });

    const byCategory: any[] = [];
    let totalValue = new Decimal(0);
    let totalItems = 0;

    // Group by category
    const grouped = new Map<string, typeof products>();
    for (const product of products) {
      const categoryId = product.categoryId || 'uncategorized';
      if (!grouped.has(categoryId)) {
        grouped.set(categoryId, []);
      }
      grouped.get(categoryId)!.push(product);
    }

    // Calculate per category
    for (const [categoryId, prods] of grouped.entries()) {
      let categoryValue = new Decimal(0);
      let categoryItems = 0;

      for (const p of prods) {
        const value = new Decimal(p.currentStock).times(p.costPrice);
        categoryValue = categoryValue.plus(value);
        categoryItems += p.currentStock;
        totalValue = totalValue.plus(value);
        totalItems += p.currentStock;
      }

      byCategory.push({
        categoryId,
        categoryName: prods[0]?.category?.name || 'بدون فئة',
        totalItems: categoryItems,
        totalValue: categoryValue,
        percentage: totalItems > 0 ? (categoryItems / totalItems) * 100 : 0,
      });
    }

    // Top products by value
    const topProducts = products
      .map(p => ({
        productId: p.id,
        productName: p.name,
        code: p.code,
        quantity: p.currentStock,
        value: new Decimal(p.currentStock).times(p.costPrice),
      }))
      .sort((a, b) => Number(b.value.minus(a.value)))
      .slice(0, 10);

    // Low value products
    const lowValueProducts = products
      .filter(p => p.currentStock > 0)
      .map(p => ({
        productId: p.id,
        productName: p.name,
        quantity: p.currentStock,
        value: new Decimal(p.currentStock).times(p.costPrice),
      }))
      .sort((a, b) => Number(a.value.minus(b.value)))
      .slice(0, 10);

    return {
      totalItems,
      totalValue,
      byCategory,
      topProducts,
      lowValueProducts,
    };
  }

  /**
   * ملخص المخزون
   */
  async getSummary(): Promise<IInventorySummary> {
    const [total, active, valuation] = await Promise.all([
      this.prisma.product.count({ where: { deletedAt: null } }),
      this.prisma.product.count({ where: { isActive: true, deletedAt: null } }),
      this.getValuation(),
    ]);

    return {
      total,
      active,
      lowStock: 0,
      overstock: 0,
      totalValue: valuation.totalValue,
      byCategory: valuation.byCategory.map(c => ({
        categoryName: c.categoryName,
        count: c.totalItems,
        value: c.totalValue,
      })),
    };
  }

  /**
   * المنتجات ذات المخزون المنخفض
   */
  async getLowStockProducts(limit = 20): Promise<IStockBalance[]> {
    const products = await this.prisma.product.findMany({
      where: {
        deletedAt: null,
        currentStock: {
          lte: this.prisma.product.fields.minStock, // This will need fix
        },
      },
      take: limit,
      include: { category: true },
    });

    return products.map(p => {
      const value = new Decimal(p.currentStock).times(p.costPrice);
      return {
        productId: p.id,
        product: {
          id: p.id,
          name: p.name,
          code: p.code || '',
          costPrice: p.costPrice,
          sellingPrice: p.sellingPrice,
          unit: p.unit,
        },
        currentStock: p.currentStock,
        minStock: p.minStock,
        maxStock: p.maxStock,
        alertLevel: AlertLevel.CRITICAL,
        value,
      };
    });
  }

  /**
   * المنتجات ذات المخزون الزائد
   */
  async getOverstockProducts(limit = 20): Promise<IStockBalance[]> {
    const products = await this.prisma.product.findMany({
      where: {
        deletedAt: null,
        maxStock: { not: null },
        currentStock: {
          gt: 0, // Will compare with maxStock
        },
      },
      take: limit,
      include: { category: true },
    });

    return products.map(p => {
      const value = new Decimal(p.currentStock).times(p.costPrice);
      return {
        productId: p.id,
        product: {
          id: p.id,
          name: p.name,
          code: p.code || '',
          costPrice: p.costPrice,
          sellingPrice: p.sellingPrice,
          unit: p.unit,
        },
        currentStock: p.currentStock,
        minStock: p.minStock,
        maxStock: p.maxStock,
        alertLevel: AlertLevel.OVERSTOCK,
        value,
      };
    });
  }

  /**
   * المنتجات حسب الفئة
   */
  async getByCategory(categoryId: string): Promise<IStockBalance[]> {
    const products = await this.prisma.product.findMany({
      where: { categoryId, deletedAt: null },
      include: { category: true },
    });

    return products.map(p => {
      const alertLevel = this.calculateAlertLevel(p.currentStock, p.minStock, p.maxStock);
      const value = new Decimal(p.currentStock).times(p.costPrice);
      return {
        productId: p.id,
        product: {
          id: p.id,
          name: p.name,
          code: p.code || '',
          costPrice: p.costPrice,
          sellingPrice: p.sellingPrice,
          unit: p.unit,
        },
        currentStock: p.currentStock,
        minStock: p.minStock,
        maxStock: p.maxStock,
        alertLevel,
        value,
      };
    });
  }

  /**
   * تحديث رصيد المنتج
   */
  async updateBalance(productId: string, newQuantity: number): Promise<IStockBalance> {
    const product = await this.prisma.product.update({
      where: { id: productId },
      data: { currentStock: newQuantity },
      include: { category: true },
    });

    const value = new Decimal(product.currentStock).times(product.costPrice);
    const alertLevel = this.calculateAlertLevel(product.currentStock, product.minStock, product.maxStock);

    return {
      productId: product.id,
      product: {
        id: product.id,
        name: product.name,
        code: product.code || '',
        costPrice: product.costPrice,
        sellingPrice: product.sellingPrice,
        unit: product.unit,
      },
      currentStock: product.currentStock,
      minStock: product.minStock,
      maxStock: product.maxStock,
      alertLevel,
      value,
    };
  }

  // ==================== HELPERS ====================

  private calculateAlertLevel(current: number, min: number, max?: number | null): AlertLevel {
    if (current <= 0) return AlertLevel.CRITICAL;
    if (current <= min) return AlertLevel.WARNING;
    if (max && current > max) return AlertLevel.OVERSTOCK;
    return AlertLevel.NORMAL;
  }

  private getOrderBy(sortBy: string, sortOrder: string): any {
    const order = sortOrder === 'asc' ? 'asc' : 'desc';

    switch (sortBy) {
      case 'stock':
        return { currentStock: order };
      case 'value':
        return { costPrice: order }; // Approximate
      case 'alertLevel':
        return { currentStock: order }; // Re-sort by stock
      default:
        return { name: order };
    }
  }
}
