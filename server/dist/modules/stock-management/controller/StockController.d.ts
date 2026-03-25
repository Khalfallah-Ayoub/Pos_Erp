import { Request, Response, NextFunction } from 'express';
import { StockService } from '../service';
/**
 * Stock Controller - معالجة الطلبات
 */
export declare class StockController {
    private readonly stockService;
    constructor(stockService: StockService);
    /**
     * POST /api/stock/:productId/add - إضافة مخزون
     */
    add: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/stock/:productId/remove - إنقاص مخزون
     */
    remove: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/stock/:productId/adjust - تصحيح المخزون
     */
    adjust: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/stock/transfer - نقل المخزون
     */
    transfer: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/stock/:productId/balance - رصيد منتج
     */
    getBalance: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/stock/balances - جميع الأرصدة
     */
    getBalances: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/stock/valuation - قيمة المخزون
     */
    getValuation: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/stock/summary - ملخص المخزون
     */
    getSummary: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/stock/low-stock - المنتجات ذات المخزون المنخفض
     */
    getLowStock: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/stock/overstock - الإفراط في المخزون
     */
    getOverstock: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/stock/:productId/movements - حركات المنتج
     */
    getMovements: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/stock/:productId/balance-history - سجل التوازن
     */
    getBalanceHistory: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/stock/alerts/critical - التنبيهات الحرجة
     */
    getCriticalAlerts: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/stock/alerts/warning - تنبيهات التحذير
     */
    getWarningAlerts: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * معالجة الأخطاء
     */
    private handleError;
}
//# sourceMappingURL=StockController.d.ts.map