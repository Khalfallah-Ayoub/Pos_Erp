import { ICustomer, ICreateCustomerData, IUpdateCustomerData, ICustomerQueryOptions } from './ICustomer';
export interface ICustomerRepository {
    findById(id: string): Promise<ICustomer | null>;
    findByPhone(phone: string): Promise<ICustomer | null>;
    findByEmail(email: string): Promise<ICustomer | null>;
    create(data: ICreateCustomerData): Promise<ICustomer>;
    update(id: string, data: IUpdateCustomerData): Promise<ICustomer>;
    softDelete(id: string): Promise<void>;
    restore(id: string): Promise<void>;
    findAll(options?: ICustomerQueryOptions): Promise<{
        customers: ICustomer[];
        total: number;
    }>;
    search(query: string, limit?: number): Promise<ICustomer[]>;
    findWithDebt(): Promise<ICustomer[]>;
    getTopCustomers(limit: number): Promise<ICustomer[]>;
    getCustomersWithExceededCredit(): Promise<ICustomer[]>;
    findByStatus(isActive: boolean): Promise<ICustomer[]>;
    count(includeDeleted?: boolean): Promise<number>;
    updateBalance(id: string, totalDebt: number): Promise<void>;
    updateTotalPurchases(id: string, totalPurchases: number): Promise<void>;
}
//# sourceMappingURL=ICustomerRepository.d.ts.map