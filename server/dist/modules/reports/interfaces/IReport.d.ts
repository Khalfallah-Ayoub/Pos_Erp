import { Decimal } from '@prisma/client/runtime/library';
import { IDailyFinancialReport, IPAndLReport, ICashFlowReport, IExpenseBreakdownReport, IRevenueBreakdownReport, IDebtActivityReport, ISupplierPaymentReport, IBalanceSheetReport } from '../types/financial.types';
import { ISalesPerformanceReport, IProductPerformanceReport, ICategoryPerformanceReport, IEmployeePerformanceReport, ICustomerPerformanceReport, IShiftPerformanceReport, IReturnRateReport, IInventoryMovementReport, IDiscountPromotionReport, IDebtCollectionReport } from '../types/performance.types';
import { IExecutiveDashboard, ISalesDashboard, IFinancialDashboard, IInventoryDashboard, IEmployeeDashboard, ICustomerDashboard, ITrendDashboard, IHealthDashboard } from '../types/dashboard.types';
import { IDailyComparisonReport, IWeeklyComparisonReport, IMonthlyComparisonReport, IYearOverYearReport, ICustomPeriodComparison } from '../types/comparison.types';
/**
 * Report Service Interface
 * Defines all methods for generating reports
 */
export interface IReportService {
    getDailyFinancial(date: Date): Promise<IDailyFinancialReport>;
    getMonthlyFinancial(year: number, month: number): Promise<IDailyFinancialReport>;
    getPeriodFinancial(startDate: Date, endDate: Date): Promise<IDailyFinancialReport>;
    getYearToDateFinancial(): Promise<IDailyFinancialReport>;
    getProfitLoss(startDate: Date, endDate: Date): Promise<IPAndLReport>;
    getCashFlow(startDate: Date, endDate: Date): Promise<ICashFlowReport>;
    getExpenseBreakdown(startDate: Date, endDate: Date): Promise<IExpenseBreakdownReport>;
    getRevenueBreakdown(startDate: Date, endDate: Date): Promise<IRevenueBreakdownReport>;
    getDebtActivity(startDate: Date, endDate: Date): Promise<IDebtActivityReport>;
    getSupplierPayments(startDate: Date, endDate: Date): Promise<ISupplierPaymentReport>;
    getBalanceSheet(asOfDate: Date): Promise<IBalanceSheetReport>;
    getSalesPerformance(startDate: Date, endDate: Date): Promise<ISalesPerformanceReport>;
    getProductPerformance(startDate: Date, endDate: Date): Promise<IProductPerformanceReport>;
    getCategoryPerformance(startDate: Date, endDate: Date): Promise<ICategoryPerformanceReport>;
    getEmployeePerformance(startDate?: Date, endDate?: Date): Promise<IEmployeePerformanceReport>;
    getCustomerPerformance(startDate?: Date, endDate?: Date): Promise<ICustomerPerformanceReport>;
    getShiftPerformance(startDate: Date, endDate: Date): Promise<IShiftPerformanceReport>;
    getReturnRate(startDate: Date, endDate: Date): Promise<IReturnRateReport>;
    getInventoryMovement(startDate: Date, endDate: Date): Promise<IInventoryMovementReport>;
    getDiscountPromotion(startDate: Date, endDate: Date): Promise<IDiscountPromotionReport>;
    getDebtCollection(startDate?: Date, endDate?: Date): Promise<IDebtCollectionReport>;
    getExecutiveDashboard(period: 'today' | 'week' | 'month' | 'year'): Promise<IExecutiveDashboard>;
    getSalesDashboard(period: 'today' | 'week' | 'month' | 'year'): Promise<ISalesDashboard>;
    getFinancialDashboard(period: 'today' | 'week' | 'month' | 'year'): Promise<IFinancialDashboard>;
    getInventoryDashboard(period: 'today' | 'week' | 'month' | 'year'): Promise<IInventoryDashboard>;
    getEmployeeDashboard(period: 'today' | 'week' | 'month' | 'year'): Promise<IEmployeeDashboard>;
    getCustomerDashboard(period: 'today' | 'week' | 'month' | 'year'): Promise<ICustomerDashboard>;
    getTrendDashboard(days: number): Promise<ITrendDashboard>;
    getHealthDashboard(): Promise<IHealthDashboard>;
    compareDailyPeriods(date1: Date, date2: Date): Promise<IDailyComparisonReport>;
    compareWeekly(week1: number, week2: number, year: number): Promise<IWeeklyComparisonReport>;
    compareWeeklyByDateRange(startDate1: Date, endDate1: Date, startDate2: Date, endDate2: Date): Promise<IWeeklyComparisonReport>;
    compareMonthly(month1: number, year1: number, month2: number, year2: number): Promise<IMonthlyComparisonReport>;
    compareYearOverYear(year1: number, year2: number): Promise<IYearOverYearReport>;
    compareCustomPeriods(startDate1: Date, endDate1: Date, startDate2: Date, endDate2: Date): Promise<ICustomPeriodComparison>;
    populateDailySummary(date: Date): Promise<void>;
}
/**
 * Report Repository Interface
 * Defines all data access methods for queries
 */
