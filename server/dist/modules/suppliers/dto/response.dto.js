"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupplierResponseDto = void 0;
/**
 * Supplier Response DTO
 * Transforms supplier entity to API response format
 */
class SupplierResponseDto {
    id;
    name;
    phone;
    email;
    address;
    taxNumber;
    notes;
    balance;
    isActive;
    createdAt;
    updatedAt;
    constructor(supplier) {
        this.id = supplier.id;
        this.name = supplier.name;
        this.phone = supplier.phone;
        this.email = supplier.email;
        this.address = supplier.address;
        this.taxNumber = supplier.taxNumber;
        this.notes = supplier.notes;
        this.balance = Number(supplier.balance);
        this.isActive = supplier.isActive;
        this.createdAt = supplier.createdAt;
        this.updatedAt = supplier.updatedAt;
    }
    /**
     * Create DTO from entity
     */
    static fromEntity(supplier) {
        return new SupplierResponseDto(supplier);
    }
    /**
     * Create DTOs from entity array
     */
    static fromEntities(suppliers) {
        return suppliers.map((s) => new SupplierResponseDto(s));
    }
}
exports.SupplierResponseDto = SupplierResponseDto;
//# sourceMappingURL=response.dto.js.map