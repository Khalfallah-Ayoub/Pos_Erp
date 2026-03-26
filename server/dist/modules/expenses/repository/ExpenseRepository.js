"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpenseRepository = void 0;
const library_1 = require("@prisma/client/runtime/library");
/**
 * Expense Repository - Data Access Layer
 */
class ExpenseRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    /**
     * Create new expense
     */
    async create(data) {
        return this.prisma.expense.create({
            data: {
                title: data.title,
                description: data.description,
                category: data.category,
                amount: new library_1.Decimal(data.amount),
                expenseDate: data.expenseDate || new Date(),
                supplierId: data.supplierId,
                purchaseOrderId: data.purchaseOrderId,
                shiftId: data.shiftId,
                createdById: data.createdById,
                attachmentUrls: data.attachmentUrls || [],
                notes: data.notes,
            },
        });
    }
    /**
     * Find expense by ID
     */
    async findById(id) {
        return this.prisma.expense.findUnique({
            where: { id },
        });
    }
    /**
     * Get all expenses with pagination
     */
    async findAll(options) {
        const page = options.page || 1;
        const limit = options.limit || 10;
        const skip = (page - 1) * limit;
        const sortBy = options.sortBy || 'createdAt';
        const sortOrder = options.sortOrder || 'desc';
        const [expenses, total] = await Promise.all([
            this.prisma.expense.findMany({
                where: { deletedAt: null },
                skip,
                take: limit,
                orderBy: { [sortBy]: sortOrder },
            }),
            this.prisma.expense.count({
                where: { deletedAt: null },
            }),
        ]);
        return { expenses, total };
    }
    /**
     * Update expense
     */
    async update(id, data) {
        const updateData = {
            updatedAt: new Date(),
        };
        if (data.title !== undefined)
            updateData.title = data.title;
        if (data.description !== undefined)
            updateData.description = data.description;
        if (data.category !== undefined)
            updateData.category = data.category;
        if (data.amount !== undefined)
            updateData.amount = new library_1.Decimal(data.amount);
        if (data.expenseDate !== undefined)
            updateData.expenseDate = data.expenseDate;
        if (data.status !== undefined)
            updateData.status = data.status;
        if (data.attachmentUrls !== undefined)
            updateData.attachmentUrls = data.attachmentUrls;
        if (data.notes !== undefined)
            updateData.notes = data.notes;
        return this.prisma.expense.update({
            where: { id },
            data: updateData,
        });
    }
    /**
     * Soft delete expense
     */
    async softDelete(id) {
        await this.prisma.expense.update({
            where: { id },
            data: {
                deletedAt: new Date(),
            },
        });
    }
    /**
     * Find expenses by category
     */
    async findByCategory(category, options) {
        const page = options.page || 1;
        const limit = options.limit || 10;
        const skip = (page - 1) * limit;
        const sortBy = options.sortBy || 'createdAt';
        const sortOrder = options.sortOrder || 'desc';
        const [expenses, total] = await Promise.all([
            this.prisma.expense.findMany({
                where: {
                    category,
                    deletedAt: null,
                },
                skip,
                take: limit,
                orderBy: { [sortBy]: sortOrder },
            }),
            this.prisma.expense.count({
                where: {
                    category,
                    deletedAt: null,
                },
            }),
        ]);
        return { expenses, total };
    }
    /**
     * Find expenses by date range
     */
    async findByDateRange(startDate, endDate, options) {
        const page = options.page || 1;
        const limit = options.limit || 10;
        const skip = (page - 1) * limit;
        const sortBy = options.sortBy || 'expenseDate';
        const sortOrder = options.sortOrder || 'desc';
        const [expenses, total] = await Promise.all([
            this.prisma.expense.findMany({
                where: {
                    expenseDate: {
                        gte: startDate,
                        lte: endDate,
                    },
                    deletedAt: null,
                },
                skip,
                take: limit,
                orderBy: { [sortBy]: sortOrder },
            }),
            this.prisma.expense.count({
                where: {
                    expenseDate: {
                        gte: startDate,
                        lte: endDate,
                    },
                    deletedAt: null,
                },
            }),
        ]);
        return { expenses, total };
    }
    /**
     * Find expenses by status
     */
    async findByStatus(status, options) {
        const page = options.page || 1;
        const limit = options.limit || 10;
        const skip = (page - 1) * limit;
        const sortBy = options.sortBy || 'createdAt';
        const sortOrder = options.sortOrder || 'desc';
        const [expenses, total] = await Promise.all([
            this.prisma.expense.findMany({
                where: {
                    status,
                    deletedAt: null,
                },
                skip,
                take: limit,
                orderBy: { [sortBy]: sortOrder },
            }),
            this.prisma.expense.count({
                where: {
                    status,
                    deletedAt: null,
                },
            }),
        ]);
        return { expenses, total };
    }
    /**
     * Search expenses by title or description
     */
    async search(query, options) {
        const page = options.page || 1;
        const limit = options.limit || 10;
        const skip = (page - 1) * limit;
        const sortBy = options.sortBy || 'createdAt';
        const sortOrder = options.sortOrder || 'desc';
        const [expenses, total] = await Promise.all([
            this.prisma.expense.findMany({
                where: {
                    OR: [
                        { title: { contains: query, mode: 'insensitive' } },
                        { description: { contains: query, mode: 'insensitive' } },
                        { notes: { contains: query, mode: 'insensitive' } },
                    ],
                    deletedAt: null,
                },
                skip,
                take: limit,
                orderBy: { [sortBy]: sortOrder },
            }),
            this.prisma.expense.count({
                where: {
                    OR: [
                        { title: { contains: query, mode: 'insensitive' } },
                        { description: { contains: query, mode: 'insensitive' } },
                        { notes: { contains: query, mode: 'insensitive' } },
                    ],
                    deletedAt: null,
                },
            }),
        ]);
        return { expenses, total };
    }
    /**
     * Get total expenses by category for date range
     */
    async getTotalByCategory(startDate, endDate) {
        const result = await this.prisma.expense.groupBy({
            by: ['category'],
            where: {
                expenseDate: {
                    gte: startDate,
                    lte: endDate,
                },
                deletedAt: null,
                status: 'PAID',
            },
            _sum: {
                amount: true,
            },
            _count: true,
        });
        const grouped = {};
        for (const item of result) {
            grouped[item.category] = {
                amount: item._sum.amount || new library_1.Decimal(0),
                count: item._count,
            };
        }
        return grouped;
    }
    /**
     * Get expense statistics for date range
     */
    async getStatistics(startDate, endDate) {
        // Get overall statistics
        const totalStats = await this.prisma.expense.aggregate({
            where: {
                expenseDate: {
                    gte: startDate,
                    lte: endDate,
                },
                deletedAt: null,
            },
            _sum: {
                amount: true,
            },
            _count: true,
        });
        // Get statistics by status
        const byStatus = await this.prisma.expense.groupBy({
            by: ['status'],
            where: {
                expenseDate: {
                    gte: startDate,
                    lte: endDate,
                },
                deletedAt: null,
            },
            _sum: {
                amount: true,
            },
            _count: true,
        });
        // Get statistics by category
        const byCategory = await this.getTotalByCategory(startDate, endDate);
        // Initialize status objects
        const statusStats = {
            PENDING: { amount: new library_1.Decimal(0), count: 0 },
            PAID: { amount: new library_1.Decimal(0), count: 0 },
            CANCELLED: { amount: new library_1.Decimal(0), count: 0 },
        };
        let totalPaid = new library_1.Decimal(0);
        let paidCount = 0;
        let pendingAmount = new library_1.Decimal(0);
        let cancelledAmount = new library_1.Decimal(0);
        for (const item of byStatus) {
            const amount = item._sum.amount || new library_1.Decimal(0);
            if (item.status === 'PAID') {
                statusStats.PAID = { amount, count: item._count };
                totalPaid = amount;
                paidCount = item._count;
            }
            else if (item.status === 'PENDING') {
                statusStats.PENDING = { amount, count: item._count };
                pendingAmount = amount;
            }
            else if (item.status === 'CANCELLED') {
                statusStats.CANCELLED = { amount, count: item._count };
                cancelledAmount = amount;
            }
        }
        const totalExpenses = totalStats._sum.amount || new library_1.Decimal(0);
        return {
            totalExpenses,
            paidAmount: totalPaid,
            pendingAmount,
            cancelledAmount,
            expenseCount: totalStats._count,
            paidCount,
            pendingCount: statusStats.PENDING.count,
            cancelledCount: statusStats.CANCELLED.count,
            byCategory,
            byStatus: statusStats,
        };
    }
    /**
     * Count all expenses
     */
    async count() {
        return this.prisma.expense.count({
            where: { deletedAt: null },
        });
    }
}
exports.ExpenseRepository = ExpenseRepository;
//# sourceMappingURL=ExpenseRepository.js.map