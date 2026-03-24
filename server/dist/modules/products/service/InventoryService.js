"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryService = exports.InvalidQuantityError = exports.ProductNotFoundError = exports.InsufficientStockError = void 0;
/**
 * Custom Error Classes for Inventory Operations
 */
class InsufficientStockError extends Error {
    constructor(productId, available, required) {
        super(`المخزون غير كافي للمنتج ${productId}. المتاح: ${available}, المطلوب: ${required}`);
        this.name = 'InsufficientStockError';
    }
}
exports.InsufficientStockError = InsufficientStockError;
class ProductNotFoundError extends Error {
    constructor(id) {
        super(`المنتج برقم ${id} غير موجود`);
        this.name = 'ProductNotFoundError';
    }
}
exports.ProductNotFoundError = ProductNotFoundError;
class InvalidQuantityError extends Error {
    constructor(message) {
        super(message);
        this.name = 'InvalidQuantityError';
    }
}
exports.InvalidQuantityError = InvalidQuantityError;
/**
 * Inventory Service Implementation
 *
 * Design Patterns Applied:
 * - Repository Pattern: Data access abstraction via IInventoryRepository
 * - Service Layer Pattern: Business logic encapsulation
 * - Transaction-like behavior for stock movements
 *
 * SOLID Principles Applied:
 * - Single Responsibility: Only handles inventory/stock business logic
 * - Open/Closed: Extensible via interface, closed for modification
 * - Dependency Inversion: Depends on IInventoryRepository and IProductRepository abstractions
 */
