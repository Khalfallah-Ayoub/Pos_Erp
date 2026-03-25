import {
  ICustomer,
  ICreateCustomerData,
  IUpdateCustomerData,
  ICustomerQueryOptions,
  ICustomerStatement,
  ICustomerStatistics,
} from './ICustomer';

export interface ICustomerService {
  // CRUD Operations
  createCustomer(data: ICreateCustomerData): Promise<ICustomer>;
  getCustomerById(id: string): Promise<ICustomer | null>;
  updateCustomer(id: string, data: IUpdateCustomerData): Promise<ICustomer>;
  deleteCustomer(id: string): Promise<void>;
  restoreCustomer(id: string): Promise<void>;

  // Query Operations
  getAllCustomers(
    options?: ICustomerQueryOptions
  ): Promise<{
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

  // Credit management
  updateCreditLimit(id: string, newLimit: number): Promise<ICustomer>;

  // Statements & Analytics
  getCustomerStatement(id: string): Promise<ICustomerStatement>;
  getStatistics(): Promise<ICustomerStatistics>;

  // Internal helper (called by Debt service)
  updateCustomerBalance(id: string, totalDebt: number): Promise<void>;
  recalculateCustomerBalance(id: string): Promise<void>;
}
