import { ICustomer, ICreateCustomerData, IUpdateCustomerData, ICustomerService, ICustomerRepository, ICustomerQueryOptions, ICustomerStatement, ICustomerStatistics } from '../interfaces';
export declare class CustomerNotFoundError extends Error {
    constructor(id: string);
}
export declare class DuplicatePhoneError extends Error {
    constructor(phone: string);
}
export declare class DuplicateEmailError extends Error {
    constructor(email: string);
}
export declare class InvalidPhoneFormatError extends Error {
    constructor(phone: string);
}
export declare class InvalidCreditLimitError extends Error {
    constructor(message?: string);
}
export declare class CustomerService implements ICustomerService {
    private readonly customerRepository;
    constructor(customerRepository: ICustomerRepository);
    /**
     * Create new customer
     * Validates:
     * - Phone uniqueness
     * - Email uniqueness
     * - Phone/Email format
     */
    createCustomer(data: ICreateCustomerData): Promise<ICustomer>;
    /**
     * Get customer by ID
     * @throws CustomerNotFoundError if customer doesn't exist
     */
    getCustomerById(id: string): Promise<ICustomer | null>;
    /**
     * Update customer
     * @throws CustomerNotFoundError if customer doesn't exist
     * @throws DuplicatePhoneError if phone is already used
     * @throws DuplicateEmailError if email is already used
     */
    updateCustomer(id: string, data: IUpdateCustomerData): Promise<ICustomer>;
    /**
     * Soft delete customer
     * @throws CustomerNotFoundError if customer doesn't exist
     */
    deleteCustomer(id: string): Promise<void>;
    /**
     * Restore deleted customer
     * @throws CustomerNotFoundError if customer doesn't exist
     */
    restoreCustomer(id: string): Promise<void>;
    /**
     * Get all customers with pagination
     */
    getAllCustomers(options?: ICustomerQueryOptions): Promise<{
        customers: ICustomer[];
        total: number;
        pagination: {
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    /**
     * Search customers by name or phone
     */
    searchCustomers(query: string, limit?: number): Promise<ICustomer[]>;
    /**
     * Get customers with outstanding debt
     */
    getCustomersWithDebt(): Promise<ICustomer[]>;
    /**
     * Get high value customers (top spenders)
     */
    getHighValueCustomers(limit?: number): Promise<ICustomer[]>;
    /**
     * Get customers with exceeded credit limit
     */
    getCustomersWithExceededCredit(): Promise<ICustomer[]>;
    /**
     * Update credit limit
     * @throws CustomerNotFoundError if customer doesn't exist
     * @throws InvalidCreditLimitError if credit limit is invalid
     */
    updateCreditLimit(id: string, newLimit: number): Promise<ICustomer>;
    /**
     * Get customer account statement
     * Shows: totalPurchases, totalDebt, credit status
     */
    getCustomerStatement(id: string): Promise<ICustomerStatement>;
    /**
     * Get customer statistics
     * System-wide analytics
     */
    getStatistics(): Promise<ICustomerStatistics>;
    /**
     * Update customer balance (totalDebt)
     * Called by Debt service when recording payments
     */
    updateCustomerBalance(id: string, totalDebt: number): Promise<void>;
    /**
     * Recalculate customer balance from Debt records
     * Internal method called by Debt service
     */
    recalculateCustomerBalance(id: string): Promise<void>;
}
//# sourceMappingURL=CustomerService.d.ts.map