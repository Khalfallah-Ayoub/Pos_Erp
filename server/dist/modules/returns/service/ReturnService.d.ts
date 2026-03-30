import { PrismaClient } from '@prisma/client';
import { IReturnService, ICreateReturnData, IUpdateReturnData, IApproveReturnData, IReturnQueryOptions, IReturnStatistics, ISaleReturn, IReturnRepository } from '../interfaces';
import { INotificationService } from '../../notifications/interfaces';
import { UserRepository } from '../../auth/repository';
export declare class ReturnNotFoundError extends Error {
    constructor(id: string);
}
export declare class InvalidReturnStatusError extends Error {
    constructor(status: string);
}
export declare class SaleNotFoundError extends Error {
    constructor(id: string);
}
export declare class InvalidReturnQuantityError extends Error {
    constructor(message: string);
}
export declare class ReturnAlreadyProcessedError extends Error {
    constructor(id: string);
}
export declare class InvalidRefundMethodError extends Error {
    constructor(method: string);
}
export declare class ReturnService implements IReturnService {
    private readonly repository;
    private readonly prisma;
    private readonly notificationService?;
    private readonly userRepository?;
    constructor(repository: IReturnRepository, prisma: PrismaClient, notificationService?: INotificationService | undefined, userRepository?: UserRepository | undefined);
    private generateReturnNumber;
    createReturn(data: ICreateReturnData): Promise<ISaleReturn>;
    getReturnById(id: string): Promise<ISaleReturn | null>;
    getAllReturns(options?: IReturnQueryOptions): Promise<{
        returns: ISaleReturn[];
        total: number;
    }>;
    updateReturn(id: string, data: IUpdateReturnData): Promise<ISaleReturn>;
    deleteReturn(id: string): Promise<void>;
    getReturnsByCustomer(customerId: string, options?: IReturnQueryOptions): Promise<{
        returns: ISaleReturn[];
        total: number;
    }>;
    getReturnsByStatus(status: string, options?: IReturnQueryOptions): Promise<{
        returns: ISaleReturn[];
        total: number;
    }>;
    getReturnsBySale(saleId: string): Promise<ISaleReturn[]>;
    approveReturn(id: string, data: IApproveReturnData): Promise<ISaleReturn>;
    rejectReturn(id: string, reason: string): Promise<ISaleReturn>;
    processRefund(id: string, refundMethod: string): Promise<ISaleReturn>;
    getReturnStatistics(): Promise<IReturnStatistics>;
    getReturnsByDateRange(startDate: Date, endDate: Date): Promise<ISaleReturn[]>;
}
//# sourceMappingURL=ReturnService.d.ts.map