import { PrismaClient } from '@prisma/client';
import { ICustomer, ICreateCustomerData, IUpdateCustomerData, ICustomerRepository, ICustomerQueryOptions } from '../interfaces';
export declare class CustomerRepository implements ICustomerRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    /**
     * Find customer by ID
     */
    findById(id: string): Promise<ICustomer | null>;
    /**
     * Find customer by phone number
     */
    findByPhone(phone: string): Promise<ICustomer | null>;
    /**
     * Find customer by email
     */
    findByEmail(email: string): Promise<ICustomer | null>;
    /**
     * Create new customer
     */
    create(data: ICreateCustomerData): Promise<ICustomer>;
    /**
     * Update customer
     */
    update(id: string, data: IUpdateCustomerData): Promise<ICustomer>;
    /**
     * Soft delete customer (set deletedAt)
     */
    softDelete(id: string): Promise<void>;
    /**
     * Restore deleted customer
     */
    restore(id: string): Promise<void>;
    /**
     * Find all customers with pagination, sorting, filtering
     */
    findAll(options?: ICustomerQueryOptions): Promise<{
        customers: ICustomer[];
        total: number;
    }>;
    /**
     * Search customers by name/phone
     */
    search(query: string, limit?: number): Promise<ICustomer[]>;
    /**
     * Find all customers with outstanding debt
     */
    findWithDebt(): Promise<ICustomer[]>;
    /**
     * Find customers by active status
     */
    findByStatus(isActive: boolean): Promise<ICustomer[]>;
    /**
     * Count total customers
     */
    count(includeDeleted?: boolean): Promise<number>;
    /**
     * Update customer balance (totalDebt)
     * Called by Debt service after payment recording
     */
    updateBalance(id: string, totalDebt: number): Promise<void>;
    /**
     * Get top spending customers
     */
    getTopCustomers(limit?: number): Promise<ICustomer[]>;
    /**
     * Get customers with exceeded credit limit
     */
    getCustomersWithExceededCredit(): Promise<ICustomer[]>;
    /**
     * Update customer total purchases
     */
    updateTotalPurchases(id: string, totalPurchases: number): Promise<void>;
}
//# sourceMappingURL=CustomerRepository.d.ts.map