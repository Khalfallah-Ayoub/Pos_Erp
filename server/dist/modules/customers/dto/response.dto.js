"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomerStatisticsResponseDto = exports.CustomerStatementResponseDto = exports.CustomerResponseDto = void 0;
/**
 * Response DTO for single customer
 * Converts Decimal to number for JSON serialization
 */
class CustomerResponseDto {
    id;
    name;
    phone;
    email;
    address;
    latitude;
    longitude;
    locationNote;
    totalPurchases;
    totalDebt;
    creditLimit;
    notes;
    isActive;
    createdAt;
    updatedAt;
    deletedAt;
    constructor(customer) {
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
    static fromEntity(customer) {
        return new CustomerResponseDto(customer);
    }
    static fromEntities(customers) {
        return customers.map(customer => new CustomerResponseDto(customer));
    }
}
exports.CustomerResponseDto = CustomerResponseDto;
/**
 * Response DTO for customer statement
 */
class CustomerStatementResponseDto {
    customerId;
    customerName;
    totalPurchases;
    totalDebt;
    outstandingDebts;
    creditLimit;
    creditLimitUsed;
    creditLimitRemaining;
    constructor(statement) {
        this.customerId = statement.customer.id;
        this.customerName = statement.customer.name;
        this.totalPurchases = statement.totalPurchases;
        this.totalDebt = statement.totalDebt;
        this.outstandingDebts = statement.outstandingDebts;
        this.creditLimit = statement.customer.creditLimit ? Number(statement.customer.creditLimit) : null;
        this.creditLimitUsed = statement.creditLimitUsed;
        this.creditLimitRemaining = statement.creditLimitRemaining;
    }
    static fromEntity(statement) {
        return new CustomerStatementResponseDto(statement);
    }
}
exports.CustomerStatementResponseDto = CustomerStatementResponseDto;
/**
 * Response DTO for customer statistics
 */
class CustomerStatisticsResponseDto {
    totalCustomers;
    activeCustomers;
    customersWithDebt;
    totalDebtAmount;
    totalPurchasesAmount;
    averageBalance;
    averageCreditUsage;
    constructor(stats) {
        this.totalCustomers = stats.totalCustomers;
        this.activeCustomers = stats.activeCustomers;
        this.customersWithDebt = stats.customersWithDebt;
        this.totalDebtAmount = stats.totalDebtAmount;
        this.totalPurchasesAmount = stats.totalPurchasesAmount;
        this.averageBalance = stats.averageBalance;
        this.averageCreditUsage = stats.averageCreditUsage;
    }
    static fromEntity(stats) {
        return new CustomerStatisticsResponseDto(stats);
    }
}
exports.CustomerStatisticsResponseDto = CustomerStatisticsResponseDto;
//# sourceMappingURL=response.dto.js.map