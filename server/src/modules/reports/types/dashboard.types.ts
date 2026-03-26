import { Decimal } from '@prisma/client/runtime/library';

/**
 * Dashboard & KPI Type Definitions
 * Real-time dashboards with key metrics and alerts
 */

// ============================================================
// Base Dashboard Structure
// ============================================================

export interface IDashboardPeriod {
  period: "Today" | "This Week" | "This Month" | "This Year";
  startDate: Date;
  endDate: Date;
}

export interface IDashboardAlert {
  severity: "HIGH" | "MEDIUM" | "LOW";
  title: string;
  message: string;
  action?: string;
}

// ============================================================
// Executive Dashboard KPIs
// ============================================================

export interface IExecutiveFinancialKPIs {
  totalRevenue: Decimal;
  totalProfit: Decimal;
  profitMargin: number;    // %
  cashPosition: Decimal;
}

export interface IExecutiveOperationalKPIs {
  totalTransactions: number;
  avgTransactionValue: Decimal;
  uniqueCustomers: number;
  returnRate: number;      // %
}

export interface IExecutiveHealthKPIs {
  outstandingDebt: Decimal;
  collectionRate: number;  // %
  cashDiscrepancy: number; // %
  lowStockAlerts: number;
}

export interface ITrend {
  label: string;
  value: number;           // % change
  trend: "Up" | "Down" | "Stable";
  comparison: string;      // vs previous period
}

export interface IExecutiveDashboard {
  period: IDashboardPeriod;
  timestamp: Date;
  financial: IExecutiveFinancialKPIs;
  operational: IExecutiveOperationalKPIs;
  health: IExecutiveHealthKPIs;
  trends: {
    revenue: ITrend;
    profit: ITrend;
    customers: ITrend;
    debt: ITrend;
  };
  alerts: IDashboardAlert[];
}

// ============================================================
// Sales Dashboard
// ============================================================

export interface ISalesCounter {
  total: Decimal;
  count: number;
  avgPerTransaction: Decimal;
}

export interface IPaymentMethodDistribution {
  method: string;
  amount: Decimal;
  percentage: number;
  count: number;
}

export interface ITopProductItem {
  name: string;
  unitsSold: number;
  revenue: Decimal;
}

export interface ISalesHourlyTrend {
  hour: number;
  sales: Decimal;
  count: number;
}

export interface ISalesDashboard {
  period: IDashboardPeriod;
  timestamp: Date;
  realTimeCounter: ISalesCounter;
  byPaymentMethod: IPaymentMethodDistribution[];
  topProducts: ITopProductItem[];
  hourlyTrend: ISalesHourlyTrend[];
  statistics: {
    returnRate: number;
    cashCollected: Decimal;
    deferredSales: Decimal;
  };
}

// ============================================================
// Financial Dashboard
// ============================================================

export interface IFinancialPosition {
  cash: Decimal;
  debt: Decimal;
  inventory: Decimal;
}

export interface IProfitTrendPoint {
  date: Date;
  daily: Decimal;
  cumulative: Decimal;
}

export interface IExpenseCategory {
  category: string;
  amount: Decimal;
  percentage: number;
}

export interface IDebtAging {
  bucket: string;
  amount: Decimal;
  count: number;
}

export interface IFinancialDashboard {
  period: IDashboardPeriod;
  timestamp: Date;
  cashPosition: IFinancialPosition;
  profitTrend: IProfitTrendPoint[];
  expenseBreakdown: IExpenseCategory[];
  debtAging: IDebtAging[];
  forecast: {
    projectedCashMonth: Decimal;
    runwayDays: number;
  };
}

// ============================================================
// Inventory Dashboard
// ============================================================

export interface IStockAlert {
  productId: string;
  productName: string;
  currentStock: number;
  minStock: number;
}

export interface IDeadStockItem {
  productId: string;
  productName: string;
  daysWithoutSale: number;
}

export interface IFastMover {
  productId: string;
  productName: string;
  unitsSoldThisMonth: number;
  turnoverRatio: number;
}

export interface IInventoryDashboard {
  period: IDashboardPeriod;
  timestamp: Date;
  stockAlerts: IStockAlert[];
  deadStock: IDeadStockItem[];
  fastMovers: IFastMover[];
  valuation: {
    atCost: Decimal;
    atSelling: Decimal;
    markup: number;  // %
  };
}

// ============================================================
// Employee Dashboard
// ============================================================

export interface ICurrentShift {
  employeeId: string;
  name: string;
  openingCash: Decimal;
  currentSales: Decimal;
  hoursElapsed: string;  // "HH:MM:SS"
}

export interface IEmployeeRanking {
  rank: number;
  name: string;
  salesCount: number;
  totalSales: Decimal;
  avgPerSale: Decimal;
}

export interface IEmployeeDashboard {
  period: IDashboardPeriod;
  timestamp: Date;
  activeShifts: ICurrentShift[];
  rankings: IEmployeeRanking[];
  performance: {
    topEmployee: string;
    avgReturnRate: number;
  };
}

// ============================================================
// Customer Dashboard
// ============================================================

export interface INewCustomer {
  id: string;
  name: string;
  joinDate: Date;
  firstPurchase: Decimal;
}

export interface ITopCustomerItem {
  rank: number;
  name: string;
  totalSpent: Decimal;
  purchaseCount: number;
}

export interface ICustomerSegmentMetric {
  segment: string;
  count: number;
  percentage: number;
  avgValue: Decimal;
}

export interface ICustomerDashboard {
  period: IDashboardPeriod;
  timestamp: Date;
  newCustomers: INewCustomer[];
  topCustomers: ITopCustomerItem[];
  byValue: ICustomerSegmentMetric[];
  debtStatus: {
    total: Decimal;
    aging30Plus: Decimal;
    aging90Plus: Decimal;
  };
}

// ============================================================
// Trend Dashboard
// ============================================================

export interface ITrendPoint {
  date: Date;
  value: Decimal;
}

export interface ITrendComparison {
  current: Decimal;
  previous: Decimal;
  change: Decimal;
  changePercent: number;
}

export interface ITrendDashboard {
  period: IDashboardPeriod;
  timestamp: Date;
  revenueTrend: {
    data: ITrendPoint[];
    comparison: ITrendComparison;
  };
  profitTrend: {
    data: ITrendPoint[];
    comparison: ITrendComparison;
  };
  customerTrend: {
    data: ITrendPoint[];
    comparison: ITrendComparison;
  };
  debtTrend: {
    data: ITrendPoint[];
    comparison: ITrendComparison;
  };
}

// ============================================================
// Health Dashboard (Status/Alerts)
// ============================================================

export interface IHealthMetric {
  name: string;
  status: "Healthy" | "Warning" | "Critical";
  value: Decimal | number;
  threshold?: Decimal | number;
  message: string;
}

export interface IHealthDashboard {
  period: IDashboardPeriod;
  timestamp: Date;
  metrics: IHealthMetric[];
  alerts: IDashboardAlert[];
  summary: {
    healthy: number;
    warning: number;
    critical: number;
  };
}
