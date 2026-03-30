import {
  IStockBalance,
  IStockMovement,
  IStockAlert,
  IInventoryValuation,
  IInventorySummary,
  IStockService,
  IStockQueryOptions,
  IMovementQueryOptions,
  IBalanceHistoryPoint,
} from '../interfaces';
import { StockRepository, MovementRepository, AlertRepository } from '../repository';
import { INotificationService } from '../../notifications/interfaces';
import { UserRepository } from '../../auth/repository';

/**
 * Custom Exceptions
 */
export class ProductNotFoundError extends Error {
  constructor(id: string) {
    super(`المنتج برقم ${id} غير موجود`);
  }
}

export class InsufficientStockError extends Error {
  constructor(productName: string, needed: number, available: number) {
    super(`المخزون غير كافي للمنتج "${productName}": لديك ${available} وتحتاج ${needed}`);
  }
}

export class InvalidQuantityError extends Error {
  constructor(message: string) {
    super(message);
  }
}

/**
 * Stock Service - منطق الأعمال
 */
export class StockService implements IStockService {
  constructor(
    private readonly stockRepository: StockRepository,
    private readonly movementRepository: MovementRepository,
    private readonly alertRepository: AlertRepository,
    private readonly notificationService?: INotificationService,
    private readonly userRepository?: UserRepository
  ) {}

  /**
   * إضافة مخزون
   */
  async addStock(
    productId: string,
    quantity: number,
    reason: string,
    reference?: string,
    notes?: string,
    userId?: string
  ): Promise<IStockMovement> {
    if (quantity <= 0) {
      throw new InvalidQuantityError('الكمية يجب أن تكون موجبة');
    }

    // سجل الحركة
    const movement = await this.movementRepository.recordMovement({
      productId,
      type: 'ADD',
      quantity,
      reason,
      reference,
      notes,
      createdById: userId,
    });

    // تحديث رصيد المنتج (يتم في المستودع)
    await this.stockRepository.updateBalance(productId, movement.newStock);

    // Send notification to admins (fire-and-forget)
    if (this.notificationService && this.userRepository) {
      setImmediate(async () => {
        try {
          const admins = await this.userRepository!.findByRole('ADMIN');

          for (const admin of admins) {
            await this.notificationService!.createAndSend({
              userId: admin.id,
              type: 'STOCK_ADDED',
              title: '📊 مخزون جديد',
              body: `تمت إضافة ${quantity} وحدة جديدة - الرصيد الحالي: ${movement.newStock}`,
              data: {
                productId,
                quantity,
                newStock: movement.newStock,
                reason,
                reference,
              },
            });
          }
        } catch (error) {
          console.error('Failed to send stock notification:', error);
        }
      });
    }

    return movement;
  }

  /**
   * إنقاص المخزون
   */
  async removeStock(
    productId: string,
    quantity: number,
    reason: string,
    reference?: string,
    notes?: string,
    userId?: string
  ): Promise<IStockMovement> {
    if (quantity <= 0) {
      throw new InvalidQuantityError('الكمية يجب أن تكون موجبة');
    }

    // تحقق من الرصيد الكافي
    const balance = await this.stockRepository.getBalance(productId);
    if (balance.currentStock < quantity) {
      throw new InsufficientStockError(balance.product.name, quantity, balance.currentStock);
    }

    // سجل الحركة (سالبة)
    const movement = await this.movementRepository.recordMovement({
      productId,
      type: 'REMOVE',
      quantity: -quantity, // سالب
      reason,
      reference,
      notes,
      createdById: userId,
    });

    return movement;
  }

  /**
   * تصحيح المخزون لكمية محددة
   */
  async adjustStock(
    productId: string,
    newQuantity: number,
    reason: string,
    notes?: string,
    userId?: string
  ): Promise<IStockMovement> {
    if (newQuantity < 0) {
      throw new InvalidQuantityError('الكمية الجديدة يجب أن تكون 0 أو أكثر');
    }

    const balance = await this.stockRepository.getBalance(productId);
    const difference = newQuantity - balance.currentStock;

    // سجل الحركة
    const movement = await this.movementRepository.recordMovement({
      productId,
      type: 'ADJUSTMENT',
      quantity: difference,
      reason,
      notes,
      createdById: userId,
    });

    return movement;
  }

