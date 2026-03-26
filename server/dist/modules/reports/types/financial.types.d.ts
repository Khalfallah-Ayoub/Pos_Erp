import { Decimal } from '@prisma/client/runtime/library';
/**
 * Financial Reports Type Definitions
 * All financial metrics, P&L, Cash Flow structures
 */
export interface IRevenueSection {
    cashSales: Decimal;
    deferredSales: Decimal;
    refunds: Decimal;
    totalRevenue: Decimal;
    avgTransactionValue: Decimal;
}
export interface ICostsSection {
    costOfGoodsSold: Decimal;
    expenses: Decimal;
    expensesByCategory: Record<string, Decimal>;
    totalCosts: Decimal;
}
export interface IProfitabilitySection {
    grossProfit: Decimal;
    grossMargin: number;
    operatingProfit: Decimal;
    operatingMargin: number;
    netProfit: Decimal;
}
export interface ICashFlowSection {
    openingCash: Decimal;
    cashIn: Decimal;
    cashOut: Decimal;
    closingCash: Decimal;
    expectedCash: Decimal;
    cashDiscrepancy: Decimal;
    discrepancyPercent: number;
}
export interface ITransactionsSection {
    salesTotalCount: number;
    uniqueCustomers: number;
    averageItemsPerSale: number;
    returnsCount: number;
    cancelledCount: number;
}
export interface IDebtActivitySection {
    newDebtCreated: Decimal;
    paymentsReceived: Decimal;
    defaultedDebts: Decimal;
    writeOffs: Decimal;
}
export interface IDailyFinancialReport {
    date: Date;
    period: "Daily";
    revenue: IRevenueSection;
    costs: ICostsSection;
    profitability: IProfitabilitySection;
    cashFlow: ICashFlowSection;
    transactions: ITransactionsSection;
    debtActivity: IDebtActivitySection;
}
export interface IPAndLLineItem {
    label: string;
    amount: Decimal;
    percentage?: number;
    level: number;
}
export interface IPAndLReport {
    period: {
        startDate: Date;
        endDate: Date;
        label: string;
    };
    lines: IPAndLLineItem[];
    summary: {
        totalRevenue: Decimal;
        costOfGoodsSold: Decimal;
        grossProfit: Decimal;
        grossMargin: number;
        operatingExpenses: Decimal;
        operatingIncome: Decimal;
        operatingMargin: number;
        netIncome: Decimal;
        netMargin: number;
    };
}
export interface ICashFlowActivity {
    operating: {
        cashFromSales: Decimal;
        cashFromDebts: Decimal;
        totalIncome: Decimal;
        expensesPaid: Decimal;
        netOperating: Decimal;
    };
    investing: {
        stockPurchase: Decimal;
        stockSales: Decimal;
        netInvesting: Decimal;
    };
    financing: {
        loanDrawn: Decimal;
        loanRepaid: Decimal;
        netFinancing: Decimal;
    };
    summary: {
        netCashFlow: Decimal;
        openingBalance: Decimal;
        closingBalance: Decimal;
    };
}
export interface ICashFlowReport {
    period: {
        startDate: Date;
        endDate: Date;
        label: string;
    };
    activities: ICashFlowActivity;
}
export interface IExpenseLineItem {
    category: string;
    amount: Decimal;
    percentage: number;
    count: number;
}
export interface IExpenseBreakdownReport {
    period: {
        startDate: Date;
        endDate: Date;
    };
    lines: IExpenseLineItem[];
    total: Decimal;
    avgPerDay: Decimal;
}
export interface IRevenueLineItem {
    category: string;
    amount: Decimal;
    percentage: number;
    count: number;
    avgValue: Decimal;
}
export interface IRevenueBreakdownReport {
    period: {
        startDate: Date;
        endDate: Date;
    };
    lines: IRevenueLineItem[];
    total: Decimal;
    avgPerDay: Decimal;
}
export interface IDebtOutstandingSummary {
    status: string;
    amount: Decimal;
    count: number;
    percentage: number;
}
export interface IDebtMovement {
    created: Decimal;
    paidBack: Decimal;
    defaulted: Decimal;
    netChange: Decimal;
}
export interface ITopDebtor {
    customerId: string;
    customerName: string;
    amount: Decimal;
    daysOverdue: number;
    status: string;
}
export interface IDebtActivityReport {
    period: {
        startDate: Date;
        endDate: Date;
    };
    outstanding: IDebtOutstandingSummary[];
    movement: IDebtMovement;
    topDebtors: ITopDebtor[];
    total: {
        outstanding: Decimal;
        collectionRate: number;
        daysOutstanding: number;
    };
}
export interface ISupplierPaymentLine {
    supplierId: string;
    supplierName: string;
    totalPaid: Decimal;
    percentage: number;
    outstanding: Decimal;
}
export interface ISupplierPaymentReport {
    period: {
        startDate: Date;
        endDate: Date;
    };
    bySupplier: ISupplierPaymentLine[];
    summary: {
        totalPaid: Decimal;
        totalOutstanding: Decimal;
    };
}
export interface IBalanceSheetAssets {
    cash: Decimal;
    inventory: Decimal;
    receivables: Decimal;
    equipment: Decimal;
    other: Decimal;
    total: Decimal;
}
export interface IBalanceSheetLiabilities {
    payables: Decimal;
    salariesPayable: Decimal;
    debtsPayable: Decimal;
    other: Decimal;
    total: Decimal;
}
export interface IBalanceSheetEquity {
    openingCapital: Decimal;
    netIncome: Decimal;
    drawings: Decimal;
    retained: Decimal;
    total: Decimal;
}
export interface IBalanceSheetReport {
    asOfDate: Date;
    assets: IBalanceSheetAssets;
    liabilities: IBalanceSheetLiabilities;
    equity: IBalanceSheetEquity;
    verification: {
        liabilitiesPlusEquity: Decimal;
        difference: Decimal;
        balanced: boolean;
    };
}
export interface IPeriodFinancialSummary {
    period: string;
    startDate: Date;
    endDate: Date;
    revenue: Decimal;
    cost: Decimal;
    profit: Decimal;
    profitMargin: number;
    transactions: number;
    customers: number;
    avgTransactionValue: Decimal;
}
//# sourceMappingURL=financial.types.d.ts.map