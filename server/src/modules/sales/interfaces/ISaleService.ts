import {
  ISale,
  ICreateSaleData,
  IUpdateSaleData,
  ISaleQueryOptions,
  ISaleStatistics,
  IRecordPaymentData,
  ISaleBalance,
} from './ISale';

export interface ISaleService {
  // CRUD Operations
  createSale(data: ICreateSaleData, userId: string): Promise<ISale>;
  getSaleById(id: string): Promise<ISale | null>;
  updateSale(id: string, data: IUpdateSaleData): Promise<ISale>;
  cancelSale(id: string): Promise<void>;

  // Query Operations
  getAllSales(
    options?: ISaleQueryOptions
  ): Promise<{
    sales: ISale[];
    total: number;
    pagination: {
      page: number;
      limit: number;
      totalPages: number;
    };
  }>;

  getSalesByCustomer(
    customerId: string,
    options?: ISaleQueryOptions
  ): Promise<{
    sales: ISale[];
    total: number;
    pagination: {
      page: number;
      limit: number;
      totalPages: number;
    };
  }>;

  getSalesByDateRange(
    startDate: Date,
    endDate: Date,
    options?: ISaleQueryOptions
  ): Promise<{
    sales: ISale[];
    total: number;
    pagination: {
      page: number;
      limit: number;
      totalPages: number;
    };
  }>;

  getSalesByStatus(
    status: string,
    options?: ISaleQueryOptions
  ): Promise<{
    sales: ISale[];
    total: number;
    pagination: {
      page: number;
      limit: number;
      totalPages: number;
    };
  }>;

  getPendingPaymentSales(
    options?: ISaleQueryOptions
  ): Promise<{
    sales: ISale[];
    total: number;
    pagination: {
      page: number;
      limit: number;
      totalPages: number;
    };
  }>;

  searchSales(query: string, limit?: number): Promise<ISale[]>;

  // Payment Operations
  recordPayment(saleId: string, data: IRecordPaymentData): Promise<ISale>;
  getBalance(saleId: string): Promise<ISaleBalance>;

  // Analytics
  getStatistics(startDate?: Date, endDate?: Date): Promise<ISaleStatistics>;
  getDailyStats(date: Date): Promise<ISaleStatistics>;
}
