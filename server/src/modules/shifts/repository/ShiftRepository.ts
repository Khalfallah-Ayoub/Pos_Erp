import { PrismaClient, ShiftStatus } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import {
  IShift,
  IShiftRepository,
  ICreateShiftData,
  IQueryOptions,
} from '../interfaces';

/**
 * Shift Repository - Data Access Layer
 */
export class ShiftRepository implements IShiftRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Create a new shift
   */
  async create(data: ICreateShiftData & { openedById: string }): Promise<IShift> {
    const shiftNumber = await this.generateShiftNumber();

    const shift = await this.prisma.shift.create({
      data: {
        shiftNumber,
        openedById: data.openedById,
        openingCash: new Decimal(data.openingCash),
        expectedCash: new Decimal(data.openingCash), // Initially equals opening cash
        status: 'OPEN',
        totalSales: new Decimal(0),
        totalRefunds: new Decimal(0),
        totalExpenses: new Decimal(0),
        totalIn: new Decimal(0),
        totalOut: new Decimal(0),
        notes: data.notes || null,
        openedAt: new Date(),
      },
    });

    return this.mapShiftToInterface(shift);
  }

  /**
   * Find shift by ID
   */
  async findById(id: string): Promise<IShift | null> {
    const shift = await this.prisma.shift.findUnique({
      where: { id },
    });

    return shift ? this.mapShiftToInterface(shift) : null;
  }

  /**
   * Find all shifts with pagination and filtering
   */
  async findAll(options: IQueryOptions): Promise<{ shifts: IShift[]; total: number }> {
    const page = options.page || 1;
    const limit = options.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (options.status) {
      where.status = options.status;
    }

    if (options.userId) {
      where.openedById = options.userId;
    }

    if (options.date) {
      const startOfDay = new Date(options.date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(options.date);
      endOfDay.setHours(23, 59, 59, 999);

      where.openedAt = {
        gte: startOfDay,
        lte: endOfDay,
      };
    }

    if (options.startDate && options.endDate) {
      where.openedAt = {
        gte: options.startDate,
        lte: options.endDate,
      };
    }

    where.deletedAt = null; // Soft delete filter

    const [shifts, total] = await Promise.all([
      this.prisma.shift.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [options.sortBy || 'openedAt']: options.sortOrder || 'desc',
        },
      }),
      this.prisma.shift.count({ where }),
    ]);

    return {
      shifts: shifts.map(shift => this.mapShiftToInterface(shift)),
      total,
    };
  }

  /**
   * Update shift
   */
  async update(id: string, data: Partial<IShift>): Promise<IShift> {
    const updateData: any = {};

    if (data.status !== undefined) updateData.status = data.status;
    if (data.actualCash !== undefined) updateData.actualCash = data.actualCash === null ? null : new Decimal(String(data.actualCash));
    if (data.cashDifference !== undefined) updateData.cashDifference = data.cashDifference === null ? null : new Decimal(String(data.cashDifference));
    if (data.closedAt !== undefined) updateData.closedAt = data.closedAt;
    if (data.closedById !== undefined) updateData.closedById = data.closedById;
    if (data.notes !== undefined) updateData.notes = data.notes;
    if (data.totalSales !== undefined) updateData.totalSales = new Decimal(String(data.totalSales));
    if (data.totalExpenses !== undefined) updateData.totalExpenses = new Decimal(String(data.totalExpenses));
    if (data.totalRefunds !== undefined) updateData.totalRefunds = new Decimal(String(data.totalRefunds));
    if (data.totalIn !== undefined) updateData.totalIn = new Decimal(String(data.totalIn));
    if (data.totalOut !== undefined) updateData.totalOut = new Decimal(String(data.totalOut));
    if (data.expectedCash !== undefined) updateData.expectedCash = new Decimal(String(data.expectedCash));

    updateData.updatedAt = new Date();

    const shift = await this.prisma.shift.update({
      where: { id },
      data: updateData,
    });

    return this.mapShiftToInterface(shift);
  }

  /**
   * Soft delete shift
   */
  async softDelete(id: string): Promise<void> {
    await this.prisma.shift.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  /**
   * Find shifts by status
   */
  async findByStatus(status: ShiftStatus, options?: IQueryOptions): Promise<{ shifts: IShift[]; total: number }> {
    const opts = { ...options, status };
    return this.findAll(opts);
  }

  /**
   * Find shifts by user
   */
  async findByUser(userId: string, options?: IQueryOptions): Promise<{ shifts: IShift[]; total: number }> {
    const opts = { ...options, userId };
    return this.findAll(opts);
  }

  /**
   * Find open shift for a user
   */
  async findOpenByUser(userId: string): Promise<IShift | null> {
    const shift = await this.prisma.shift.findFirst({
      where: {
        openedById: userId,
        status: 'OPEN',
        deletedAt: null,
      },
    });

    return shift ? this.mapShiftToInterface(shift) : null;
  }

  /**
   * Find shifts by date range
   */
  async findByDateRange(startDate: Date, endDate: Date, options?: IQueryOptions): Promise<{ shifts: IShift[]; total: number }> {
    const opts = { ...options, startDate, endDate };
    return this.findAll(opts);
  }

  /**
   * Find shifts by specific date
   */
  async findByDate(date: Date): Promise<IShift[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const shifts = await this.prisma.shift.findMany({
      where: {
        openedAt: {
          gte: startOfDay,
          lte: endOfDay,
        },
        deletedAt: null,
      },
      orderBy: { openedAt: 'desc' },
    });

    return shifts.map(shift => this.mapShiftToInterface(shift));
  }

  /**
   * Get shift statistics
   */
  async getShiftStatistics(id: string): Promise<{
    totalSales: number;
    totalExpenses: number;
    totalRefunds: number;
    totalIn: number;
    totalOut: number;
    expectedCash: number;
  }> {
    const shift = await this.prisma.shift.findUnique({
      where: { id },
    });

    if (!shift) {
      return {
        totalSales: 0,
        totalExpenses: 0,
        totalRefunds: 0,
        totalIn: 0,
        totalOut: 0,
        expectedCash: 0,
      };
    }

    return {
      totalSales: Number(shift.totalSales),
      totalExpenses: Number(shift.totalExpenses),
      totalRefunds: Number(shift.totalRefunds),
      totalIn: Number(shift.totalIn),
      totalOut: Number(shift.totalOut),
      expectedCash: Number(shift.expectedCash),
    };
  }

  /**
   * Generate unique shift number
   * Format: APP-YYYY-MM-DD-###
   */
  async generateShiftNumber(): Promise<string> {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    // Count shifts created today
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);

    const count = await this.prisma.shift.count({
      where: {
        createdAt: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });

    const sequence = String(count + 1).padStart(3, '0');
    return `APP-${year}-${month}-${day}-${sequence}`;
  }

  /**
   * Count total shifts
   */
  async count(): Promise<number> {
    return this.prisma.shift.count({
      where: { deletedAt: null },
    });
  }

  /**
   * Map Prisma Shift to IShift interface
   */
  private mapShiftToInterface(shift: any): IShift {
    return {
      id: shift.id,
      shiftNumber: shift.shiftNumber,
      openedById: shift.openedById,
      closedById: shift.closedById,
      status: shift.status,
      openingCash: shift.openingCash,
      expectedCash: shift.expectedCash,
      actualCash: shift.actualCash,
      cashDifference: shift.cashDifference,
      totalSales: shift.totalSales,
      totalRefunds: shift.totalRefunds,
      totalExpenses: shift.totalExpenses,
      totalIn: shift.totalIn,
      totalOut: shift.totalOut,
      openedAt: shift.openedAt,
      closedAt: shift.closedAt,
      notes: shift.notes,
      localId: shift.localId,
      isSynced: shift.isSynced,
      syncedAt: shift.syncedAt,
      createdAt: shift.createdAt,
      updatedAt: shift.updatedAt,
      deletedAt: shift.deletedAt,
    };
  }
}
