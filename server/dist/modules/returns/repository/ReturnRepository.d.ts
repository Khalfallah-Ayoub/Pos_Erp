import { PrismaClient } from '@prisma/client';
import { IReturnRepository, ISaleReturn, IReturnQueryOptions } from '../interfaces';
export declare class ReturnRepository implements IReturnRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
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
//# sourceMappingURL=ReturnRepository.d.ts.map