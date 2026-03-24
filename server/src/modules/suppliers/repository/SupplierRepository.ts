import { PrismaClient, Prisma } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import {
  ISupplierRepository,
  ISupplier,
  ISupplierWithRelations,
  ICreateSupplierData,
  IUpdateSupplierData,
  ISupplierQueryOptions,
  ISupplierStatistics,
} from '../interfaces';

/**
 * Supplier Repository
 * Repository Pattern: Handles all database operations for Supplier entity
 * Single Responsibility: Only database operations
 * Dependency Inversion: Implements ISupplierRepository interface
 */
export class SupplierRepository implements ISupplierRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<ISupplier | null> {
    const supplier = await this.prisma.supplier.findUnique({
      where: { id },
    });
    return supplier as ISupplier | null;
  }

  async findByIdWithRelations(id: string): Promise<ISupplierWithRelations | null> {
    const supplier = await this.prisma.supplier.findUnique({
      where: { id },
      include: {
        purchaseOrders: {
          take: 10,
        },
        _count: {
          select: {
            payments: true,
            purchaseOrders: true,
          },
        },
      },
    });

    if (!supplier) return null;

    return {
      ...supplier,
      paymentsCount: supplier._count.payments,
    } as ISupplierWithRelations;
  }

  async findByName(name: string): Promise<ISupplier | null> {
    const supplier = await this.prisma.supplier.findFirst({
      where: {
        name: {
          equals: name,
          mode: 'insensitive',
        },
        deletedAt: null,
      },
    });
    return supplier as ISupplier | null;
  }

  async findByPhone(phone: string): Promise<ISupplier | null> {
    const supplier = await this.prisma.supplier.findFirst({
      where: {
        phone,
        deletedAt: null,
      },
    });
    return supplier as ISupplier | null;
  }

  async findByEmail(email: string): Promise<ISupplier | null> {
    const supplier = await this.prisma.supplier.findFirst({
      where: {
        email: {
          equals: email,
          mode: 'insensitive',
        },
        deletedAt: null,
      },
    });
    return supplier as ISupplier | null;
  }

  async create(data: ICreateSupplierData): Promise<ISupplier> {
    const supplier = await this.prisma.supplier.create({
      data: {
        name: data.name,
        phone: data.phone || null,
        email: data.email || null,
        address: data.address || null,
        taxNumber: data.taxNumber || null,
        notes: data.notes || null,
        balance: data.balance || 0,
      },
    });
    return supplier as ISupplier;
  }

  async update(id: string, data: IUpdateSupplierData): Promise<ISupplier> {
    const supplier = await this.prisma.supplier.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.address !== undefined && { address: data.address }),
        ...(data.taxNumber !== undefined && { taxNumber: data.taxNumber }),
        ...(data.notes !== undefined && { notes: data.notes }),
        ...(data.balance !== undefined && { balance: data.balance }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
      },
    });
    return supplier as ISupplier;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.supplier.delete({
      where: { id },
    });
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.supplier.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false,
      },
    });
  }

  async restore(id: string): Promise<void> {
    await this.prisma.supplier.update({
      where: { id },
      data: {
        deletedAt: null,
        isActive: true,
      },
    });
  }

  async findAll(
    options?: ISupplierQueryOptions
  ): Promise<{ suppliers: ISupplier[]; total: number }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.SupplierWhereInput = {
      deletedAt: null,
      ...(options?.isActive !== undefined && { isActive: options.isActive }),
      ...(options?.search && {
        OR: [
          { name: { contains: options.search, mode: 'insensitive' as Prisma.QueryMode } },
          { phone: { contains: options.search, mode: 'insensitive' as Prisma.QueryMode } },
          { email: { contains: options.search, mode: 'insensitive' as Prisma.QueryMode } },
          { address: { contains: options.search, mode: 'insensitive' as Prisma.QueryMode } },
        ],
      }),
    };

    const orderBy: Prisma.SupplierOrderByWithRelationInput = {
      [options?.sortBy || 'createdAt']: options?.sortOrder || 'desc',
    };

    const [suppliers, total] = await Promise.all([
      this.prisma.supplier.findMany({
        where,
        skip,
        take: limit,
        orderBy,
      }),
      this.prisma.supplier.count({ where }),
    ]);

    return { suppliers: suppliers as ISupplier[], total };
  }

  async findActive(): Promise<ISupplier[]> {
    const suppliers = await this.prisma.supplier.findMany({
      where: {
        isActive: true,
        deletedAt: null,
      },
      orderBy: { name: 'asc' },
    });
    return suppliers as ISupplier[];
  }

  async findWithDebt(): Promise<ISupplier[]> {
    const suppliers = await this.prisma.supplier.findMany({
      where: {
        balance: { gt: 0 },
        deletedAt: null,
      },
      orderBy: { balance: 'desc' },
    });
    return suppliers as ISupplier[];
  }

  async updateBalance(id: string, amount: number): Promise<ISupplier> {
    const supplier = await this.prisma.supplier.update({
      where: { id },
      data: { balance: amount },
    });
    return supplier as ISupplier;
  }

  async incrementBalance(id: string, amount: number): Promise<ISupplier> {
    const supplier = await this.prisma.supplier.update({
      where: { id },
      data: {
        balance: { increment: amount },
      },
    });
    return supplier as ISupplier;
  }

  async decrementBalance(id: string, amount: number): Promise<ISupplier> {
    const supplier = await this.prisma.supplier.update({
      where: { id },
      data: {
        balance: { decrement: amount },
      },
    });
    return supplier as ISupplier;
  }

  async getStatistics(): Promise<ISupplierStatistics> {
    const [total, active, withDebt, balanceSum] = await Promise.all([
      this.prisma.supplier.count({ where: { deletedAt: null } }),
      this.prisma.supplier.count({ where: { isActive: true, deletedAt: null } }),
      this.prisma.supplier.count({ where: { balance: { gt: 0 }, deletedAt: null } }),
      this.prisma.supplier.aggregate({
        where: { deletedAt: null },
        _sum: { balance: true },
      }),
    ]);

    return {
      totalSuppliers: total,
      activeSuppliers: active,
      inactiveSuppliers: total - active,
      totalBalance: balanceSum._sum.balance || new Decimal(0),
      suppliersWithDebt: withDebt,
    };
  }

  async search(query: string): Promise<ISupplier[]> {
    const suppliers = await this.prisma.supplier.findMany({
      where: {
        deletedAt: null,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { phone: { contains: query, mode: 'insensitive' } },
          { email: { contains: query, mode: 'insensitive' } },
          { taxNumber: { contains: query, mode: 'insensitive' } },
        ],
      },
      orderBy: { name: 'asc' },
      take: 20,
    });
    return suppliers as ISupplier[];
  }
}
