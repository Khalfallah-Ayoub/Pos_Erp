import { PrismaClient, DebtStatus } from '@prisma/client';
import {
  IDebt,
  ICreateDebtData,
  IUpdateDebtData,
  IRecordDebtPaymentData,
  IDebtQueryOptions,
  IDebtStatistics,
  IAgingReport,
  IDebtRepository,
} from '../interfaces';

export class DebtRepository implements IDebtRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Create a new debt record
   */
  async create(data: ICreateDebtData): Promise<IDebt> {
    const debt = await this.prisma.debt.create({
      data: {
        customerId: data.customerId,
        saleId: data.saleId || undefined,
        originalAmount: data.originalAmount,
        paidAmount: 0,
        remainingAmount: data.originalAmount,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        notes: data.notes,
      },
      include: {
        customer: true,
        sale: true,
        payments: true,
      },
    });
    return debt as any;
  }

  /**
   * Find debt by ID
   */
  async findById(id: string, includePayments: boolean = true): Promise<IDebt | null> {
    const debt = await this.prisma.debt.findUnique({
      where: { id },
      include: {
        customer: true,
        sale: true,
        payments: includePayments,
      },
    });
    return debt as any;
  }

  /**
   * Find all debts with pagination
   */
  async findAll(options?: IDebtQueryOptions): Promise<{ debts: IDebt[]; total: number }> {
    const { page = 1, limit = 10, status, sortBy = 'createdAt', sortOrder = 'desc' } = options || {};

    const where: any = {};

    if (status) {
      where.status = status as DebtStatus;
    }

    const skip = (page - 1) * limit;

    const [debts, total] = await Promise.all([
      this.prisma.debt.findMany({
        where,
        include: {
          customer: true,
          sale: true,
        },
        orderBy: {
          [sortBy]: sortOrder,
        },
        skip,
        take: limit,
      }),
      this.prisma.debt.count({ where }),
    ]);

    return { debts: debts as any, total };
  }

  /**
   * Find debts by customer
   */
  async findByCustomer(
    customerId: string,
    options?: IDebtQueryOptions
  ): Promise<{ debts: IDebt[]; total: number }> {
    const { page = 1, limit = 10, status, sortBy = 'createdAt', sortOrder = 'desc' } = options || {};

    const where: any = {
      customerId,
    };

    if (status) {
      where.status = status as DebtStatus;
    }

    const skip = (page - 1) * limit;

    const [debts, total] = await Promise.all([
      this.prisma.debt.findMany({
        where,
        include: {
          customer: true,
          sale: true,
        },
        orderBy: {
          [sortBy]: sortOrder,
        },
        skip,
        take: limit,
      }),
      this.prisma.debt.count({ where }),
    ]);

    return { debts: debts as any, total };
  }

  /**
   * Find debts by status
   */
  async findByStatus(status: string, options?: IDebtQueryOptions): Promise<{ debts: IDebt[]; total: number }> {
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = options || {};

    const where: any = {
      status: status as DebtStatus,
    };

    const skip = (page - 1) * limit;

    const [debts, total] = await Promise.all([
      this.prisma.debt.findMany({
        where,
        include: {
          customer: true,
          sale: true,
        },
        orderBy: {
          [sortBy]: sortOrder,
        },
        skip,
        take: limit,
      }),
      this.prisma.debt.count({ where }),
    ]);

    return { debts: debts as any, total };
  }

  /**
   * Find overdue debts (past due date and not paid)
   */
  async findOverdueDebts(options?: IDebtQueryOptions): Promise<{ debts: IDebt[]; total: number }> {
    const now = new Date();
    const { page = 1, limit = 10, sortBy = 'dueDate', sortOrder = 'asc' } = options || {};

    const where: any = {
      dueDate: {
        lt: now,
      },
      status: {
        not: 'PAID' as DebtStatus,
      },
    };

    const skip = (page - 1) * limit;

    const [debts, total] = await Promise.all([
      this.prisma.debt.findMany({
        where,
        include: {
          customer: true,
          sale: true,
        },
        orderBy: {
          [sortBy]: sortOrder,
        },
        skip,
        take: limit,
      }),
      this.prisma.debt.count({ where }),
    ]);

    return { debts: debts as any, total };
  }

  /**
   * Update debt information (due date, notes)
   */
  async update(id: string, data: IUpdateDebtData): Promise<IDebt> {
    const debt = await this.prisma.debt.update({
      where: { id },
      data: {
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
        notes: data.notes,
      },
      include: {
        customer: true,
        sale: true,
        payments: true,
      },
    });
    return debt as any;
  }

  /**
   * Delete debt by changing status to CANCELLED
   */
  async softDelete(id: string): Promise<IDebt> {
    const debt = await this.prisma.debt.update({
      where: { id },
      data: {
        status: 'CANCELLED' as DebtStatus,
      },
      include: {
        customer: true,
        sale: true,
        payments: true,
      },
    });
    return debt as any;
  }

  /**
   * Restore deleted debt by reverting status back to PENDING
   */
  async restore(id: string): Promise<IDebt> {
    const debt = await this.prisma.debt.findUnique({ where: { id } });
    if (!debt) {
      throw new Error('Debt not found');
    }

    // If cancelled, revert to pending
    let statusToRestore = 'PENDING' as DebtStatus;
    if (debt.paidAmount && Number(debt.paidAmount) > 0) {
      statusToRestore = 'PARTIALLY_PAID' as DebtStatus;
    }

    const restoredDebt = await this.prisma.debt.update({
      where: { id },
      data: {
        status: statusToRestore,
      },
      include: {
        customer: true,
        sale: true,
        payments: true,
      },
    });
    return restoredDebt as any;
  }

  /**
   * Record a payment for a debt
   */
  async recordPayment(debtId: string, payment: IRecordDebtPaymentData): Promise<IDebt> {
    return await this.prisma.$transaction(async (tx: any) => {
      // Find current debt
      const debt = await tx.debt.findUnique({
        where: { id: debtId },
      });

      if (!debt) {
        throw new Error('Debt not found');
      }

      // Calculate new amounts
      const newPaidAmount = Number(debt.paidAmount) + payment.amount;
      const newRemainingAmount = Number(debt.originalAmount) - newPaidAmount;

      // Determine status
      let newStatus: DebtStatus = 'PARTIALLY_PAID';
      if (newRemainingAmount <= 0) {
        newStatus = 'PAID';
      } else if (newPaidAmount === 0) {
        newStatus = 'PENDING';
      }

      // Record payment
      await tx.debtPayment.create({
        data: {
          debtId,
          amount: payment.amount,
          method: payment.method as any,
          notes: payment.notes,
          receivedById: payment.receivedById,
        },
      });

      // Update debt
      const updatedDebt = await tx.debt.update({
        where: { id: debtId },
        data: {
          paidAmount: newPaidAmount,
          remainingAmount: Math.max(0, newRemainingAmount),
          status: newStatus,
        },
        include: {
          customer: true,
          sale: true,
          payments: true,
        },
      });

      return updatedDebt;
    });
  }

  /**
   * Get debt statistics
   */
  async getStatistics(): Promise<IDebtStatistics> {
    const now = new Date();

    const debts = await this.prisma.debt.findMany({
      where: {
        status: { not: 'CANCELLED' as DebtStatus },
      },
    });

    const totalDebts = debts.length;
    const totalAmount = debts.reduce((sum, d) => sum + Number(d.originalAmount), 0);
    const totalPaid = debts.reduce((sum, d) => sum + Number(d.paidAmount), 0);
    const totalRemaining = debts.reduce((sum, d) => sum + Number(d.remainingAmount), 0);

    const statuses = {
      pendingCount: debts.filter((d) => d.status === 'PENDING').length,
      partiallyPaidCount: debts.filter((d) => d.status === 'PARTIALLY_PAID').length,
      paidCount: debts.filter((d) => d.status === 'PAID').length,
    };

    const overdueDebts = debts.filter((d) => d.dueDate && d.dueDate < now && d.status !== 'PAID');
    const overdueCount = overdueDebts.length;

    // Calculate aging
    const overdueDaysRange = {
      lessThan30: 0,
      from30to60: 0,
      from60to90: 0,
      moreThan90: 0,
    };

    overdueDebts.forEach((d) => {
      if (!d.dueDate) return;
      const daysOverdue = Math.floor((now.getTime() - d.dueDate.getTime()) / (1000 * 60 * 60 * 24));

      if (daysOverdue < 30) overdueDaysRange.lessThan30++;
      else if (daysOverdue < 60) overdueDaysRange.from30to60++;
      else if (daysOverdue < 90) overdueDaysRange.from60to90++;
      else overdueDaysRange.moreThan90++;
    });

    const averageDebtAmount = totalDebts > 0 ? totalAmount / totalDebts : 0;
    const averageDaysOverdue =
      overdueCount > 0
        ? Math.floor(
            overdueDebts.reduce((sum, d) => {
              if (!d.dueDate) return sum;
              return sum + (now.getTime() - d.dueDate.getTime()) / (1000 * 60 * 60 * 24);
            }, 0) / overdueCount
          )
        : 0;

    return {
      totalDebts,
      totalAmount: totalAmount,
      totalPaid: totalPaid,
      totalRemaining: totalRemaining,
      ...statuses,
      overdueCount,
      overdueDaysRange,
      averageDebtAmount,
      averageDaysOverdue,
    };
  }

  /**
   * Get aging report
   */
  async getAgingReport(customerId?: string): Promise<IAgingReport[]> {
    const now = new Date();

    const debts = await this.prisma.debt.findMany({
      where: {
        status: {
          not: 'PAID',
        },
        ...(customerId && { customerId }),
      },
      include: {
        customer: true,
      },
    });

    // Group by customer
    const customerMap = new Map<string, IAgingReport>();

    debts.forEach((debt) => {
      const key = debt.customerId;
      let report = customerMap.get(key);

      if (!report) {
        report = {
          customerId: debt.customerId,
          customerName: debt.customer?.name || 'Unknown',
          debtCount: 0,
          totalAmount: 0,
          lessThan30: 0,
          from30to60: 0,
          from60to90: 0,
          moreThan90: 0,
        };
        customerMap.set(key, report);
      }

      report.debtCount++;
      report.totalAmount += Number(debt.originalAmount);

      if (!debt.dueDate) {
        report.moreThan90++;
        return;
      }

      const daysOverdue = Math.floor((now.getTime() - debt.dueDate.getTime()) / (1000 * 60 * 60 * 24));

      if (daysOverdue < 30) report.lessThan30++;
      else if (daysOverdue < 60) report.from30to60++;
      else if (daysOverdue < 90) report.from60to90++;
      else report.moreThan90++;
    });

    return Array.from(customerMap.values()).sort((a, b) => b.totalAmount - a.totalAmount);
  }
}
