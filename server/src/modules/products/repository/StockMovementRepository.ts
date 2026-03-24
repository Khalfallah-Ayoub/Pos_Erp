import { PrismaClient, Prisma } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import {
  IInventoryRepository,
  IStockMovement,
  IStockMovementRecord,
  IInventorySummary,
  IStockMovementQueryOptions,
} from '../interfaces';

/**
 * Inventory/Stock Movement Repository
 * Repository Pattern: Handles all database operations for Stock Movement entity
 * Single Responsibility: Only database operations
 * Dependency Inversion: Implements IInventoryRepository interface
 */
export class StockMovementRepository implements IInventoryRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async recordMovement(data: IStockMovementRecord): Promise<IStockMovement> {
    /**
     * Atomic transaction to ensure consistency:
     * 1. Get current stock from product
     * 2. Calculate new stock
     * 3. Create stock movement record
     * 4. Update product stock
     */
    const movement = await this.prisma.$transaction(async (tx) => {
      // Get current product stock
      const product = await tx.product.findUnique({
        where: { id: data.productId },
        select: { currentStock: true },
      });

      if (!product) {
        throw new Error(`Product with ID ${data.productId} not found`);
      }

      const previousStock = product.currentStock;
      const newStock = previousStock + data.quantity;

      // Validate new stock is not negative
      if (newStock < 0) {
        throw new Error(`Cannot reduce stock below 0. Current: ${previousStock}, Change: ${data.quantity}`);
      }

      // Create stock movement record
      const stockMovement = await tx.stockMovement.create({
        data: {
          productId: data.productId,
          type: data.type as any,
          quantity: data.quantity,
          previousStock,
          newStock,
          reason: data.reason,
          reference: data.reference || null,
          createdById: data.createdById || null,
        },
      });

      // Update product current stock
      await tx.product.update({
        where: { id: data.productId },
        data: {
          currentStock: newStock,
        },
      });

      return stockMovement;
    });

    return movement as IStockMovement;
  }

  async getMovements(
    productId: string,
    options?: IStockMovementQueryOptions
  ): Promise<{ movements: IStockMovement[]; total: number }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.StockMovementWhereInput = {
      productId,
      ...(options?.type && { type: options.type as any }),
    };

    const orderBy: Prisma.StockMovementOrderByWithRelationInput = {
      [options?.sortBy || 'createdAt']: options?.sortOrder || 'desc',
    };

    const [movements, total] = await Promise.all([
      this.prisma.stockMovement.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          product: true,
          createdBy: true,
        },
      }),
      this.prisma.stockMovement.count({ where }),
    ]);

    return { movements: movements as IStockMovement[], total };
  }

  async getMovementsByType(productId: string, type: string): Promise<IStockMovement[]> {
    const movements = await this.prisma.stockMovement.findMany({
      where: {
        productId,
        type: type as any,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        product: true,
        createdBy: true,
      },
    });

    return movements as IStockMovement[];
  }

  async getMovementHistory(productId: string, limit: number = 20): Promise<IStockMovement[]> {
    const movements = await this.prisma.stockMovement.findMany({
      where: { productId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        product: true,
        createdBy: true,
      },
    });

    return movements as IStockMovement[];
  }

  async getCurrentBalance(productId: string): Promise<number> {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: { currentStock: true },
    });

    return product?.currentStock || 0;
  }

  async getInventorySummary(): Promise<IInventorySummary> {
    // Get all active products with their stock info
    const products = await this.prisma.product.findMany({
      where: {
        deletedAt: null,
        isActive: true,
      },
      select: {
        currentStock: true,
        minStock: true,
        maxStock: true,
        costPrice: true,
      },
    });

    let totalItems = 0;
    let totalValue = new Decimal(0);
    let lowStockCount = 0;
    let overStockCount = 0;

    for (const product of products) {
      totalItems += product.currentStock;

      // Calculate total value
      totalValue = totalValue.plus(
        new Decimal(product.costPrice).times(product.currentStock)
      );

      // Check stock levels
      if (product.currentStock <= product.minStock) {
        lowStockCount++;
      }

      if (product.maxStock && product.currentStock > product.maxStock) {
        overStockCount++;
      }
    }

    const averageStockLevel = products.length > 0 ? totalItems / products.length : 0;

    return {
      totalItems,
      totalValue: parseFloat(totalValue.toString()),
      lowStockProducts: lowStockCount,
      overStockProducts: overStockCount,
      averageStockLevel: Math.round(averageStockLevel),
    };
  }

  async getInventoryValue(): Promise<{ totalValue: number; averageValue: number }> {
    const products = await this.prisma.product.findMany({
      where: {
        deletedAt: null,
        isActive: true,
      },
      select: {
        currentStock: true,
        costPrice: true,
      },
    });

    let totalValue = new Decimal(0);

    for (const product of products) {
      totalValue = totalValue.plus(
        new Decimal(product.costPrice).times(product.currentStock)
      );
    }

    const averageValue =
      products.length > 0
        ? parseFloat(totalValue.toString()) / products.length
        : 0;

    return {
      totalValue: parseFloat(totalValue.toString()),
      averageValue: Math.round(averageValue * 100) / 100,
    };
  }

  async getMovementsByDateRange(
    productId: string,
    startDate: Date,
    endDate: Date
  ): Promise<IStockMovement[]> {
    const movements = await this.prisma.stockMovement.findMany({
      where: {
        productId,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { createdAt: 'desc' },
      include: {
        product: true,
        createdBy: true,
      },
    });

    return movements as IStockMovement[];
  }
}
