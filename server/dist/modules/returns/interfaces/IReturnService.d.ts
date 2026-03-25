import { ISaleReturn, ICreateReturnData, IUpdateReturnData, IApproveReturnData, IReturnQueryOptions, IReturnStatistics } from './ISaleReturn';
export interface IReturnService {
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
//# sourceMappingURL=IReturnService.d.ts.map