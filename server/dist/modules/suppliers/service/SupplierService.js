"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupplierService = exports.InvalidBalanceError = exports.DuplicateSupplierError = exports.SupplierNotFoundError = void 0;
/**
 * Custom Error Classes for Supplier Operations
 */
class SupplierNotFoundError extends Error {
    constructor(id) {
        super(`Supplier with id ${id} not found`);
        this.name = 'SupplierNotFoundError';
    }
}
exports.SupplierNotFoundError = SupplierNotFoundError;
class DuplicateSupplierError extends Error {
    constructor(field, value) {
        super(`Supplier with ${field} "${value}" already exists`);
        this.name = 'DuplicateSupplierError';
    }
}
exports.DuplicateSupplierError = DuplicateSupplierError;
class InvalidBalanceError extends Error {
    constructor(message) {
        super(message);
        this.name = 'InvalidBalanceError';
    }
}
exports.InvalidBalanceError = InvalidBalanceError;
/**
 * Supplier Service Implementation
 *
 * Design Patterns Applied:
 * - Repository Pattern: Data access abstraction via ISupplierRepository
 * - Service Layer Pattern: Business logic encapsulation
 *
 * SOLID Principles Applied:
 * - Single Responsibility: Only handles supplier business logic
 * - Open/Closed: Extensible via interface, closed for modification
 * - Dependency Inversion: Depends on ISupplierRepository abstraction
 */
class SupplierService {
    supplierRepository;
    constructor(supplierRepository) {
        this.supplierRepository = supplierRepository;
    }
    /**
     * Create a new supplier
     * Validates uniqueness of name, phone, and email
     */
    async createSupplier(data) {
        // Check for duplicate name
        const existingByName = await this.supplierRepository.findByName(data.name);
        if (existingByName) {
            throw new DuplicateSupplierError('name', data.name);
        }
        // Check for duplicate phone if provided
        if (data.phone) {
            const existingByPhone = await this.supplierRepository.findByPhone(data.phone);
            if (existingByPhone) {
                throw new DuplicateSupplierError('phone', data.phone);
            }
        }
        // Check for duplicate email if provided
        if (data.email) {
            const existingByEmail = await this.supplierRepository.findByEmail(data.email);
            if (existingByEmail) {
                throw new DuplicateSupplierError('email', data.email);
            }
        }
        return this.supplierRepository.create({
            name: data.name,
            phone: data.phone,
            email: data.email,
            address: data.address,
            taxNumber: data.taxNumber,
            notes: data.notes,
            balance: 0,
        });
    }
    /**
     * Update an existing supplier
     */
    async updateSupplier(id, data) {
        const supplier = await this.supplierRepository.findById(id);
        if (!supplier) {
            throw new SupplierNotFoundError(id);
        }
        // Check for duplicate name if updating name
        if (data.name && data.name !== supplier.name) {
            const existingByName = await this.supplierRepository.findByName(data.name);
            if (existingByName && existingByName.id !== id) {
                throw new DuplicateSupplierError('name', data.name);
            }
        }
        // Check for duplicate phone if updating phone
        if (data.phone && data.phone !== supplier.phone) {
            const existingByPhone = await this.supplierRepository.findByPhone(data.phone);
            if (existingByPhone && existingByPhone.id !== id) {
                throw new DuplicateSupplierError('phone', data.phone);
            }
        }
        // Check for duplicate email if updating email
        if (data.email && data.email !== supplier.email) {
            const existingByEmail = await this.supplierRepository.findByEmail(data.email);
            if (existingByEmail && existingByEmail.id !== id) {
                throw new DuplicateSupplierError('email', data.email);
            }
        }
        return this.supplierRepository.update(id, data);
    }
    /**
     * Soft delete a supplier
     */
    async deleteSupplier(id) {
        const supplier = await this.supplierRepository.findById(id);
        if (!supplier) {
            throw new SupplierNotFoundError(id);
        }
        await this.supplierRepository.softDelete(id);
    }
    /**
     * Get supplier by ID
     */
    async getSupplierById(id) {
        const supplier = await this.supplierRepository.findById(id);
        if (!supplier) {
            throw new SupplierNotFoundError(id);
        }
        return supplier;
    }
    /**
     * Get supplier with relations (purchase orders, payments count)
     */
    async getSupplierWithRelations(id) {
        const supplier = await this.supplierRepository.findByIdWithRelations(id);
        if (!supplier) {
            throw new SupplierNotFoundError(id);
        }
        return supplier;
    }
    /**
     * Get all suppliers with pagination
     */
    async getAllSuppliers(options) {
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const { suppliers, total } = await this.supplierRepository.findAll({
            page,
            limit,
            search: options?.search,
            isActive: options?.isActive,
            sortBy: options?.sortBy,
            sortOrder: options?.sortOrder,
        });
        return {
            suppliers,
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
     * Activate a supplier
     */
    async activateSupplier(id) {
        const supplier = await this.supplierRepository.findById(id);
        if (!supplier) {
            throw new SupplierNotFoundError(id);
        }
        await this.supplierRepository.update(id, { isActive: true });
    }
    /**
     * Deactivate a supplier
     */
    async deactivateSupplier(id) {
        const supplier = await this.supplierRepository.findById(id);
        if (!supplier) {
            throw new SupplierNotFoundError(id);
        }
        await this.supplierRepository.update(id, { isActive: false });
    }
    /**
     * Restore a soft-deleted supplier
     */
    async restoreSupplier(id) {
        await this.supplierRepository.restore(id);
    }
    /**
     * Get supplier balance
     */
    async getSupplierBalance(id) {
        const supplier = await this.supplierRepository.findById(id);
        if (!supplier) {
            throw new SupplierNotFoundError(id);
        }
        return Number(supplier.balance);
    }
    /**
     * Record a payment to supplier (decreases balance/debt)
     */
    async recordPayment(supplierId, amount) {
        if (amount <= 0) {
            throw new InvalidBalanceError('Payment amount must be positive');
        }
        const supplier = await this.supplierRepository.findById(supplierId);
        if (!supplier) {
            throw new SupplierNotFoundError(supplierId);
        }
        return this.supplierRepository.decrementBalance(supplierId, amount);
    }
    /**
     * Record a purchase from supplier (increases balance/debt)
     */
    async recordPurchase(supplierId, amount) {
        if (amount <= 0) {
            throw new InvalidBalanceError('Purchase amount must be positive');
        }
        const supplier = await this.supplierRepository.findById(supplierId);
        if (!supplier) {
            throw new SupplierNotFoundError(supplierId);
        }
        return this.supplierRepository.incrementBalance(supplierId, amount);
    }
    /**
     * Search suppliers by name, phone, email, or tax number
     */
    async searchSuppliers(query) {
        if (!query || query.trim().length === 0) {
            return [];
        }
        return this.supplierRepository.search(query.trim());
    }
    /**
     * Get all active suppliers
     */
    async getActiveSuppliers() {
        return this.supplierRepository.findActive();
    }
    /**
     * Get all suppliers with outstanding debt
     */
    async getSuppliersWithDebt() {
        return this.supplierRepository.findWithDebt();
    }
    /**
     * Get supplier statistics
     */
    async getStatistics() {
        return this.supplierRepository.getStatistics();
    }
}
exports.SupplierService = SupplierService;
//# sourceMappingURL=SupplierService.js.map