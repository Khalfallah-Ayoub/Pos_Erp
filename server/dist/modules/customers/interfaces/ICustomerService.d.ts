import { ICustomer, ICreateCustomerData, IUpdateCustomerData, ICustomerQueryOptions, ICustomerStatement, ICustomerStatistics } from './ICustomer';
export interface ICustomerService {
    createCustomer(data: ICreateCustomerData): Promise<ICustomer>;
    getCustomerById(id: string): Promise<ICustomer | null>;
    updateCustomer(id: string, data: IUpdateCustomerData): Promise<ICustomer>;
    deleteCustomer(id: string): Promise<void>;
    restoreCustomer(id: string): Promise<void>;
    getAllCustomers(options?: ICustomerQueryOptions): Promise<{
        customers: ICustomer[];
        total: number;
        pagination: {
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    searchCustomers(query: string, limit?: number): Promise<ICustomer[]>;
    getCustomersWithDebt(): Promise<ICustomer[]>;
    getHighValueCustomers(limit?: number): Promise<ICustomer[]>;
    getCustomersWithExceededCredit(): Promise<ICustomer[]>;
    updateCreditLimit(id: string, newLimit: number): Promise<ICustomer>;
    getCustomerStatement(id: string): Promise<ICustomerStatement>;
    getStatistics(): Promise<ICustomerStatistics>;
    updateCustomerBalance(id: string, totalDebt: number): Promise<void>;
    recalculateCustomerBalance(id: string): Promise<void>;
}
//# sourceMappingURL=ICustomerService.d.ts.map