export interface IReportRepository {
    getSalesByDateRange(startDate: Date, endDate: Date, includeDeleted?: boolean): Promise<any[]>;
    getSalesByCustomer(customerId: string, startDate?: Date, endDate?: Date): Promise<any[]>;
    getSalesByEmployee(employeeId: string, startDate?: Date, endDate?: Date): Promise<any[]>;
    getSalesCount(startDate: Date, endDate: Date, status?: string): Promise<number>;
    getTotalSalesAmount(startDate: Date, endDate: Date, status?: string): Promise<Decimal>;
    getTotalCOGS(startDate: Date, endDate: Date): Promise<Decimal>;
    getSalesByPaymentMethod(startDate: Date, endDate: Date): Promise<any[]>;
    getTopProducts(startDate: Date, endDate: Date, limit: number): Promise<any[]>;
    getTopCustomers(startDate: Date, endDate: Date, limit: number): Promise<any[]>;
    getTopEmployees(startDate: Date, endDate: Date, limit: number, metricType: string): Promise<any[]>;
    getExpensesByDateRange(startDate: Date, endDate: Date): Promise<any[]>;
    getTotalExpenses(startDate: Date, endDate: Date): Promise<Decimal>;
    getExpensesByCategory(startDate: Date, endDate: Date): Promise<any[]>;
    getTotalOutstandingDebt(asOfDate?: Date): Promise<Decimal>;
    getDebtsByStatus(status: string, asOfDate?: Date): Promise<any[]>;
    getOverdueDebts(asOfDate?: Date): Promise<any[]>;
    getDebtAgingReport(asOfDate?: Date): Promise<any[]>;
    getDebtPayments(startDate: Date, endDate: Date): Promise<any[]>;
    getTotalDebtPayments(startDate: Date, endDate: Date): Promise<Decimal>;
    getTotalReturns(startDate: Date, endDate: Date): Promise<Decimal>;
    getReturnCount(startDate: Date, endDate: Date): Promise<number>;
    getReturnsByReason(startDate: Date, endDate: Date): Promise<any[]>;
    getTopReturnedProducts(startDate: Date, endDate: Date, limit: number): Promise<any[]>;
    getReturnsByRefundMethod(startDate: Date, endDate: Date): Promise<any[]>;
    getStockMovements(startDate: Date, endDate: Date): Promise<any[]>;
    getStockMovementsByType(type: string, startDate: Date, endDate: Date): Promise<any[]>;
    getProductVelocity(startDate: Date, endDate: Date): Promise<any[]>;
    getTotalInventoryValue(costBased: boolean): Promise<Decimal>;
    getLowStockProducts(): Promise<any[]>;
    getDeadStockProducts(): Promise<any[]>;
    getShiftsByDateRange(startDate: Date, endDate: Date): Promise<any[]>;
    getShiftsByEmployee(employeeId: string, startDate: Date, endDate: Date): Promise<any[]>;
    getCashDiscrepancies(startDate: Date, endDate: Date): Promise<any[]>;
    getClosedShiftsCount(startDate: Date, endDate: Date): Promise<number>;
    getTotalCustomers(onlyActive: boolean, asOfDate?: Date): Promise<number>;
    getNewCustomers(startDate: Date, endDate: Date): Promise<any[]>;
    getActiveCustomers(days: number, asOfDate?: Date): Promise<any[]>;
    getCustomerByValue(asOfDate?: Date): Promise<any[]>;
    getCashReceipts(startDate: Date, endDate: Date): Promise<Decimal>;
    getCashPayments(startDate: Date, endDate: Date): Promise<Decimal>;
    getOpeningCash(date: Date): Promise<Decimal>;
    getClosingCash(date: Date): Promise<Decimal>;
    getTotalSupplierPayments(startDate: Date, endDate: Date): Promise<Decimal>;
    getSupplierOutstandings(): Promise<any[]>;
    getSupplierPaymentsBySupplier(startDate: Date, endDate: Date): Promise<any[]>;
}
/**
 * Daily Summary Service Interface
 */
export interface IDailySummaryService {
    populateSummary(date: Date): Promise<void>;
    recalculateSummary(date: Date): Promise<void>;
    bulkPopulate(startDate: Date, endDate: Date): Promise<number>;
}
//# sourceMappingURL=IReport.d.ts.map