import { ISupplierService, ISupplierRepository, ISupplier, ISupplierWithRelations, ISupplierStatistics, ICreateSupplierDto, IUpdateSupplierDto, ISupplierQueryDto, IPaginationInfo } from '../interfaces';
/**
 * Custom Error Classes for Supplier Operations
 */
export declare class SupplierNotFoundError extends Error {
    constructor(id: string);
}
export declare class DuplicateSupplierError extends Error {
    constructor(field: string, value: string);
}
export declare class InvalidBalanceError extends Error {
    constructor(message: string);
}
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
export declare class SupplierService implements ISupplierService {
    private readonly supplierRepository;
    constructor(supplierRepository: ISupplierRepository);
    /**
     * Create a new supplier
     * Validates uniqueness of name, phone, and email
     */
    createSupplier(data: ICreateSupplierDto): Promise<ISupplier>;
    /**
     * Update an existing supplier
     */
    updateSupplier(id: string, data: IUpdateSupplierDto): Promise<ISupplier>;
    /**
     * Soft delete a supplier
     */
    deleteSupplier(id: string): Promise<void>;
    /**
     * Get supplier by ID
     */
    getSupplierById(id: string): Promise<ISupplier>;
    /**
     * Get supplier with relations (purchase orders, payments count)
     */
    getSupplierWithRelations(id: string): Promise<ISupplierWithRelations>;
    /**
     * Get all suppliers with pagination
     */
    getAllSuppliers(options?: ISupplierQueryDto): Promise<{
        suppliers: ISupplier[];
        total: number;
        pagination: IPaginationInfo;
    }>;
    /**
     * Activate a supplier
     */
    activateSupplier(id: string): Promise<void>;
    /**
     * Deactivate a supplier
     */
    deactivateSupplier(id: string): Promise<void>;
    /**
     * Restore a soft-deleted supplier
     */
    restoreSupplier(id: string): Promise<void>;
    /**
     * Get supplier balance
     */
    getSupplierBalance(id: string): Promise<number>;
    /**
     * Record a payment to supplier (decreases balance/debt)
     */
    recordPayment(supplierId: string, amount: number): Promise<ISupplier>;
    /**
     * Record a purchase from supplier (increases balance/debt)
     */
    recordPurchase(supplierId: string, amount: number): Promise<ISupplier>;
    /**
     * Search suppliers by name, phone, email, or tax number
     */
    searchSuppliers(query: string): Promise<ISupplier[]>;
    /**
     * Get all active suppliers
     */
    getActiveSuppliers(): Promise<ISupplier[]>;
    /**
     * Get all suppliers with outstanding debt
     */
    getSuppliersWithDebt(): Promise<ISupplier[]>;
    /**
     * Get supplier statistics
     */
    getStatistics(): Promise<ISupplierStatistics>;
}
//# sourceMappingURL=SupplierService.d.ts.map