  /**
   * نقل المخزون بين المنتجات
   */
  async transferStock(
    fromProductId: string,
    toProductId: string,
    quantity: number,
    reason: string,
    userId?: string
  ): Promise<void> {
    if (quantity <= 0) {
      throw new InvalidQuantityError('الكمية يجب أن تكون موجبة');
    }

    // تحقق من المنتج المصدر
    const fromBalance = await this.stockRepository.getBalance(fromProductId);
    if (fromBalance.currentStock < quantity) {
      throw new InsufficientStockError(fromBalance.product.name, quantity, fromBalance.currentStock);
    }

    // تحقق من المنتج المقصد
    const toBalance = await this.stockRepository.getBalance(toProductId);

    // سجل الحركات
    const refNumber = `TRANSFER-${Date.now()}`;

    // إنقاص من المصدر
    await this.movementRepository.recordMovement({
      productId: fromProductId,
      type: 'TRANSFER',
      quantity: -quantity,
      reason,
      reference: refNumber,
      createdById: userId,
    });

    // إضافة للمقصد
    await this.movementRepository.recordMovement({
      productId: toProductId,
      type: 'TRANSFER',
      quantity,
      reason,
      reference: refNumber,
      createdById: userId,
    });
  }

  /**
   * احصل على رصيد منتج
   */
  async getBalance(productId: string): Promise<IStockBalance> {
    return this.stockRepository.getBalance(productId);
  }

  /**
   * احصل على أرصدة متعددة
   */
  async getBalances(options?: IStockQueryOptions): Promise<{
    balances: IStockBalance[];
    total: number;
    pagination: any;
  }> {
    return this.stockRepository.getBalances(options);
  }

  /**
   * قيمة المخزون الإجمالية
   */
  async getValuation(): Promise<IInventoryValuation> {
    return this.stockRepository.getValuation();
  }

  /**
   * ملخص المخزون
   */
  async getSummary(): Promise<IInventorySummary> {
    return this.stockRepository.getSummary();
  }

  /**
   * المنتجات ذات المخزون المنخفض
   */
  async getLowStockProducts(limit?: number): Promise<IStockBalance[]> {
    return this.stockRepository.getLowStockProducts(limit);
  }

  /**
   * المنتجات ذات الإفراط في المخزون
   */
  async getOverstockProducts(limit?: number): Promise<IStockBalance[]> {
    return this.stockRepository.getOverstockProducts(limit);
  }

  /**
   * المنتجات حسب الفئة
   */
  async getByCategory(categoryId: string): Promise<IStockBalance[]> {
    return this.stockRepository.getByCategory(categoryId);
  }

  /**
   * احصل على الحركات
   */
  async getMovements(options?: IMovementQueryOptions): Promise<{
    movements: IStockMovement[];
    total: number;
    pagination: any;
  }> {
    return this.movementRepository.getMovements(options);
  }

  /**
   * احصل على حركات منتج
   */
  async getMovementsByProduct(productId: string, limit?: number): Promise<IStockMovement[]> {
    return this.movementRepository.getMovementsByProduct(productId, limit);
  }

  /**
   * احصل على حركات حسب النوع
   */
  async getMovementsByType(type: string, limit?: number): Promise<IStockMovement[]> {
    return this.movementRepository.getMovementsByType(type, limit);
  }

  /**
   * سجل التوازن عبر الزمن
   */
  async getBalanceHistory(productId: string): Promise<IBalanceHistoryPoint[]> {
    return this.movementRepository.getBalanceHistory(productId);
  }

  /**
   * سجل التدقيق الكامل
   */
  async getAuditTrail(startDate?: Date, endDate?: Date): Promise<IStockMovement[]> {
    return this.movementRepository.getAuditTrail(startDate, endDate);
  }

  /**
   * توليد التنبيهات
   */
  async generateAlerts(): Promise<IStockAlert[]> {
    return this.alertRepository.generateAlerts();
  }

  /**
   * التنبيهات الحرجة
   */
  async getCriticalAlerts(): Promise<IStockAlert[]> {
    return this.alertRepository.getCriticalAlerts();
  }

  /**
   * تنبيهات التحذير
   */
  async getWarningAlerts(): Promise<IStockAlert[]> {
    return this.alertRepository.getWarningAlerts();
  }

  /**
   * تنبيهات الإفراط في المخزون
   */
  async getOverstockAlerts(): Promise<IStockAlert[]> {
    return this.alertRepository.getOverstockAlerts();
  }
}
