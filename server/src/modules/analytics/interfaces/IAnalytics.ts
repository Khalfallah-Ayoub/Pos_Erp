// Analytics Module - Profit && Inventory Analytics Interfaces

import { Decimal } from '@prisma/client/runtime/library';

// Profit Data
export interface IProfitData {
  period: string;
  startDate: Date;
  endDate: Date;
  totalRevenue: Decimal;
  totalCost: Decimal;
  totalProfit: Decimal;
  profitMargin: number;
}

// Product Profit
export interface IProductProfit {
  productId: string;
  productName: string;
  quantitySold: number;
  totalRevenue: Decimal;
  totalCost: Decimal;
  totalProfit: Decimal;
  profitMargin: number;
}

// Dashboard KPI
export interface IDashboardKPI {
  period: string;
  totalRevenue: Decimal;
  totalSales: number;
  totalCost: Decimal;
  totalProfit: Decimal;
  profitMargin: number;
  productsActive: number;
  lowStockProducts: number;
}

// Inventory Performance
export interface IInventoryPerformance {
  productId: string;
  productName: string;
  unitsSold: number;
  turnoverRatio: number;
  costInvested: Decimal;
  valueReturned: Decimal;
  roi: number;
}
