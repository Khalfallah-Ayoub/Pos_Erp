import { Decimal } from '@prisma/client/runtime/library';

/**
 * Performance Reports Type Definitions
 * Sales, Product, Employee, Customer performance metrics
 */

// ============================================================
// Sales Performance Report
// ============================================================

export interface ISalesPerformancePeriod {
  startDate: Date;
  endDate: Date;
  days: number;
  label: string;
}

export interface ISalesPerformanceSummary {
  totalSalesCount: number;
  totalSalesAmount: Decimal;
  averageTransactionValue: Decimal;
  avgItemsPerSale: number;
}

export interface IPaymentMethodBreakdown {
  method: string;  // CASH, DEFERRED, MIXED, CARD, TRANSFER
  count: number;
  amount: Decimal;
  percentage: number;
}

export interface ISalesStatusBreakdown {
  status: string;  // COMPLETED, CANCELLED, REFUNDED
  count: number;
  amount: Decimal;
  percentage: number;
}

export interface ITopProduct {
  id: string;
  name: string;
  unitsSold: number;
  revenue: Decimal;
  profitMargin: number;
}

export interface ITopCustomer {
  id: string;
  name: string;
  purchaseCount: number;
  totalSpent: Decimal;
}

export interface ITopEmployee {
  id: string;
  name: string;
  salesCount: number;
  totalSales: Decimal;
  avgTransactionValue: Decimal;
}

export interface ISalesPerformanceTrends {
  dailyAverage: Decimal;
  bestDay: { date: Date; amount: Decimal };
  slowestDay: { date: Date; amount: Decimal };
  dayWithMostTransactions: { date: Date; count: number };
}

export interface ISalesPerformanceReport {
  period: ISalesPerformancePeriod;
  summary: ISalesPerformanceSummary;
  byPaymentMethod: IPaymentMethodBreakdown[];
  byStatus: ISalesStatusBreakdown[];
  topPerformers: {
    products: ITopProduct[];
    customers: ITopCustomer[];
    employees: ITopEmployee[];
  };
  trends: ISalesPerformanceTrends;
}

// ============================================================
// Product Performance Report
// ============================================================

export interface IProductPerformanceMetric {
  id: string;
  name: string;
  code?: string;
  unitsSold: number;
  revenue: Decimal;
  cost: Decimal;
  profit: Decimal;
  profitMargin: number;
  velocity: "Very High" | "High" | "Medium" | "Low" | "Critical";
  currentStock: number;
  stockStatus: "Out" | "Low" | "Optimal" | "Over";
}

export interface IStockLevelDistribution {
  outOfStock: number;
  lowStock: number;
  optimalStock: number;
  overstocked: number;
}

export interface IProductPerformanceReport {
  period: {
    startDate: Date;
    endDate: Date;
  };
  topPerformers: IProductPerformanceMetric[];
  bottomPerformers: IProductPerformanceMetric[];
  stockDistribution: IStockLevelDistribution;
  summary: {
    totalProducts: number;
    totalUnitsSold: number;
    totalRevenue: Decimal;
    avgProfitMargin: number;
  };
}

// ============================================================
// Category Performance Report
// ============================================================

export interface ICategoryMetric {
  categoryId: string;
  categoryName: string;
  revenue: Decimal;
  percentage: number;
  profit: Decimal;
  profitMargin: number;
  unitsSold: number;
  productsCount: number;
}

export interface ICategoryPerformanceReport {
  period: {
    startDate: Date;
    endDate: Date;
  };
  categories: ICategoryMetric[];
  summary: {
    totalRevenue: Decimal;
    totalProfit: Decimal;
    topCategory: string;
  };
}

// ============================================================
// Employee Performance Report
// ============================================================

export interface IEmployeeMetric {
  employeeId: string;
  name: string;
  salesCount: number;
  totalSales: Decimal;
  avgPerSale: Decimal;
  returnsCount: number;
  returnRate: number;  // %
  rating: number;      // 1-5
}

export interface IEmployeePerformanceReport {
  period: {
    startDate: Date;
    endDate: Date;
  };
  employees: IEmployeeMetric[];
  topPerformer: IEmployeeMetric;
  summary: {
    totalEmployees: number;
    avgSalesPerEmployee: Decimal;
    avgReturnRate: number;
  };
}

// ============================================================
// Customer Performance Report
// ============================================================

