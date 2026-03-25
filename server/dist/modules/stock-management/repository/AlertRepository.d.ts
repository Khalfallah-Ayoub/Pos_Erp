import { PrismaClient } from '@prisma/client';
import { IStockAlert, IAlertRepository } from '../interfaces';
/**
 * Alert Repository - التنبيهات والتحذيرات
 * معالجة تنبيهات المخزون المنخفض وغيرها
 */
export declare class AlertRepository implements IAlertRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    /**
     * توليد جميع التنبيهات للمنتجات
     */
    generateAlerts(): Promise<IStockAlert[]>;
    /**
     * احصل على التنبيهات الحرجة فقط
     */
    getCriticalAlerts(): Promise<IStockAlert[]>;
    /**
     * احصل على تنبيهات التحذير
     */
    getWarningAlerts(): Promise<IStockAlert[]>;
    /**
     * احصل على تنبيهات الإفراط في المخزون
     */
    getOverstockAlerts(): Promise<IStockAlert[]>;
    /**
     * احصل على التنبيهات لمنتج محدد
     */
    getAlerts(productId?: string): Promise<IStockAlert[]>;
    private generateAlertForProduct;
    private estimateDaysToStockout;
}
//# sourceMappingURL=AlertRepository.d.ts.map