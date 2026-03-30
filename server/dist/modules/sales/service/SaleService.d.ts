import { ISale, ISaleService, ICreateSaleData, IUpdateSaleData, ISaleQueryOptions, ISaleStatistics, IRecordPaymentData, ISaleBalance, ISaleRepository } from '../interfaces';
import { IShiftService } from '../../shifts/interfaces';
import { INotificationService } from '../../notifications/interfaces';
import { UserRepository } from '../../auth/repository';
export declare class SaleService implements ISaleService {
    private readonly repository;
    private readonly shiftService;
    private readonly notificationService;
    private readonly userRepository;
    constructor(repository: ISaleRepository, shiftService: IShiftService, notificationService: INotificationService, userRepository: UserRepository);
    createSale(data: ICreateSaleData, userId: string): Promise<ISale>;
    getSaleById(id: string): Promise<ISale | null>;
    updateSale(id: string, data: IUpdateSaleData): Promise<ISale>;
    cancelSale(id: string): Promise<void>;
    getAllSales(options?: ISaleQueryOptions): Promise<{
        sales: ISale[];
        total: number;
        pagination: {
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    getSalesByCustomer(customerId: string, options?: ISaleQueryOptions): Promise<{
        sales: ISale[];
        total: number;
        pagination: {
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    getSalesByDateRange(startDate: Date, endDate: Date, options?: ISaleQueryOptions): Promise<{
        sales: ISale[];
        total: number;
        pagination: {
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    getSalesByStatus(status: string, options?: ISaleQueryOptions): Promise<{
        sales: ISale[];
        total: number;
        pagination: {
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    getPendingPaymentSales(options?: ISaleQueryOptions): Promise<{
        sales: ISale[];
        total: number;
        pagination: {
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    searchSales(query: string, limit?: number): Promise<ISale[]>;
    recordPayment(saleId: string, data: IRecordPaymentData): Promise<ISale>;
    getBalance(saleId: string): Promise<ISaleBalance>;
    getStatistics(startDate?: Date, endDate?: Date): Promise<ISaleStatistics>;
    getDailyStats(date: Date): Promise<ISaleStatistics>;
}
export { SaleService as default };
//# sourceMappingURL=SaleService.d.ts.map