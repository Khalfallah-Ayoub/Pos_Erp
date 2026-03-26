"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpenseService = void 0;
const ExpenseExceptions_1 = require("../exceptions/ExpenseExceptions");
/**
 * Expense Service - Business Logic Layer
 */
class ExpenseService {
    repository;
    prisma;
    constructor(repository, prisma) {
        this.repository = repository;
        this.prisma = prisma;
    }
    /**
     * Create new expense with validation
     */
    async createExpense(data) {
        // Validate amount
        if (data.amount <= 0) {
            throw new ExpenseExceptions_1.InvalidExpenseAmountError('المبلغ يجب أن يكون أكبر من صفر');
        }
        // Validate supplier if provided
        if (data.supplierId && this.prisma) {
            const supplier = await this.prisma.supplier.findUnique({
                where: { id: data.supplierId },
            });
            if (!supplier) {
                throw new ExpenseExceptions_1.SupplierNotFoundError(data.supplierId);
            }
        }
        // Validate purchase order if provided
        if (data.purchaseOrderId && this.prisma) {
            const purchaseOrder = await this.prisma.purchaseOrder.findUnique({
                where: { id: data.purchaseOrderId },
            });
            if (!purchaseOrder) {
                throw new ExpenseExceptions_1.PurchaseOrderNotFoundError(data.purchaseOrderId);
            }
        }
        // Validate shift if provided
        if (data.shiftId && this.prisma) {
            const shift = await this.prisma.shift.findUnique({
                where: { id: data.shiftId },
            });
            if (!shift) {
                throw new ExpenseExceptions_1.ShiftNotFoundError(data.shiftId);
            }
        }
        return this.repository.create(data);
    }
    /**
     * Get expense by ID
     */
    async getExpenseById(id) {
        const expense = await this.repository.findById(id);
        if (!expense || expense.deletedAt) {
            throw new ExpenseExceptions_1.ExpenseNotFoundError(id);
        }
        return expense;
    }
    /**
     * Get all expenses with pagination
     */
    async getAllExpenses(options) {
        return this.repository.findAll(options);
    }
    /**
     * Update expense
     */
    async updateExpense(id, data) {
        const expense = await this.getExpenseById(id);
        // Cannot update paid or cancelled expenses
        if (expense.status === 'PAID') {
            throw new ExpenseExceptions_1.ExpenseAlreadyPaidError(id);
        }
        if (expense.status === 'CANCELLED') {
            throw new ExpenseExceptions_1.ExpenseAlreadyCancelledError(id);
        }
        return this.repository.update(id, data);
    }
    /**
     * Mark expense as paid
     */
    async markAsPaid(id) {
        const expense = await this.getExpenseById(id);
        if (expense.status === 'PAID') {
            throw new ExpenseExceptions_1.ExpenseAlreadyPaidError(id);
        }
        if (expense.status === 'CANCELLED') {
            throw new ExpenseExceptions_1.ExpenseAlreadyCancelledError(id);
        }
        return this.repository.update(id, { status: 'PAID' });
    }
    /**
     * Cancel expense
     */
    async cancelExpense(id) {
        const expense = await this.getExpenseById(id);
        if (expense.status === 'CANCELLED') {
            throw new ExpenseExceptions_1.ExpenseAlreadyCancelledError(id);
        }
        return this.repository.update(id, { status: 'CANCELLED' });
    }
    /**
     * Delete expense (soft delete)
     */
    async deleteExpense(id) {
        const expense = await this.getExpenseById(id);
        await this.repository.softDelete(id);
    }
    /**
     * Get expenses by category
     */
    async getExpensesByCategory(category, options) {
        return this.repository.findByCategory(category, options);
    }
    /**
     * Get expenses by date range
     */
    async getExpensesByDateRange(startDate, endDate, options) {
        if (startDate >= endDate) {
            throw new Error('تاريخ البداية يجب أن يكون قبل تاريخ النهاية');
        }
        return this.repository.findByDateRange(startDate, endDate, options);
    }
    /**
     * Get expenses by status
     */
    async getExpensesByStatus(status, options) {
        return this.repository.findByStatus(status, options);
    }
    /**
     * Search expenses
     */
    async searchExpenses(query, options) {
        if (query.length < 2) {
            throw new Error('البحث يجب أن يكون حرفين على الأقل');
        }
        return this.repository.search(query, options);
    }
    /**
     * Get expense statistics
     */
    async getExpenseStatistics(startDate, endDate) {
        if (startDate >= endDate) {
            throw new Error('تاريخ البداية يجب أن يكون قبل تاريخ النهاية');
        }
        return this.repository.getStatistics(startDate, endDate);
    }
    /**
     * Get total expenses by category
     */
    async getTotalExpensesByCategory(startDate, endDate) {
        if (startDate >= endDate) {
            throw new Error('تاريخ البداية يجب أن يكون قبل تاريخ النهاية');
        }
        return this.repository.getTotalByCategory(startDate, endDate);
    }
}
exports.ExpenseService = ExpenseService;
//# sourceMappingURL=ExpenseService.js.map