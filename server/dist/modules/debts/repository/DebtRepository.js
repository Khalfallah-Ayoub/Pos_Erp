"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DebtRepository = void 0;
class DebtRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    /**
     * Create a new debt record
     */
    async create(data) {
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
        return debt;
    }
    /**
     * Find debt by ID
     */
    async findById(id, includePayments = true) {
        const debt = await this.prisma.debt.findUnique({
            where: { id },
            include: {
                customer: true,
                sale: true,
                payments: includePayments,
            },
        });
        return debt;
    }
    /**
     * Find all debts with pagination
     */
    async findAll(options) {
        const { page = 1, limit = 10, status, sortBy = 'createdAt', sortOrder = 'desc' } = options || {};
        const where = {};
        if (status) {
            where.status = status;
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
        return { debts: debts, total };
    }
    /**
     * Find debts by customer
     */
    async findByCustomer(customerId, options) {
        const { page = 1, limit = 10, status, sortBy = 'createdAt', sortOrder = 'desc' } = options || {};
        const where = {
            customerId,
        };
        if (status) {
            where.status = status;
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
        return { debts: debts, total };
    }
    /**
     * Find debts by status
     */
    async findByStatus(status, options) {
        const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = options || {};
        const where = {
            status: status,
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
        return { debts: debts, total };
    }
    /**
     * Find overdue debts (past due date and not paid)
     */
    async findOverdueDebts(options) {
        const now = new Date();
        const { page = 1, limit = 10, sortBy = 'dueDate', sortOrder = 'asc' } = options || {};
        const where = {
            dueDate: {
                lt: now,
            },
            status: {
                not: 'PAID',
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
        return { debts: debts, total };
    }
    /**
     * Update debt information (due date, notes)
     */
    async update(id, data) {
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
        return debt;
    }
    /**
     * Delete debt by changing status to CANCELLED
     */
    async softDelete(id) {
        const debt = await this.prisma.debt.update({
            where: { id },
            data: {
                status: 'CANCELLED',
            },
            include: {
                customer: true,
                sale: true,
                payments: true,
            },
        });
        return debt;
    }
    /**
     * Restore deleted debt by reverting status back to PENDING
     */
    async restore(id) {
        const debt = await this.prisma.debt.findUnique({ where: { id } });
        if (!debt) {
            throw new Error('Debt not found');
        }
        // If cancelled, revert to pending
        let statusToRestore = 'PENDING';
        if (debt.paidAmount && Number(debt.paidAmount) > 0) {
            statusToRestore = 'PARTIALLY_PAID';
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
        return restoredDebt;
    }
    /**
     * Record a payment for a debt
     */
    async recordPayment(debtId, payment) {
        return await this.prisma.$transaction(async (tx) => {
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
            let newStatus = 'PARTIALLY_PAID';
            if (newRemainingAmount <= 0) {
                newStatus = 'PAID';
            }
            else if (newPaidAmount === 0) {
                newStatus = 'PENDING';
            }
            // Record payment
            await tx.debtPayment.create({
                data: {
                    debtId,
                    amount: payment.amount,
                    method: payment.method,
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
    async getStatistics() {
        const now = new Date();
        const debts = await this.prisma.debt.findMany({
            where: {
                status: { not: 'CANCELLED' },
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
            if (!d.dueDate)
                return;
            const daysOverdue = Math.floor((now.getTime() - d.dueDate.getTime()) / (1000 * 60 * 60 * 24));
            if (daysOverdue < 30)
                overdueDaysRange.lessThan30++;
            else if (daysOverdue < 60)
                overdueDaysRange.from30to60++;
            else if (daysOverdue < 90)
                overdueDaysRange.from60to90++;
            else
                overdueDaysRange.moreThan90++;
        });
        const averageDebtAmount = totalDebts > 0 ? totalAmount / totalDebts : 0;
        const averageDaysOverdue = overdueCount > 0
            ? Math.floor(overdueDebts.reduce((sum, d) => {
                if (!d.dueDate)
                    return sum;
                return sum + (now.getTime() - d.dueDate.getTime()) / (1000 * 60 * 60 * 24);
            }, 0) / overdueCount)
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
    async getAgingReport(customerId) {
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
        const customerMap = new Map();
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
            if (daysOverdue < 30)
                report.lessThan30++;
            else if (daysOverdue < 60)
                report.from30to60++;
            else if (daysOverdue < 90)
                report.from60to90++;
            else
                report.moreThan90++;
        });
        return Array.from(customerMap.values()).sort((a, b) => b.totalAmount - a.totalAmount);
    }
}
exports.DebtRepository = DebtRepository;
//# sourceMappingURL=DebtRepository.js.map