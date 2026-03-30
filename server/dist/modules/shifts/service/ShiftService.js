"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShiftService = void 0;
const library_1 = require("@prisma/client/runtime/library");
const ShiftExceptions_1 = require("../exceptions/ShiftExceptions");
const MAX_OPENING_CASH = 1000000; // 1 million SAR
const MAX_VARIANCE_PERCENT = 5; // 5% variance allowed
const MAX_SHIFT_DURATION_HOURS = 12;
/**
 * Shift Service - Business Logic Layer
 */
class ShiftService {
    repository;
    prisma;
    notificationService;
    userRepository;
    constructor(repository, prisma, notificationService, userRepository) {
        this.repository = repository;
        this.prisma = prisma;
        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }
    /**
     * Open a new shift
     */
    async openShift(data, userId) {
        // Validation
        if (data.openingCash <= 0) {
            throw new ShiftExceptions_1.InvalidOpeningCashError('الرصيد يجب أن يكون أكبر من صفر');
        }
        if (data.openingCash > MAX_OPENING_CASH) {
            throw new ShiftExceptions_1.InvalidOpeningCashError(`الرصيد يجب ألا يتجاوز ${MAX_OPENING_CASH}`);
        }
        // Check if user already has an open shift
        const existingShift = await this.repository.findOpenByUser(userId);
        if (existingShift) {
            throw new ShiftExceptions_1.ShiftAlreadyOpenError(userId);
        }
        // Check shift limit per day (e.g., max 3 shifts per user per day)
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const shiftsToday = await this.repository.findByDateRange(today, tomorrow);
        if (shiftsToday.total >= 3) {
            throw new ShiftExceptions_1.ShiftLimitExceededError('عدد الورديات المسموح بها اليوم (3) تم الوصول إليه');
        }
        // Create shift
        const shift = await this.repository.create({
            ...data,
            openedById: userId,
        });
        // Send notification to admins (fire-and-forget)
        if (this.notificationService && this.userRepository) {
            setImmediate(async () => {
                try {
                    const admins = await this.userRepository.findByRole('ADMIN');
                    const user = await this.prisma.user.findUnique({ where: { id: userId } });
                    for (const admin of admins) {
                        await this.notificationService.createAndSend({
                            userId: admin.id,
                            type: 'SHIFT_OPENED',
                            title: '🔓 وردية جديدة',
                            body: `فتح ${user?.fullName || 'موظف'} وردية جديدة - الرصيد الابتدائي: ${data.openingCash}`,
                            data: {
                                shiftId: shift.id,
                                userId,
                                openingCash: data.openingCash,
                            },
                        });
                    }
                }
                catch (error) {
                    console.error('Failed to send shift opening notification:', error);
                }
            });
        }
        return shift;
    }
    /**
     * Get shift by ID
     */
    async getShiftById(id) {
        return this.repository.findById(id);
    }
    /**
     * Get current active shift for user
     */
    async getCurrentShift(userId) {
        return this.repository.findOpenByUser(userId);
    }
    /**
     * Get all shifts with filtering and pagination
     */
    async getAllShifts(options) {
        return this.repository.findAll(options);
    }
    /**
     * Close a shift
     */
    async closeShift(id, data, userId) {
        const shift = await this.repository.findById(id);
        if (!shift) {
            throw new ShiftExceptions_1.ShiftNotFoundError(id);
        }
        if (shift.status !== 'OPEN') {
            throw new ShiftExceptions_1.ShiftAlreadyClosedError();
        }
        // Validate actual cash
        if (data.actualCash < 0) {
            throw new ShiftExceptions_1.InvalidActualCashError('الرصيد الفعلي لا يمكن أن يكون سالباً');
        }
        // Calculate cash difference
        const expectedCash = Number(shift.expectedCash);
        const actualCash = data.actualCash;
        const difference = actualCash - expectedCash;
        const variancePercent = expectedCash > 0 ? Math.abs(difference) / expectedCash * 100 : 0;
        // Update shift
        const updatedShift = await this.repository.update(id, {
            status: 'CLOSED',
            actualCash: new library_1.Decimal(actualCash),
            cashDifference: new library_1.Decimal(difference),
            closedAt: new Date(),
            closedById: userId,
            notes: data.notes,
        });
        // Warn if variance is outside acceptable range (but don't block)
        if (variancePercent > MAX_VARIANCE_PERCENT) {
            console.warn(new ShiftExceptions_1.CashDiscrepancyWarning(difference, Number(variancePercent.toFixed(2))).message);
        }
        // Send notification to admins (fire-and-forget)
        if (this.notificationService && this.userRepository) {
            setImmediate(async () => {
                try {
                    const admins = await this.userRepository.findByRole('ADMIN');
                    const user = await this.prisma.user.findUnique({ where: { id: shift.openedById || '' } });
                    for (const admin of admins) {
                        await this.notificationService.createAndSend({
                            userId: admin.id,
                            type: 'SHIFT_CLOSED',
                            title: '🔒 وردية مغلقة',
                            body: `أغلق ${user?.fullName || 'موظف'} وردية - إجمالي المبيعات: ${shift.totalSales}, الفرق: ${difference > 0 ? '+' : ''}${difference}`,
                            data: {
                                shiftId: id,
                                closedById: userId,
                                totalSales: shift.totalSales,
                                totalExpenses: shift.totalExpenses,
                                cashDifference: difference,
                            },
                        });
                    }
                }
                catch (error) {
                    console.error('Failed to send shift closing notification:', error);
                }
            });
        }
        return updatedShift;
    }
    /**
     * Reconcile a closed shift (Admin approval)
     */
    async reconcileShift(id, data, userId) {
        const shift = await this.repository.findById(id);
        if (!shift) {
            throw new ShiftExceptions_1.ShiftNotFoundError(id);
        }
        if (shift.status !== 'CLOSED') {
            throw new ShiftExceptions_1.ShiftNotClosedError();
        }
        // Verify user has permission (should be Manager+, checked by controller)
        // This is a basic check - full authorization should happen at controller level
        // Mark as reconciled
        const updatedShift = await this.repository.update(id, {
            status: 'RECONCILED',
            notes: data.approvalNotes || shift.notes,
        });
        return updatedShift;
    }
    /**
     * Reopen a closed shift (for corrections)
     */
    async reopenShift(id, data, userId) {
        const shift = await this.repository.findById(id);
        if (!shift) {
            throw new ShiftExceptions_1.ShiftNotFoundError(id);
        }
        if (shift.status === 'OPEN') {
            throw new ShiftExceptions_1.ShiftAlreadyOpenError(userId);
        }
        if (shift.status !== 'CLOSED' && shift.status !== 'RECONCILED') {
            throw new Error('لا يمكن استرجاع هذه الوردية من هذه الحالة');
        }
        // Reopen shift (change status back to OPEN)
        const updatedShift = await this.repository.update(id, {
            status: 'OPEN',
            closedAt: null,
            closedById: null,
            actualCash: null,
            cashDifference: null,
            notes: `[مستعادة] ${data.reason}\n${shift.notes || ''}`,
        });
        return updatedShift;
    }
    /**
     * Get comprehensive shift summary
     */
    async getShiftSummary(id) {
        const shift = await this.repository.findById(id);
        if (!shift) {
            throw new ShiftExceptions_1.ShiftNotFoundError(id);
        }
        // Get related sales and expenses
        const sales = await this.prisma.sale.findMany({
            where: { shiftId: id },
            include: { items: true },
        });
        const expenses = await this.prisma.expense.findMany({
            where: { shiftId: id },
        });
        // Calculate totals
        let totalCashSales = 0;
        let totalDeferredSales = 0;
        let totalRefunds = 0;
        let unitsSold = 0;
        let totalDiscount = 0;
        sales.forEach(sale => {
            if (sale.paymentMethod === 'CASH') {
                totalCashSales += Number(sale.total);
            }
            else if (sale.paymentMethod === 'DEFERRED' || sale.paymentMethod === 'MIXED') {
                totalDeferredSales += Number(sale.total);
            }
            if (sale.status === 'REFUNDED') {
                totalRefunds += Number(sale.total);
            }
            unitsSold += sale.items.reduce((sum, item) => sum + item.quantity, 0);
            totalDiscount += Number(sale.discountAmount);
        });
        const totalSalesAmount = totalCashSales + totalDeferredSales;
        const discountPercent = totalSalesAmount > 0 ? (totalDiscount / totalSalesAmount * 100) : 0;
        // Group expenses by category
        const expensesByCategory = {};
        let totalExpenseAmount = 0;
        expenses.forEach(expense => {
            const category = String(expense.category);
            if (!expensesByCategory[category]) {
                expensesByCategory[category] = 0;
            }
            expensesByCategory[category] += Number(expense.amount);
            totalExpenseAmount += Number(expense.amount);
        });
        // Calculate time open
        const timeOpenMs = shift.closedAt
            ? new Date(shift.closedAt).getTime() - new Date(shift.openedAt).getTime()
            : new Date().getTime() - new Date(shift.openedAt).getTime();
        const hoursOpen = timeOpenMs / (1000 * 60 * 60);
        const salesPerHour = hoursOpen > 0 ? totalSalesAmount / hoursOpen : 0;
        const avgTransactionValue = sales.length > 0 ? totalSalesAmount / sales.length : 0;
        // Calculate difference
        const actualCash = shift.actualCash ? Number(shift.actualCash) : 0;
        const expectedCash = Number(shift.expectedCash);
        const difference = actualCash - expectedCash;
        const discrepancyPercent = expectedCash > 0 ? Math.abs(difference) / expectedCash * 100 : 0;
        return {
            shift,
            summary: {
                cashFlow: {
                    opening: Number(shift.openingCash),
                    sales: totalSalesAmount,
                    debtPayments: totalDeferredSales,
                    expenses: -totalExpenseAmount,
                    adjustments: 0,
                    expected: expectedCash,
                    actual: actualCash,
                    difference,
                    discrepancyPercent: Number(discrepancyPercent.toFixed(2)),
                },
                sales: {
                    count: sales.length,
                    totalAmount: totalSalesAmount,
                    cashSales: totalCashSales,
                    deferredSales: totalDeferredSales,
                    refunds: totalRefunds,
                },
                expenses: {
                    count: expenses.length,
                    totalAmount: totalExpenseAmount,
                    byCategory: expensesByCategory,
                },
                products: {
                    unitsSold,
                    topProducts: [], // Can be implemented if needed
                },
                performance: {
                    salesPerHour: Number(salesPerHour.toFixed(2)),
                    avgTransactionValue: Number(avgTransactionValue.toFixed(2)),
                    discountPercentage: Number(discountPercent.toFixed(2)),
                },
            },
        };
    }
    /**
     * Update shift totals from linked records
     * Called when sales/expenses are added/removed
     */
    async updateShiftTotals(shiftId) {
        const shift = await this.repository.findById(shiftId);
        if (!shift) {
            throw new ShiftExceptions_1.ShiftNotFoundError(shiftId);
        }
        // Get all sales for this shift
        const sales = await this.prisma.sale.findMany({
            where: { shiftId, status: 'COMPLETED' },
        });
        // Get all expenses for this shift
        const expenses = await this.prisma.expense.findMany({
            where: { shiftId, status: 'PAID' },
        });
        // Calculate totals
        let totalSales = new library_1.Decimal(0);
        let totalIn = new library_1.Decimal(shift.openingCash); // Start with opening cash
        let totalOut = new library_1.Decimal(0);
        sales.forEach(sale => {
            totalSales = totalSales.plus(new library_1.Decimal(String(sale.total)));
            if (sale.paymentMethod === 'CASH' || sale.paymentMethod === 'MIXED') {
                totalIn = totalIn.plus(new library_1.Decimal(String(sale.paidAmount)));
            }
        });
        expenses.forEach(expense => {
            totalOut = totalOut.plus(new library_1.Decimal(String(expense.amount)));
        });
        const expectedCash = totalIn.minus(totalOut);
        // Update shift
        await this.repository.update(shiftId, {
            totalSales,
            totalExpenses: expenses.reduce((sum, e) => sum.plus(new library_1.Decimal(String(e.amount))), new library_1.Decimal(0)),
            totalIn,
            totalOut,
            expectedCash,
        });
    }
}
exports.ShiftService = ShiftService;
//# sourceMappingURL=ShiftService.js.map