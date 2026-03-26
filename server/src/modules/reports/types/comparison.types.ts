import { Decimal } from '@prisma/client/runtime/library';

/**
 * Comparative Reports Type Definitions
 * Period-over-period comparisons, trends, YoY analysis
 */

// ============================================================
// Period Comparison Base
// ============================================================

export interface IComparisonMetric {
  metric: string;
  period1Value: Decimal | number;
  period2Value: Decimal | number;
  change: Decimal | number;
  changePercent: number;
  trend: "Up" | "Down" | "Stable";
}

export interface IComparisonPeriod {
  startDate: Date;
  endDate: Date;
  label: string;
}

// ============================================================
// Daily Comparison Report
// ============================================================

export interface IDailyComparisonReport {
  period1: IComparisonPeriod;
  period2: IComparisonPeriod;
  metrics: IComparisonMetric[];
  summary: {
    revenue: IComparisonMetric;
    profit: IComparisonMetric;
    transactions: IComparisonMetric;
    avergageTransaction: IComparisonMetric;
    performance: string;  // "Better", "Worse", "Similar"
  };
}

// ============================================================
// Weekly Comparison Report
// ============================================================

export interface IDayMetric {
  dayLabel: string;
  period1: Decimal;
  period2: Decimal;
  change: Decimal;
  changePercent: number;
}

export interface IWeeklyComparisonReport {
  week1: {
    startDate: Date;
    endDate: Date;
    weekNumber: number;
  };
  week2: {
    startDate: Date;
    endDate: Date;
    weekNumber: number;
  };
  dailyBreakdown: IDayMetric[];
  summary: {
    week1Total: Decimal;
    week2Total: Decimal;
    change: Decimal;
    changePercent: number;
  };
}

// ============================================================
// Monthly Comparison Report
// ============================================================

export interface IWeekMetric {
  weekNumber: number;
  period1: Decimal;
  period2: Decimal;
  change: Decimal;
  changePercent: number;
}

export interface IMonthlyComparisonReport {
  month1: {
    year: number;
    month: number;
    label: string;
  };
  month2: {
    year: number;
    month: number;
    label: string;
  };
  weeklyBreakdown: IWeekMetric[];
  summary: {
    month1Total: Decimal;
    month2Total: Decimal;
    change: Decimal;
    changePercent: number;
    improvement: string;  // metric showing most improvement
  };
}

// ============================================================
// Year-over-Year Report
// ============================================================

export interface IMonthMetric {
  month: number;
  monthLabel: string;
  previousYear: Decimal;
  currentYear: Decimal;
  change: Decimal;
  changePercent: number;
}

export interface IYoYSummary {
  year1: number;
  year2: number;
  total1: Decimal;
  total2: Decimal;
  change: Decimal;
  changePercent: number;
  bestMonth: string;
  worstMonth: string;
}

export interface IYearOverYearReport {
  year1: number;
  year2: number;
  monthlyComparison: IMonthMetric[];
  summary: IYoYSummary;
}

// ============================================================
// Custom Period Comparison Report
// ============================================================

export interface ICustomPeriodComparison {
  period1: IComparisonPeriod;
  period2: IComparisonPeriod;
  metrics: {
    revenue: IComparisonMetric;
    profit: IComparisonMetric;
    profitMargin: IComparisonMetric;
    transactions: IComparisonMetric;
    avgTransaction: IComparisonMetric;
    uniqueCustomers: IComparisonMetric;
    expenses: IComparisonMetric;
    cashCollected: IComparisonMetric;
  };
  analysis: {
    bestMetric: string;
    worstMetric: string;
    overall: "Improved" | "Declined" | "Stable";
  };
}

// ============================================================
// Trend Analysis Format
// ============================================================

export interface ITrendDataPoint {
  date: Date;
  period: string;  // "Day 1", "Week 1", "Month 1", etc
  value: Decimal;
  index: number;
}

export interface ITrendAnalysis {
  metric: string;
  dataPoints: ITrendDataPoint[];
  average: Decimal;
  min: Decimal;
  max: Decimal;
  trend: "Increasing" | "Decreasing" | "Stable";
  volatility: number;  // 0-1 (0 = stable, 1 = high volatility)
}

// ============================================================
// Period Summary (used in multiple report contexts)
// ============================================================

export interface IPeriodSummary {
  period: string;
  startDate: Date;
  endDate: Date;
  daysInPeriod: number;

  // Financial
  revenue: Decimal;
  cost: Decimal;
  profit: Decimal;
  profitMargin: number;

  // Operational
  transactions: number;
  customers: number;
  avgTransactionValue: Decimal;

  // Metrics
  cashCollected: Decimal;
  debtCreated: Decimal;
  expenses: Decimal;
}

// ============================================================
// Comparative Dashboard (Multiple periods at once)
// ============================================================

export interface IComparativeDashboard {
  periods: IPeriodSummary[];
  comparison: {
    bestPeriod: string;
    worstPeriod: string;
    averageRevenue: Decimal;
    averageProfit: Decimal;
    totalRevenue: Decimal;
    totalProfit: Decimal;
  };
  trends: {
    revenueDirection: "Up" | "Down" | "Stable";
    profitDirection: "Up" | "Down" | "Stable";
    customerTrend: "Growing" | "Declining" | "Stable";
  };
}
