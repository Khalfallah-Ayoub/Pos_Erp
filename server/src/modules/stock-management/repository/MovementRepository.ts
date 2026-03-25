import { PrismaClient } from '@prisma/client';
import {
  IStockMovement,
  IStockMovementRecord,
  IMovementRepository,
  IMovementQueryOptions,
  IBalanceHistoryPoint,
} from '../interfaces';

/**
 * Movement Repository - حركات المخزون
 * معالجة تسجيل وتتبع حركات المخزون
 */
export class MovementRepository implements IMovementRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * تسجيل حركة مخزون جديدة
   */
  async recordMovement(data: IStockMovementRecord): Promise<IStockMovement> {
    // احصل على الرصيد الحالي للمنتج
    const product = await this.prisma.product.findUniqueOrThrow({
      where: { id: data.productId },
    });

    const newStock = product.currentStock + data.quantity;

    // سجل الحركة
    const movement = await this.prisma.stockMovement.create({
      data: {
        productId: data.productId,
        type: data.type as any,
        quantity: data.quantity,
        previousStock: product.currentStock,
        newStock,
        reason: data.reason,
        reference: data.reference,
        notes: data.notes,
        createdById: data.createdById,
      },
    });

    // حدّث رصيد المنتج
    await this.prisma.product.update({
      where: { id: data.productId },
      data: { currentStock: newStock },
    });

    return movement as IStockMovement;
  }

  /**
   * احصل على حركات المخزون مع الترقيم والتصفية
   */
  async getMovements(options?: IMovementQueryOptions): Promise<{
    movements: IStockMovement[];
    total: number;
    pagination: any;
  }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {
      ...(options?.productId && { productId: options.productId }),
      ...(options?.type && { type: options.type }),
      ...(options?.startDate && { createdAt: { gte: new Date(options.startDate) } }),
      ...(options?.endDate && { createdAt: { lte: new Date(options.endDate) } }),
    };

    const [movements, total] = await Promise.all([
      this.prisma.stockMovement.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [options?.sortBy || 'createdAt']: options?.sortOrder || 'desc',
        },
      }),
      this.prisma.stockMovement.count({ where }),
    ]);

    return {
      movements: movements as IStockMovement[],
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
   * احصل على حركات منتج واحد
   */
  async getMovementsByProduct(productId: string, limit = 50): Promise<IStockMovement[]> {
    const movements = await this.prisma.stockMovement.findMany({
      where: { productId },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    return movements as IStockMovement[];
  }

  /**
   * احصل على حركات حسب النوع
   */
  async getMovementsByType(type: string, limit = 50): Promise<IStockMovement[]> {
    const movements = await this.prisma.stockMovement.findMany({
      where: { type } as any,
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    return movements as IStockMovement[];
  }

  /**
   * الحصول على سجل رصيد المنتج عبر الزمن
   */
  async getBalanceHistory(productId: string): Promise<IBalanceHistoryPoint[]> {
    const movements = await this.prisma.stockMovement.findMany({
      where: { productId },
      orderBy: { createdAt: 'asc' },
    });

    return movements.map(m => ({
      date: m.createdAt,
      quantity: m.newStock,
      movement: m.type,
    }));
  }

  /**
   * الحصول على سجل تدقيق كامل (جميع الحركات)
   */
  async getAuditTrail(startDate?: Date, endDate?: Date): Promise<IStockMovement[]> {
    const movements = await this.prisma.stockMovement.findMany({
      where: {
        createdAt: {
          ...(startDate && { gte: startDate }),
          ...(endDate && { lte: endDate }),
        },
      },
      orderBy: { createdAt: 'desc' },
      include: { createdBy: true, product: true },
    });

    return movements as IStockMovement[];
  }
}
