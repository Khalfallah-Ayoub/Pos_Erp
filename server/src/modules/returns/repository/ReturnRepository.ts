import { PrismaClient, Prisma, ReturnStatus } from '@prisma/client';
import { IReturnRepository, ISaleReturn, IReturnQueryOptions } from '../interfaces';

export class ReturnRepository implements IReturnRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(data: any): Promise<ISaleReturn> {
    const { items, ...returnData } = data;

    // Create return first without items
    const saleReturn = await this.prisma.saleReturn.create({
      data: {
        returnNumber: returnData.returnNumber,
        saleId: returnData.saleId,
        customerId: returnData.customerId || null,
        processedById: returnData.processedById || null,
        reason: returnData.reason || null,
        status: returnData.status || 'PENDING',
        subtotal: returnData.subtotal || 0,
        discountAmount: returnData.discountAmount || 0,
        totalRefund: returnData.totalRefund || 0,
        refundMethod: returnData.refundMethod || null,
        restockToInventory: returnData.restockToInventory !== false,
        notes: returnData.notes || null,
        localId: returnData.localId || null,
        isSynced: returnData.isSynced !== false,
        syncedAt: returnData.syncedAt || null,
      },
      include: {
        items: true,
        sale: true,
        customer: true,
        processedBy: true,
      },
    });

    // Then create items if provided
    if (items && items.create && items.create.length > 0) {
      for (const item of items.create) {
        await this.prisma.saleReturnItem.create({
          data: {
            ...item,
            saleReturnId: saleReturn.id,
          },
        });
      }
      // Fetch the return again with items
      return this.prisma.saleReturn.findUnique({
        where: { id: saleReturn.id },
        include: {
          items: true,
          sale: true,
          customer: true,
          processedBy: true,
        },
      }) as Promise<ISaleReturn>;
    }

    return saleReturn as ISaleReturn;
  }

  async findById(id: string): Promise<ISaleReturn | null> {
    return this.prisma.saleReturn.findUnique({
      where: { id },
      include: {
        items: true,
        sale: true,
        customer: true,
        processedBy: true,
      },
    }) as Promise<ISaleReturn | null>;
  }

  async findByReturnNumber(returnNumber: string): Promise<ISaleReturn | null> {
    return this.prisma.saleReturn.findUnique({
      where: { returnNumber },
      include: {
        items: true,
        sale: true,
        customer: true,
        processedBy: true,
      },
    }) as Promise<ISaleReturn | null>;
  }

  async findAll(options?: IReturnQueryOptions): Promise<{ returns: ISaleReturn[]; total: number }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.SaleReturnWhereInput = {
      ...(options?.status && { status: options.status as ReturnStatus }),
      ...(options?.customerId && { customerId: options.customerId }),
      ...(options?.saleId && { saleId: options.saleId }),
      ...(options?.startDate || options?.endDate) && {
        createdAt: {
          ...(options?.startDate && { gte: options.startDate }),
          ...(options?.endDate && { lte: options.endDate }),
        },
      },
    };

    const [returns, total] = await Promise.all([
      this.prisma.saleReturn.findMany({
        where,
        include: {
          items: true,
          sale: true,
          customer: true,
          processedBy: true,
        },
        orderBy: {
          [options?.sortBy || 'createdAt']: options?.sortOrder || 'desc',
        },
        skip,
        take: limit,
      }),
      this.prisma.saleReturn.count({ where }),
    ]);

    return {
      returns: returns as ISaleReturn[],
      total,
    };
  }

  async findByCustomerId(customerId: string, options?: IReturnQueryOptions): Promise<{ returns: ISaleReturn[]; total: number }> {
    return this.findAll({
      ...options,
      customerId,
    });
  }

  async findByStatus(status: string, options?: IReturnQueryOptions): Promise<{ returns: ISaleReturn[]; total: number }> {
    return this.findAll({
      ...options,
      status,
    });
  }

  async findBySaleId(saleId: string): Promise<ISaleReturn[]> {
    return this.prisma.saleReturn.findMany({
      where: {
        saleId,
        status: { not: 'REJECTED' },
      },
      include: {
        items: true,
        sale: true,
        customer: true,
        processedBy: true,
      },
      orderBy: { createdAt: 'desc' },
    }) as Promise<ISaleReturn[]>;
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<ISaleReturn[]> {
    return this.prisma.saleReturn.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        status: { not: 'REJECTED' },
      },
      include: {
        items: true,
        sale: true,
        customer: true,
        processedBy: true,
      },
      orderBy: { createdAt: 'desc' },
    }) as Promise<ISaleReturn[]>;
  }

  async update(id: string, data: any): Promise<ISaleReturn> {
    return this.prisma.saleReturn.update({
      where: { id },
      data,
      include: {
        items: true,
        sale: true,
        customer: true,
        processedBy: true,
      },
    }) as Promise<ISaleReturn>;
  }

  async updateStatus(id: string, status: string): Promise<ISaleReturn> {
    return this.update(id, { status });
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.saleReturn.update({
      where: { id },
      data: { status: 'REJECTED' },
    });
  }

  async countByStatus(): Promise<{ [key: string]: number }> {
    const results = await this.prisma.saleReturn.groupBy({
      by: ['status'],
      where: { status: { not: 'REJECTED' } },
      _count: true,
    });

    return results.reduce((acc, item) => {
      acc[item.status] = (item as any)._count;
      return acc;
    }, {} as { [key: string]: number });
  }

  async count(): Promise<number> {
    return this.prisma.saleReturn.count({
      where: { status: { not: 'REJECTED' } },
    });
  }
}
