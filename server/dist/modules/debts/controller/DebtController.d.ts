import { Request, Response, NextFunction } from 'express';
import { IDebtService } from '../interfaces';
export declare class DebtController {
    private readonly debtService;
    constructor(debtService: IDebtService);
    /**
     * CREATE - إنشاء دين جديد
     */
    create: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET ALL - الحصول على جميع الديون مع التصفيح والترتيب
     */
    getAll: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET BY ID - الحصول على دين محدد مع الدفعات
     */
    getById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * UPDATE - تحديث معلومات الدين (تاريخ الاستحقاق والملاحظات فقط)
     */
    update: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * DELETE - حذف دين (soft delete)
     */
    delete: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * RESTORE - استعادة دين محذوف
     */
    restore: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET BY CUSTOMER - الحصول على ديون عميل محدد
     */
    getByCustomer: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET BY STATUS - الحصول على ديون حسب الحالة
     */
    getByStatus: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET OVERDUE - الحصول على الديون المتأخرة
     */
    getOverdue: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * SEARCH - البحث عن ديون
     */
    search: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * RECORD PAYMENT - تسجيل دفعة
     */
    recordPayment: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET STATISTICS - الحصول على إحصائيات الديون
     */
    getStatistics: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET AGING REPORT - تقرير الآجال/التقادم
     */
    getAgingReport: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Error handler
     */
    private handleError;
}
//# sourceMappingURL=DebtController.d.ts.map