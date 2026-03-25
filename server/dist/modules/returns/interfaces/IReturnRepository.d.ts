import { ISaleReturn, IReturnQueryOptions } from './ISaleReturn';
export interface IReturnRepository {
    create(data: any): Promise<ISaleReturn>;
    findById(id: string): Promise<ISaleReturn | null>;
    findByReturnNumber(returnNumber: string): Promise<ISaleReturn | null>;
    findAll(options?: IReturnQueryOptions): Promise<{
        returns: ISaleReturn[];
        total: number;
    }>;
    findByCustomerId(customerId: string, options?: IReturnQueryOptions): Promise<{
        returns: ISaleReturn[];
        total: number;
    }>;
    findByStatus(status: string, options?: IReturnQueryOptions): Promise<{
        returns: ISaleReturn[];
        total: number;
    }>;
    findBySaleId(saleId: string): Promise<ISaleReturn[]>;
    findByDateRange(startDate: Date, endDate: Date): Promise<ISaleReturn[]>;
    update(id: string, data: any): Promise<ISaleReturn>;
    updateStatus(id: string, status: string): Promise<ISaleReturn>;
    softDelete(id: string): Promise<void>;
    countByStatus(): Promise<{
        [key: string]: number;
    }>;
    count(): Promise<number>;
}
//# sourceMappingURL=IReturnRepository.d.ts.map