export interface ICustomerSegment {
  categoryLabel: string;
  count: number;
  percentage: number;
  totalSpent?: Decimal;
}

export interface ICustomerPerformanceReport {
  period: {
    startDate: Date;
    endDate: Date;
  };
  totalCustomers: number;
  activeCustomers: number;  // Last 30 days
  newCustomers: number;
  returningCustomers: number;

  byFrequency: {
    oneTimeBuyers: ICustomerSegment;
    regularBuyers: ICustomerSegment;
    frequentBuyers: ICustomerSegment;
  };

  byValue: {
    highValue: ICustomerSegment;
    mediumValue: ICustomerSegment;
    lowValue: ICustomerSegment;
  };

  churnRate: number;  // %
  avgCustomerLifetimeValue: Decimal;
}

// ============================================================
// Shift Performance Report
// ============================================================

export interface IShiftMetric {
  employeeId: string;
  name: string;
  shiftsCount: number;
  avgSalesPerShift: Decimal;
  totalSales: Decimal;
}

export interface ICashDiscrepancyMetric {
  within1Percent: number;
  within5Percent: number;
  above5Percent: number;
}

export interface IShiftPerformanceReport {
  period: {
    startDate: Date;
    endDate: Date;
  };
  totalShiftsClosed: number;
  byEmployee: IShiftMetric[];
  cashDiscrepancies: ICashDiscrepancyMetric;
  summary: {
    avgOpeningCash: Decimal;
    avgClosingCash: Decimal;
    avgSalesPerShift: Decimal;
  };
}

// ============================================================
// Return Rate Report
// ============================================================

export interface IReturnReason {
  reason: string;
  count: number;
  percentage: number;
}

export interface IProductReturnMetric {
  productId: string;
  productName: string;
  returnCount: number;
  soldCount: number;
  returnRate: number;
}

export interface IRefundMethodMetric {
  method: string;  // CASH, STORE_CREDIT, EXCHANGE, TRANSFER
  count: number;
  percentage: number;
  totalAmount: Decimal;
}

export interface IReturnRateReport {
  period: {
    startDate: Date;
    endDate: Date;
  };
  totalReturns: number;
  totalSales: number;
  overallReturnRate: number;  // %
  byReason: IReturnReason[];
  topReturnedProducts: IProductReturnMetric[];
  byRefundMethod: IRefundMethodMetric[];
  financialImpact: {
    refundValue: Decimal;
    restoredValue: Decimal;
    loss: Decimal;
  };
}

// ============================================================
// Inventory Movement Report
// ============================================================

export interface IMovementType {
  type: string;  // PURCHASE, SALE, RETURN, ADJUSTMENT, DAMAGE
  units: number;
}

export interface IInventoryVelocity {
  category: string;  // Fast, Medium, Slow, Dead
  count: number;
  percentage: number;
}

export interface IInventoryMovementReport {
  period: {
    startDate: Date;
    endDate: Date;
  };
  movements: IMovementType[];
  totalChange: number;
  velocity: IInventoryVelocity[];
  stockValue: {
    atCost: Decimal;
    atSelling: Decimal;
    markupPercent: number;
  };
}

// ============================================================
// Discount & Promotion Report
// ============================================================

export interface IDiscountReason {
  reason: string;
  count: number;
  totalAmount: Decimal;
}

export interface IDiscountPromotionReport {
  period: {
    startDate: Date;
    endDate: Date;
  };
  totalDiscountGiven: Decimal;
  percentOfRevenue: number;  // %
  avgDiscountPerSale: Decimal;
  byReason: IDiscountReason[];
  marginImpact: {
    withoutDiscount: number;  // %
    withDiscount: number;     // %
    loss: number;             // %
  };
}

// ============================================================
// Debt Collection Report
// ============================================================

export interface IDebtAgingBucket {
  bucket: string;             // "Current", "30-60", "60-90", "90+"
  amount: Decimal;
  percentage: number;
  count: number;
}

export interface ITopDebtorMetric {
  customerId: string;
  customerName: string;
  amount: Decimal;
  daysOverdue: number;
}

export interface IDebtCollectionReport {
  period: {
    startDate: Date;
    endDate: Date;
  };
  collectionRate: number;     // %
  daysSalesOutstanding: number;
  aging: IDebtAgingBucket[];
  badDebtProvision: Decimal;
  topDebtors: ITopDebtorMetric[];
}
