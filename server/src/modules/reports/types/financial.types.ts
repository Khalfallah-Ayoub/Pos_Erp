import { Decimal } from '@prisma/client/runtime/library';
import { ExpenseCategory } from '@prisma/client';

/**
 * Financial Reports Type Definitions
 * All financial metrics, P&L, Cash Flow structures
 */

// ============================================================
// Daily Financial Report
// ============================================================

export interface IRevenueSection {
  cashSales: Decimal;              // CASH + MIXED payments (cash component)
  deferredSales: Decimal;          // DEFERRED sales (credit)
  refunds: Decimal;                // Returned items (negative)
  totalRevenue: Decimal;           // Cash + Deferred
  avgTransactionValue: Decimal;    // totalRevenue / transaction count
}

export interface ICostsSection {
  costOfGoodsSold: Decimal;        // Sum of (costPrice * qty)
  expenses: Decimal;               // All expenses for the period
  expensesByCategory: Record<string, Decimal>;  // BY category
  totalCosts: Decimal;             // COGS + Expenses
}

export interface IProfitabilitySection {
  grossProfit: Decimal;            // Revenue - COGS
  grossMargin: number;             // % (0-100)
  operatingProfit: Decimal;        // GrossProfit - Expenses
  operatingMargin: number;         // % (0-100)
  netProfit: Decimal;              // Operating profit (before taxes)
}

export interface ICashFlowSection {
  openingCash: Decimal;            // From first shift
  cashIn: Decimal;                 // CASH receipts + debt payments
  cashOut: Decimal;                // Expenses paid in cash
  closingCash: Decimal;            // From last shift close
  expectedCash: Decimal;           // Opening + In - Out
  cashDiscrepancy: Decimal;        // Closing - Expected
  discrepancyPercent: number;      // % variance
}

export interface ITransactionsSection {
  salesTotalCount: number;         // Total transactions
  uniqueCustomers: number;         // Distinct customers
  averageItemsPerSale: number;     // Items / sales
  returnsCount: number;            // Return transactions
  cancelledCount: number;          // Cancelled transactions
}

export interface IDebtActivitySection {
  newDebtCreated: Decimal;         // From DEFERRED sales
  paymentsReceived: Decimal;       // Debt payments
  defaultedDebts: Decimal;         // Overdue and not paid
  writeOffs: Decimal;              // Bad debts written off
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

// ============================================================
// Profit & Loss Report
// ============================================================

export interface IPAndLLineItem {
  label: string;
  amount: Decimal;
  percentage?: number;
  level: number;  // 1 = main, 2 = sub, 3 = detail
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

// ============================================================
// Cash Flow Report
// ============================================================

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

// ============================================================
// Expense Breakdown Report
// ============================================================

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

// ============================================================
// Revenue Breakdown Report
// ============================================================

export interface IRevenueLineItem {
  category: string;  // "Cash Sales", "Credit Sales", "Debt Payments", "Returns"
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

// ============================================================
// Debt Activity Report
// ============================================================

export interface IDebtOutstandingSummary {
  status: string;  // "Pending", "Partially Paid", "Overdue"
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
    collectionRate: number;  // %
    daysOutstanding: number;
  };
}

// ============================================================
// Supplier Payment Report
// ============================================================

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

// ============================================================
// Balance Sheet
// ============================================================

export interface IBalanceSheetAssets {
  cash: Decimal;
  inventory: Decimal;          // @ cost
  receivables: Decimal;        // Debts to collect
  equipment: Decimal;
  other: Decimal;
  total: Decimal;
}

export interface IBalanceSheetLiabilities {
  payables: Decimal;           // Supplier invoices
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

// ============================================================
// Period Financial Summary (used in comparisons)
// ============================================================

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
