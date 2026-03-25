import { ISaleReturn, IReturnQueryOptions } from './ISaleReturn';

export interface IReturnRepository {
  // Create
  create(data: any): Promise<ISaleReturn>;

  // Read
  findById(id: string): Promise<ISaleReturn | null>;
  findByReturnNumber(returnNumber: string): Promise<ISaleReturn | null>;
  findAll(options?: IReturnQueryOptions): Promise<{ returns: ISaleReturn[]; total: number }>;

  // Query
  findByCustomerId(customerId: string, options?: IReturnQueryOptions): Promise<{ returns: ISaleReturn[]; total: number }>;
  findByStatus(status: string, options?: IReturnQueryOptions): Promise<{ returns: ISaleReturn[]; total: number }>;
  findBySaleId(saleId: string): Promise<ISaleReturn[]>;
  findByDateRange(startDate: Date, endDate: Date): Promise<ISaleReturn[]>;

  // Update
  update(id: string, data: any): Promise<ISaleReturn>;
  updateStatus(id: string, status: string): Promise<ISaleReturn>;

  // Delete (soft)
  softDelete(id: string): Promise<void>;

  // Statistics
  countByStatus(): Promise<{ [key: string]: number }>;
  count(): Promise<number>;
}
