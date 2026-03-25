import { PrismaClient } from '@prisma/client';
import { ISale, ICreateSaleData, IUpdateSaleData, ISaleQueryOptions, ISaleStatistics, IRecordPaymentData, ISaleBalance, ISaleRepository } from '../interfaces';
export declare class SaleRepository implements ISaleRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    /**
     * Generate unique invoice number
     * Format: INV-YYYY-MM-DD-HHmmss-XXXX (where XXXX is random 4-digit)
     */
    private generateInvoiceNumber;
    findById(id: string): Promise<ISale | null>;
    findByInvoiceNumber(invoiceNumber: string): Promise<ISale | null>;
    create(data: ICreateSaleData): Promise<ISale>;
    update(id: string, data: IUpdateSaleData): Promise<ISale>;
    cancel(id: string): Promise<void>;
    findAll(options?: ISaleQueryOptions): Promise<{
        sales: ISale[];
        total: number;
    }>;
    findByCustomerId(customerId: string, options?: ISaleQueryOptions): Promise<{
        sales: ISale[];
        total: number;
    }>;
    findByDateRange(startDate: Date, endDate: Date, options?: ISaleQueryOptions): Promise<{
        sales: ISale[];
        total: number;
    }>;
    findByStatus(status: string, options?: ISaleQueryOptions): Promise<{
        sales: ISale[];
        total: number;
    }>;
    findPendingPayment(options?: ISaleQueryOptions): Promise<{
        sales: ISale[];
        total: number;
    }>;
    search(query: string, limit?: number): Promise<ISale[]>;
    getStatistics(startDate?: Date, endDate?: Date): Promise<ISaleStatistics>;
    recordPayment(saleId: string, data: IRecordPaymentData): Promise<ISale>;
    getBalance(saleId: string): Promise<ISaleBalance>;
    updateSaleStatus(id: string, status: string): Promise<void>;
    getSaleWithItems(id: string): Promise<ISale | null>;
}
export { SaleRepository as default };
//# sourceMappingURL=SaleRepository.d.ts.map