class InventoryService {
    inventoryRepository;
    productRepository;
    constructor(inventoryRepository, productRepository) {
        this.inventoryRepository = inventoryRepository;
        this.productRepository = productRepository;
    }
    /**
     * Add stock to product
     * Validates product exists and quantity is positive
     */
    async addStock(productId, quantity, reason, reference) {
        // Validate product exists
        const product = await this.productRepository.findById(productId);
        if (!product) {
            throw new ProductNotFoundError(productId);
        }
        // Validate quantity
        if (quantity <= 0) {
            throw new InvalidQuantityError('الكمية يجب أن تكون موجبة');
        }
        // Validate reason provided
        if (!reason || reason.trim().length === 0) {
            throw new InvalidQuantityError('يجب تحديد سبب إضافة المخزون');
        }
        return this.inventoryRepository.recordMovement({
            productId,
            type: 'PURCHASE',
            quantity,
            reason: reason.trim(),
            reference: reference || null,
        });
    }
    /**
     * Remove stock from product
     * Validates product exists, quantity is positive, and sufficient stock available
     */
    async removeStock(productId, quantity, reason, reference) {
        // Validate product exists
        const product = await this.productRepository.findById(productId);
        if (!product) {
            throw new ProductNotFoundError(productId);
        }
        // Validate quantity
        if (quantity <= 0) {
            throw new InvalidQuantityError('الكمية يجب أن تكون موجبة');
        }
        // Validate sufficient stock
        const currentBalance = Number(product.currentStock);
        if (currentBalance < quantity) {
            throw new InsufficientStockError(productId, currentBalance, quantity);
        }
        // Validate reason provided
        if (!reason || reason.trim().length === 0) {
            throw new InvalidQuantityError('يجب تحديد سبب إزالة المخزون');
        }
        return this.inventoryRepository.recordMovement({
            productId,
            type: 'SALE',
            quantity: -quantity, // Negative for removal
            reason: reason.trim(),
            reference: reference || null,
        });
    }
    /**
     * Adjust stock to specific quantity
     * Calculates difference and records appropriate movement
     */
    async adjustStock(productId, newQuantity, reason) {
        // Validate product exists
        const product = await this.productRepository.findById(productId);
        if (!product) {
            throw new ProductNotFoundError(productId);
        }
        // Validate new quantity
        if (newQuantity < 0) {
            throw new InvalidQuantityError('الكمية الجديدة يجب أن تكون موجبة أو صفر');
        }
        // Validate reason provided
        if (!reason || reason.trim().length === 0) {
            throw new InvalidQuantityError('يجب تحديد سبب التعديل');
        }
        const currentQuantity = Number(product.currentStock);
        const difference = newQuantity - currentQuantity;
        // If no difference, no movement needed
        if (difference === 0) {
            throw new InvalidQuantityError('الكمية الجديدة مطابقة للكمية الحالية');
        }
        return this.inventoryRepository.recordMovement({
            productId,
            type: 'ADJUSTMENT',
            quantity: difference,
            reason: reason.trim(),
        });
    }
    /**
     * Transfer stock from one product to another
     * Validates both products exist, quantity is positive, and source has sufficient stock
     */
    async transferStock(fromProductId, toProductId, quantity, reason) {
        // Validate both products exist
        const fromProduct = await this.productRepository.findById(fromProductId);
        if (!fromProduct) {
            throw new ProductNotFoundError(fromProductId);
        }
        const toProduct = await this.productRepository.findById(toProductId);
        if (!toProduct) {
            throw new ProductNotFoundError(toProductId);
        }
        // Validate quantity
        if (quantity <= 0) {
            throw new InvalidQuantityError('الكمية يجب أن تكون موجبة');
        }
        // Validate sufficient stock in source
        const fromBalance = Number(fromProduct.currentStock);
        if (fromBalance < quantity) {
            throw new InsufficientStockError(fromProductId, fromBalance, quantity);
        }
        // Validate reason provided
        if (!reason || reason.trim().length === 0) {
            throw new InvalidQuantityError('يجب تحديد سبب التحويل');
        }
        const transferReason = reason.trim();
        const reference = `Transfer from ${fromProductId} to ${toProductId}`;
        // Record removal from source
        await this.inventoryRepository.recordMovement({
            productId: fromProductId,
            type: 'TRANSFER',
            quantity: -quantity,
            reason: `${transferReason} (تحويل من منتج آخر)`,
            reference,
        });
        // Record addition to destination
        await this.inventoryRepository.recordMovement({
            productId: toProductId,
            type: 'TRANSFER',
            quantity,
            reason: `${transferReason} (تحويل لمنتج آخر)`,
            reference,
        });
    }
    /**
     * Get current stock balance for a product
     */
    async getCurrentBalance(productId) {
        // Validate product exists
        const product = await this.productRepository.findById(productId);
        if (!product) {
            throw new ProductNotFoundError(productId);
        }
        return this.inventoryRepository.getCurrentBalance(productId);
    }
    /**
     * Get stock movements with pagination
     */
    async getMovements(productId, page, limit) {
        // Validate product exists
        const product = await this.productRepository.findById(productId);
        if (!product) {
            throw new ProductNotFoundError(productId);
        }
        const pageNum = page || 1;
        const limitNum = limit || 10;
        const { movements, total } = await this.inventoryRepository.getMovements(productId, {
            page: pageNum,
            limit: limitNum,
        });
        return {
            movements,
            total,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum),
            },
        };
    }
    /**
     * Get movements by type (PURCHASE, SALE, RETURN, etc.)
     */
    async getMovementsByType(productId, type) {
        // Validate product exists
        const product = await this.productRepository.findById(productId);
        if (!product) {
            throw new ProductNotFoundError(productId);
        }
        // Validate type is valid
        const validTypes = ['PURCHASE', 'SALE', 'RETURN', 'ADJUSTMENT', 'DAMAGE', 'TRANSFER'];
        if (!validTypes.includes(type.toUpperCase())) {
            throw new InvalidQuantityError(`نوع الحركة غير صحيح: ${type}`);
        }
        return this.inventoryRepository.getMovementsByType(productId, type);
    }
    /**
     * Get recent movement history for a product
     */
    async getMovementHistory(productId, limit) {
        // Validate product exists
        const product = await this.productRepository.findById(productId);
        if (!product) {
            throw new ProductNotFoundError(productId);
        }
        return this.inventoryRepository.getMovementHistory(productId, limit || 20);
    }
    /**
     * Get inventory summary across all products
     */
    async getInventorySummary() {
        return this.inventoryRepository.getInventorySummary();
    }
    /**
     * Get comprehensive inventory report
     */
    async getInventoryReport() {
        const summary = await this.inventoryRepository.getInventorySummary();
        const value = await this.inventoryRepository.getInventoryValue();
        return {
            summary,
            value,
            timestamp: new Date(),
            status: 'success',
        };
    }
    /**
     * Get total inventory value
     */
    async getInventoryValue() {
        return this.inventoryRepository.getInventoryValue();
    }
    /**
     * Validate sufficient stock is available
     */
    async validateSufficientStock(productId, requiredQuantity) {
        // Validate product exists
        const product = await this.productRepository.findById(productId);
        if (!product) {
            throw new ProductNotFoundError(productId);
        }
        // Validate required quantity
        if (requiredQuantity <= 0) {
            throw new InvalidQuantityError('الكمية المطلوبة يجب أن تكون موجبة');
        }
        const currentBalance = Number(product.currentStock);
        if (currentBalance < requiredQuantity) {
            throw new InsufficientStockError(productId, currentBalance, requiredQuantity);
        }
    }
    /**
     * Validate product exists
     */
    async validateProductExists(productId) {
        const product = await this.productRepository.findById(productId);
        if (!product) {
            throw new ProductNotFoundError(productId);
        }
    }
}
exports.InventoryService = InventoryService;
//# sourceMappingURL=InventoryService.js.map