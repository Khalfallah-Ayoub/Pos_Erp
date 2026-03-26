import { PrismaClient } from '@prisma/client';
import { IReportService } from '../interfaces/IReport';
import { ReportRepository } from '../repository/ReportRepository';
import { IDailyFinancialReport, IPAndLReport, ICashFlowReport, IExpenseBreakdownReport, IRevenueBreakdownReport, IDebtActivityReport, ISupplierPaymentReport, IBalanceSheetReport } from '../types/financial.types';
import { ISalesPerformanceReport, IProductPerformanceReport, ICategoryPerformanceReport, IEmployeePerformanceReport, ICustomerPerformanceReport, IShiftPerformanceReport, IReturnRateReport, IInventoryMovementReport, IDiscountPromotionReport, IDebtCollectionReport } from '../types/performance.types';
import { IExecutiveDashboard, ISalesDashboard, IFinancialDashboard, IInventoryDashboard, IEmployeeDashboard, ICustomerDashboard, ITrendDashboard, IHealthDashboard } from '../types/dashboard.types';
import { IDailyComparisonReport, IWeeklyComparisonReport, IMonthlyComparisonReport, IYearOverYearReport, ICustomPeriodComparison } from '../types/comparison.types';
/**
 * Report Service
 * Generates all financial, performance, and dashboard reports
 */
export declare class ReportService implements IReportService {
    private readonly repository;
    private readonly prisma?;
    constructor(repository: ReportRepository, prisma?: PrismaClient | undefined);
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
    private getPeriodDates;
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
//# sourceMappingURL=ReportService.d.ts.map