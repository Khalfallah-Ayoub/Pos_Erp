import { Request, Response, NextFunction } from 'express';
import { ISaleService } from '../interfaces';
import { IShiftService } from '../../shifts/interfaces';
export declare class SaleController {
    private readonly saleService;
    private readonly shiftService;
    constructor(saleService: ISaleService, shiftService: IShiftService);
    /**
     * CREATE - إنشاء مبيعة جديدة
     */
    create: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET ALL - الحصول على جميع المبيعات
     */
    getAll: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET BY ID - الحصول على مبيعة بالمعرف
     */
    getById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET BY INVOICE - الحصول على مبيعة برقم الفاتورة
     */
    getByInvoice: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * UPDATE - تحديث مبيعة (الملاحظات فقط)
     */
    update: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * CANCEL - إلغاء مبيعة
     */
    cancel: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * SEARCH - البحث عن مبيعات
     */
    search: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET BY CUSTOMER - المبيعات حسب العميل
     */
    getByCustomer: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET BY DATE RANGE - المبيعات حسب التاريخ
     */
    getByDateRange: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET BY STATUS - المبيعات حسب الحالة
     */
    getByStatus: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET PENDING PAYMENT - المبيعات التي تحتاج دفع
     */
    getPendingPayment: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * RECORD PAYMENT - تسجيل دفعة
     */
    recordPayment: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET BALANCE - الحصول على رصيد المبيعة
     */
    getBalance: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET STATISTICS - إحصائيات المبيعات
     */
    getStatistics: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET DAILY STATS - إحصائيات اليوم
     */
    getDailyStats: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Error handler
     */
    private handleError;
}
export { SaleController as default };
//# sourceMappingURL=SaleController.d.ts.map