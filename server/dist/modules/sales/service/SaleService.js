"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = exports.SaleService = void 0;
/**
 * Custom error classes for Sale module
 */
class SaleNotFoundError extends Error {
    constructor(id) {
        super(`البيع برقم ${id} غير موجود`);
        this.name = 'SaleNotFoundError';
    }
}
class InvalidSaleDataError extends Error {
    constructor(message) {
        super(message);
        this.name = 'InvalidSaleDataError';
    }
}
class ProductNotFoundError extends Error {
    constructor(productId) {
        super(`المنتج برقم ${productId} غير موجود`);
        this.name = 'ProductNotFoundError';
    }
}
class InsufficientStockError extends Error {
    constructor(productName, available, requested) {
        super(`المنتج ${productName} لا يتوفر بالكمية المLbة (متوفر: ${available}, مطلوب: ${requested})`);
        this.name = 'InsufficientStockError';
    }
}
class InvalidPaymentError extends Error {
    constructor(message) {
        super(message);
        this.name = 'InvalidPaymentError';
    }
}
class NoActiveShiftError extends Error {
    constructor(userId) {
        super(`لا توجد وردية مفتوحة للمستخدم ${userId}. يرجى فتح وردية قبل إنشاء مبيعة`);
        this.name = 'NoActiveShiftError';
    }
}
class SaleService {
    repository;
    shiftService;
    notificationService;
    userRepository;
    constructor(repository, shiftService, notificationService, userRepository) {
        this.repository = repository;
        this.shiftService = shiftService;
        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }
    async createSale(data, userId) {
        // STEP 1: Validate that user has an active (OPEN) shift
        const activeShift = await this.shiftService.getCurrentShift(userId);
        if (!activeShift) {
            throw new NoActiveShiftError(userId);
        }
        // STEP 2: Force shiftId to the user's active shift (cannot be overridden)
        data.shiftId = activeShift.id;
        // STEP 3: Validate items exist and have sufficient stock
        if (!data.items || data.items.length === 0) {
            throw new InvalidSaleDataError('يجب أن يكون هناك عنصر واحد على الأقل في البيعة');
        }
        // STEP 4: Validate payment amount is not greater than total
        let subtotal = 0;
        for (const item of data.items) {
            subtotal += item.quantity * item.unitPrice;
        }
        const discountAmount = data.discountAmount || 0;
        const taxAmount = data.taxAmount || 0;
        const total = subtotal - discountAmount + taxAmount;
        if (data.paidAmount > total) {
            throw new InvalidPaymentError('المبلغ المدفوع لا يمكن أن يكون أكبر من الإجمالي');
        }
        // STEP 5: For DEFERRED payment, paid amount must be 0 or at least 0
        if (data.paymentMethod === 'DEFERRED' && data.paidAmount < 0) {
            throw new InvalidPaymentError('المبلغ المدفوع للمبيعات المؤجلة يجب أن يكون 0 أو أكثر');
        }
        const sale = await this.repository.create(data);
        // STEP 6: Send notification to admin users (fire-and-forget pattern)
        // This runs asynchronously without blocking the sale creation
        setImmediate(async () => {
            try {
                const admins = await this.userRepository.findByRole('ADMIN');
                for (const admin of admins) {
                    await this.notificationService.createAndSend({
                        userId: admin.id,
                        type: 'SALE_COMPLETED',
                        title: 'بيعة جديدة',
                        body: `تم إتمام بيعة جديدة برقم ${sale.invoiceNumber} بقيمة ${sale.total} ر.س`,
                        data: {
                            saleId: sale.id,
                            amount: sale.total,
                            customerId: sale.customerId,
                            invoiceNumber: sale.invoiceNumber,
                            timestamp: new Date().toISOString(),
                        },
                    });
                }
            }
            catch (error) {
                // Log but don't throw - sale already created successfully
                console.error('Failed to send sale notification:', error);
            }
        });
        return sale;
    }
    async getSaleById(id) {
        return this.repository.findById(id);
    }
    async updateSale(id, data) {
        const sale = await this.repository.findById(id);
        if (!sale) {
            throw new SaleNotFoundError(id);
        }
        return this.repository.update(id, data);
    }
    async cancelSale(id) {
        const sale = await this.repository.findById(id);
        if (!sale) {
            throw new SaleNotFoundError(id);
        }
        if (sale.status === 'CANCELLED') {
            throw new InvalidSaleDataError('البيعة مُلغاة بالفعل');
        }
        await this.repository.cancel(id);
    }
    async getAllSales(options) {
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const { sales, total } = await this.repository.findAll(options);
        return {
            sales,
            total,
            pagination: {
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getSalesByCustomer(customerId, options) {
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const { sales, total } = await this.repository.findByCustomerId(customerId, options);
        return {
            sales,
            total,
            pagination: {
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getSalesByDateRange(startDate, endDate, options) {
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const { sales, total } = await this.repository.findByDateRange(startDate, endDate, options);
        return {
            sales,
            total,
            pagination: {
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getSalesByStatus(status, options) {
        const validStatuses = ['PENDING', 'COMPLETED', 'CANCELLED', 'REFUNDED'];
        if (!validStatuses.includes(status)) {
            throw new InvalidSaleDataError(`حالة البيعة ${status} غير صحيحة`);
        }
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const { sales, total } = await this.repository.findByStatus(status, options);
        return {
            sales,
            total,
            pagination: {
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getPendingPaymentSales(options) {
        const page = options?.page || 1;
        const limit = options?.limit || 10;
        const { sales, total } = await this.repository.findPendingPayment(options);
        return {
            sales,
            total,
            pagination: {
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async searchSales(query, limit) {
        if (!query || query.trim().length === 0) {
            throw new InvalidSaleDataError('كلمة البحث مطلوبة');
        }
        return this.repository.search(query, limit);
    }
    async recordPayment(saleId, data) {
        const sale = await this.repository.findById(saleId);
        if (!sale) {
            throw new SaleNotFoundError(saleId);
        }
        if (sale.status === 'CANCELLED') {
            throw new InvalidSaleDataError('لا يمكن تسجيل دفعة لبيعة ملغاة');
        }
        if (data.amount <= 0) {
            throw new InvalidPaymentError('المبلغ يجب أن يكون أكبر من صفر');
        }
        if (Number(sale.remainingAmount) <= 0) {
            throw new InvalidPaymentError('لا توجد مبالغ متبقية لتسديدها');
        }
        if (data.amount > Number(sale.remainingAmount)) {
            throw new InvalidPaymentError(`المبلغ يتجاوز المتبقي (متبقي: ${Number(sale.remainingAmount)})`);
        }
        return this.repository.recordPayment(saleId, data);
    }
    async getBalance(saleId) {
        const sale = await this.repository.findById(saleId);
        if (!sale) {
            throw new SaleNotFoundError(saleId);
        }
        return this.repository.getBalance(saleId);
    }
    async getStatistics(startDate, endDate) {
        return this.repository.getStatistics(startDate, endDate);
    }
    async getDailyStats(date) {
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);
        return this.repository.getStatistics(startOfDay, endOfDay);
    }
}
exports.SaleService = SaleService;
exports.default = SaleService;
//# sourceMappingURL=SaleService.js.map