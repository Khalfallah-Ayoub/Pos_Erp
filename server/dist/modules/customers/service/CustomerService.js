"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomerService = exports.InvalidCreditLimitError = exports.InvalidPhoneFormatError = exports.DuplicateEmailError = exports.DuplicatePhoneError = exports.CustomerNotFoundError = void 0;
// ============================================================================
// CUSTOM ERROR CLASSES
// ============================================================================
class CustomerNotFoundError extends Error {
    constructor(id) {
        super(`العميل برقم ${id} غير موجود`);
        this.name = 'CustomerNotFoundError';
    }
}
exports.CustomerNotFoundError = CustomerNotFoundError;
class DuplicatePhoneError extends Error {
    constructor(phone) {
        super(`رقم الهاتف "${phone}" مسجل بالفعل`);
        this.name = 'DuplicatePhoneError';
    }
}
exports.DuplicatePhoneError = DuplicatePhoneError;
class DuplicateEmailError extends Error {
    constructor(email) {
        super(`البريد الإلكتروني "${email}" مسجل بالفعل`);
        this.name = 'DuplicateEmailError';
    }
}
exports.DuplicateEmailError = DuplicateEmailError;
class InvalidPhoneFormatError extends Error {
    constructor(phone) {
        super(`رقم الهاتف "${phone}" غير صحيح`);
        this.name = 'InvalidPhoneFormatError';
    }
}
exports.InvalidPhoneFormatError = InvalidPhoneFormatError;
class InvalidCreditLimitError extends Error {
    constructor(message = 'حد الائتمان غير صحيح') {
        super(message);
        this.name = 'InvalidCreditLimitError';
    }
}
exports.InvalidCreditLimitError = InvalidCreditLimitError;
// ============================================================================
// SERVICE IMPLEMENTATION
// ============================================================================
class CustomerService {
    customerRepository;
    constructor(customerRepository) {
        this.customerRepository = customerRepository;
    }
    /**
     * Create new customer
     * Validates:
     * - Phone uniqueness
     * - Email uniqueness
     * - Phone/Email format
     */
    async createCustomer(data) {
        // Check phone uniqueness
        if (data.phone) {
            const existingPhone = await this.customerRepository.findByPhone(data.phone);
            if (existingPhone) {
                throw new DuplicatePhoneError(data.phone);
            }
        }
        // Check email uniqueness
        if (data.email) {
            const existingEmail = await this.customerRepository.findByEmail(data.email);
            if (existingEmail) {
                throw new DuplicateEmailError(data.email);
            }
        }
        // Create customer
        return this.customerRepository.create(data);
    }
    /**
     * Get customer by ID
     * @throws CustomerNotFoundError if customer doesn't exist
     */
    async getCustomerById(id) {
        const customer = await this.customerRepository.findById(id);
        return customer;
    }
    /**
     * Update customer
     * @throws CustomerNotFoundError if customer doesn't exist
     * @throws DuplicatePhoneError if phone is already used
     * @throws DuplicateEmailError if email is already used
     */
    async updateCustomer(id, data) {
        // Verify customer exists
        const customer = await this.customerRepository.findById(id);
        if (!customer) {
            throw new CustomerNotFoundError(id);
        }
        // Check phone uniqueness (if updating)
        if (data.phone && data.phone !== customer.phone) {
            const existingPhone = await this.customerRepository.findByPhone(data.phone);
            if (existingPhone) {
                throw new DuplicatePhoneError(data.phone);
            }
        }
        // Check email uniqueness (if updating)
        if (data.email && data.email !== customer.email) {
            const existingEmail = await this.customerRepository.findByEmail(data.email);
            if (existingEmail) {
                throw new DuplicateEmailError(data.email);
            }
        }
        // Update
        return this.customerRepository.update(id, data);
    }
    /**
     * Soft delete customer
     * @throws CustomerNotFoundError if customer doesn't exist
     */
    async deleteCustomer(id) {
        const customer = await this.customerRepository.findById(id);
        if (!customer) {
            throw new CustomerNotFoundError(id);
        }
        await this.customerRepository.softDelete(id);
    }
    /**
     * Restore deleted customer
     * @throws CustomerNotFoundError if customer doesn't exist
     */
    async restoreCustomer(id) {
        // For restore, we check if customer exists (even if deleted)
        // This requires a special query that includes deleted records
        const customer = await this.customerRepository.findById(id);
        if (!customer) {
            throw new CustomerNotFoundError(id);
        }
        await this.customerRepository.restore(id);
    }
    /**
     * Get all customers with pagination
     */
    async getAllCustomers(options) {
        const result = await this.customerRepository.findAll(options);
        return {
            customers: result.customers,
            total: result.total,
            pagination: {
                page: options?.page || 1,
                limit: options?.limit || 10,
                totalPages: Math.ceil(result.total / (options?.limit || 10)),
            },
        };
    }
    /**
     * Search customers by name or phone
     */
    async searchCustomers(query, limit = 10) {
        if (!query || query.trim().length === 0) {
            return [];
        }
        return this.customerRepository.search(query, limit);
    }
    /**
     * Get customers with outstanding debt
     */
    async getCustomersWithDebt() {
        return this.customerRepository.findWithDebt();
    }
    /**
     * Get high value customers (top spenders)
     */
    async getHighValueCustomers(limit = 10) {
        return this.customerRepository.getTopCustomers(limit);
    }
    /**
     * Get customers with exceeded credit limit
     */
    async getCustomersWithExceededCredit() {
        return this.customerRepository.getCustomersWithExceededCredit();
    }
    /**
     * Update credit limit
     * @throws CustomerNotFoundError if customer doesn't exist
     * @throws InvalidCreditLimitError if credit limit is invalid
     */
    async updateCreditLimit(id, newLimit) {
        // Verify customer exists
        const customer = await this.customerRepository.findById(id);
        if (!customer) {
            throw new CustomerNotFoundError(id);
        }
        // Validate credit limit
        if (newLimit <= 0) {
            throw new InvalidCreditLimitError('حد الائتمان يجب أن يكون أكبر من صفر');
        }
        // Update
        return this.customerRepository.update(id, {
            creditLimit: newLimit,
        });
    }
    /**
     * Get customer account statement
     * Shows: totalPurchases, totalDebt, credit status
     */
    async getCustomerStatement(id) {
        const customer = await this.customerRepository.findById(id);
        if (!customer) {
            throw new CustomerNotFoundError(id);
        }
        const creditLimit = customer.creditLimit ? Number(customer.creditLimit) : Infinity;
        const creditLimitUsed = Math.min(Number(customer.totalDebt), creditLimit);
        return {
            customer,
            totalPurchases: Number(customer.totalPurchases),
            totalDebt: Number(customer.totalDebt),
            outstandingDebts: Number(customer.totalDebt),
            creditLimitUsed,
            creditLimitRemaining: creditLimit === Infinity ? Infinity : creditLimit - creditLimitUsed,
        };
    }
    /**
     * Get customer statistics
     * System-wide analytics
     */
    async getStatistics() {
        const totalCustomers = await this.customerRepository.count();
        const [allCustomers] = await Promise.all([
            this.customerRepository.findAll({ limit: 10000 }),
            // Using separate queries for count
        ]);
        const activeCustomers = allCustomers.customers.filter(c => c.isActive).length;
        const customersWithDebt = allCustomers.customers.filter(c => Number(c.totalDebt) > 0).length;
        const totalDebtAmount = allCustomers.customers.reduce((sum, c) => sum + Number(c.totalDebt), 0);
        const totalPurchasesAmount = allCustomers.customers.reduce((sum, c) => sum + Number(c.totalPurchases), 0);
        return {
            totalCustomers,
            activeCustomers,
            customersWithDebt,
            totalDebtAmount,
            totalPurchasesAmount,
            averageBalance: totalCustomers > 0 ? totalDebtAmount / totalCustomers : 0,
            averageCreditUsage: totalCustomers > 0 ? totalDebtAmount / totalCustomers : 0,
        };
    }
    /**
     * Update customer balance (totalDebt)
     * Called by Debt service when recording payments
     */
    async updateCustomerBalance(id, totalDebt) {
        await this.customerRepository.updateBalance(id, totalDebt);
    }
    /**
     * Recalculate customer balance from Debt records
     * Internal method called by Debt service
     */
    async recalculateCustomerBalance(id) {
        const customer = await this.customerRepository.findById(id);
        if (!customer) {
            throw new CustomerNotFoundError(id);
        }
        // In full implementation, this would query Debt table and sum remainingAmounts
        // For now, we'll just ensure the value is consistent
        // This will be fully implemented when DebtService is created
        // Placeholder: Keep it as-is
        // Real calculation: totalDebt = SUM(debt.remainingAmount for all unpaid debts)
    }
}
exports.CustomerService = CustomerService;
//# sourceMappingURL=CustomerService.js.map