import { Decimal } from '@prisma/client/runtime/library';
import { Sale, Debt, Task, SaleReturn } from '@prisma/client';

export interface ICustomer {
  id: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;

  // Geographic location for delivery
  latitude?: Decimal | null;
  longitude?: Decimal | null;
  locationNote?: string | null;

  // Financial tracking
  totalPurchases: Decimal;  // ∑ of all completed sales
  totalDebt: Decimal;       // ∑ of unpaid debts
  creditLimit?: Decimal | null;

  notes?: string | null;

  // Status & timestamps
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;

  // Relations (optional, for detailed queries)
  sales?: Sale[];
  debts?: Debt[];
  deliveryTasks?: Task[];
  saleReturns?: SaleReturn[];
}

export interface ICreateCustomerData {
  name: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  latitude?: number;
  longitude?: number;
  locationNote?: string | null;
  creditLimit?: number;
  notes?: string | null;
}

export interface IUpdateCustomerData {
  name?: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  latitude?: number;
  longitude?: number;
  locationNote?: string | null;
  creditLimit?: number;
  notes?: string | null;
}

export interface ICustomerQueryOptions {
  page?: number;
  limit?: number;
  search?: string;          // Search by name or phone
  sortBy?: 'name' | 'totalPurchases' | 'totalDebt' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  includeDeleted?: boolean;
  withDebt?: boolean;       // Only customers with outstanding debt
  highValue?: boolean;      // Only top spenders
  creditExceeded?: boolean; // Only with exceeded credit limits
}

export interface ICustomerStatement {
  customer: ICustomer;
  totalPurchases: number;
  totalDebt: number;
  outstandingDebts: number;
  creditLimitUsed: number;
  creditLimitRemaining: number;
}

export interface ICustomerStatistics {
  totalCustomers: number;
  activeCustomers: number;
  customersWithDebt: number;
  totalDebtAmount: number;
  totalPurchasesAmount: number;
  averageBalance: number;
  averageCreditUsage: number;
}
