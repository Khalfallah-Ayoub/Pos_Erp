"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvalidDueDateError = exports.DebtAlreadyPaidError = exports.InvalidPaymentAmountError = exports.CustomerNotFoundError = exports.DebtNotFoundError = exports.DebtService = void 0;
// Custom Errors
class DebtNotFoundError extends Error {
    constructor(id) {
        super(`الدين المعرّف برقم ${id} غير موجود`);
        this.name = 'DebtNotFoundError';
    }
}
exports.DebtNotFoundError = DebtNotFoundError;
class CustomerNotFoundError extends Error {
    constructor(id) {
        super(`العميل المعرّف برقم ${id} غير موجود`);
        this.name = 'CustomerNotFoundError';
    }
}
exports.CustomerNotFoundError = CustomerNotFoundError;
class InvalidPaymentAmountError extends Error {
    constructor(amount, remaining) {
        super(`مبلغ الدفعة (${amount}) لا يمكن أن يكون أكبر من المبلغ المتبقي (${remaining})`);
        this.name = 'InvalidPaymentAmountError';
    }
}
exports.InvalidPaymentAmountError = InvalidPaymentAmountError;
class DebtAlreadyPaidError extends Error {
    constructor() {
        super('هذا الدين مدفوع بالفعل');
        this.name = 'DebtAlreadyPaidError';
    }
}
exports.DebtAlreadyPaidError = DebtAlreadyPaidError;
class InvalidDueDateError extends Error {
    constructor() {
        super('تاريخ الاستحقاق يجب أن يكون في المستقبل');
        this.name = 'InvalidDueDateError';
    }
}
exports.InvalidDueDateError = InvalidDueDateError;
class DebtService {
    repository;
    customerRepository;
    prisma;
    constructor(repository, customerRepository, // Customer repository for balance updates
    prisma // Prisma client for transactions
    ) {
        this.repository = repository;
        this.customerRepository = customerRepository;
        this.prisma = prisma;
    }
    /**
     * Create a new debt
     */
    async createDebt(data) {
        // Verify customer exists
        const customer = await this.customerRepository.findById(data.customerId);
        if (!customer) {
            throw new CustomerNotFoundError(data.customerId);
        }
        // Validate due date if provided
        if (data.dueDate) {
            const dueDateObj = new Date(data.dueDate);
            if (dueDateObj < new Date()) {
                throw new InvalidDueDateError();
            }
        }
        const debt = await this.repository.create(data);
        // Update customer total debt
        await this.recalculateCustomerBalance(data.customerId);
        return debt;
    }
    /**
     * Create debt automatically from a deferred sale
     */
    async createFromSale(saleId, customerId, amount, dueDate) {
        return this.createDebt({
            customerId,
            saleId,
            originalAmount: amount,
            dueDate: dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days default
            notes: `دين من البيعة ${saleId}`,
        });
    }
    /**
     * Update debt information
     */
    async updateDebt(id, data) {
        const debt = await this.repository.findById(id);
        if (!debt) {
            throw new DebtNotFoundError(id);
        }
        // Validate due date if provided
        if (data.dueDate) {
            const dueDateObj = new Date(data.dueDate);
            if (dueDateObj < new Date()) {
                throw new InvalidDueDateError();
            }
        }
        return this.repository.update(id, data);
    }
    /**
     * Delete debt (soft delete)
     */
    async deleteDebt(id) {
        const debt = await this.repository.findById(id);
        if (!debt) {
            throw new DebtNotFoundError(id);
        }
        const deletedDebt = await this.repository.softDelete(id);
        // Recalculate customer balance
        await this.recalculateCustomerBalance(debt.customerId);
        return deletedDebt;
    }
    /**
     * Restore deleted debt
     */
    async restoreDebt(id) {
        const debt = await this.repository.findById(id);
        if (!debt) {
            throw new DebtNotFoundError(id);
        }
        const restoredDebt = await this.repository.restore(id);
        // Recalculate customer balance
        await this.recalculateCustomerBalance(debt.customerId);
        return restoredDebt;
    }
    /**
     * Record a payment for a debt
     */
    async recordPayment(debtId, payment) {
        const debt = await this.repository.findById(debtId);
        if (!debt) {
            throw new DebtNotFoundError(debtId);
        }
        // Check if debt is already paid
        if (debt.status === 'PAID') {
            throw new DebtAlreadyPaidError();
        }
        // Validate payment amount
        const remaining = Number(debt.remainingAmount);
        if (payment.amount > remaining) {
            throw new InvalidPaymentAmountError(payment.amount, remaining);
        }
        const updatedDebt = await this.repository.recordPayment(debtId, payment);
        // Recalculate customer balance
        await this.recalculateCustomerBalance(debt.customerId);
        return updatedDebt;
    }
    /**
     * Get debt by ID
     */
    async getDebtById(id) {
        const debt = await this.repository.findById(id, true);
        if (!debt) {
            throw new DebtNotFoundError(id);
        }
        return debt;
    }
    /**
     * Get all debts with pagination
     */
    async getAllDebts(options) {
        return this.repository.findAll(options);
    }
    /**
     * Get debts by customer
     */
    async getDebtsByCustomer(customerId, options) {
        // Verify customer exists
        const customer = await this.customerRepository.findById(customerId);
        if (!customer) {
            throw new CustomerNotFoundError(customerId);
        }
        return this.repository.findByCustomer(customerId, options);
    }
    /**
     * Get debts by status
     */
    async getDebtsByStatus(status, options) {
        const validStatuses = ['PENDING', 'PARTIALLY_PAID', 'PAID', 'CANCELLED'];
        if (!validStatuses.includes(status)) {
            throw new Error('حالة الدين غير صحيحة');
        }
        return this.repository.findByStatus(status, options);
    }
    /**
     * Get overdue debts
     */
    async getOverdueDebts(options) {
        return this.repository.findOverdueDebts(options);
    }
    /**
     * Get debt statistics
     */
    async getStatistics() {
        return this.repository.getStatistics();
    }
    /**
     * Get aging report
     */
    async getAgingReport(customerId) {
        if (customerId) {
            // Verify customer exists
            const customer = await this.customerRepository.findById(customerId);
            if (!customer) {
                throw new CustomerNotFoundError(customerId);
            }
        }
        return this.repository.getAgingReport(customerId);
    }
    /**
     * Search debts by customer name or ID
     */
    async searchDebts(query, options) {
        // This would require a more sophisticated search in the repository
        // For now, return all debts with the query as a filter
        const result = await this.repository.findAll(options);
        // Filter by customer name or debt ID
        const filtered = result.debts.filter((debt) => debt.id.includes(query) ||
            debt.customer?.name.toLowerCase().includes(query.toLowerCase()) ||
            debt.customerId.includes(query));
        return {
            debts: filtered,
            total: filtered.length,
        };
    }
    /**
     * Private method: Recalculate customer total debt
     * Called after debt operations to keep customer balance in sync
     */
    async recalculateCustomerBalance(customerId) {
        const { debts } = await this.repository.findByCustomer(customerId, {
            limit: 1000, // Get all debts for this customer
        });
        // Sum all unpaid debts
        const totalDebt = debts
            .filter((d) => d.status !== 'PAID' && d.status !== 'CANCELLED')
            .reduce((sum, d) => sum + Number(d.remainingAmount), 0);
        // Update customer record
        await this.customerRepository.updateBalance(customerId, totalDebt);
    }
}
exports.DebtService = DebtService;
//# sourceMappingURL=DebtService.js.map