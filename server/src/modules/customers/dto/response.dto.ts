import { ICustomer, ICustomerStatement, ICustomerStatistics } from '../interfaces';

/**
 * Response DTO for single customer
 * Converts Decimal to number for JSON serialization
 */
export class CustomerResponseDto {
  id: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  locationNote?: string | null;
  totalPurchases: number;
  totalDebt: number;
  creditLimit?: number | null;
  notes?: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;

  constructor(customer: ICustomer) {
    this.id = customer.id;
    this.name = customer.name;
    this.phone = customer.phone;
    this.email = customer.email;
    this.address = customer.address;
    // Convert Decimal to number
    this.latitude = customer.latitude ? Number(customer.latitude) : null;
    this.longitude = customer.longitude ? Number(customer.longitude) : null;
    this.locationNote = customer.locationNote;
    this.totalPurchases = Number(customer.totalPurchases);
    this.totalDebt = Number(customer.totalDebt);
    this.creditLimit = customer.creditLimit ? Number(customer.creditLimit) : null;
    this.notes = customer.notes;
    this.isActive = customer.isActive;
    this.createdAt = customer.createdAt;
    this.updatedAt = customer.updatedAt;
    this.deletedAt = customer.deletedAt;
  }

  static fromEntity(customer: ICustomer): CustomerResponseDto {
    return new CustomerResponseDto(customer);
  }

  static fromEntities(customers: ICustomer[]): CustomerResponseDto[] {
    return customers.map(customer => new CustomerResponseDto(customer));
  }
}

/**
 * Response DTO for customer statement
 */
export class CustomerStatementResponseDto {
  customerId: string;
  customerName: string;
  totalPurchases: number;
  totalDebt: number;
  outstandingDebts: number;
  creditLimit?: number | null;
  creditLimitUsed: number;
  creditLimitRemaining: number;

  constructor(statement: ICustomerStatement) {
    this.customerId = statement.customer.id;
    this.customerName = statement.customer.name;
    this.totalPurchases = statement.totalPurchases;
    this.totalDebt = statement.totalDebt;
    this.outstandingDebts = statement.outstandingDebts;
    this.creditLimit = statement.customer.creditLimit ? Number(statement.customer.creditLimit) : null;
    this.creditLimitUsed = statement.creditLimitUsed;
    this.creditLimitRemaining = statement.creditLimitRemaining;
  }

  static fromEntity(statement: ICustomerStatement): CustomerStatementResponseDto {
    return new CustomerStatementResponseDto(statement);
  }
}

/**
 * Response DTO for customer statistics
 */
export class CustomerStatisticsResponseDto {
  totalCustomers: number;
  activeCustomers: number;
  customersWithDebt: number;
  totalDebtAmount: number;
  totalPurchasesAmount: number;
  averageBalance: number;
  averageCreditUsage: number;

  constructor(stats: ICustomerStatistics) {
    this.totalCustomers = stats.totalCustomers;
    this.activeCustomers = stats.activeCustomers;
    this.customersWithDebt = stats.customersWithDebt;
    this.totalDebtAmount = stats.totalDebtAmount;
    this.totalPurchasesAmount = stats.totalPurchasesAmount;
    this.averageBalance = stats.averageBalance;
    this.averageCreditUsage = stats.averageCreditUsage;
  }

  static fromEntity(stats: ICustomerStatistics): CustomerStatisticsResponseDto {
    return new CustomerStatisticsResponseDto(stats);
  }
}
