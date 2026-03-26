"use strict";
/**
 * Purchase Order specific exceptions
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmptyPurchaseOrderError = exports.PurchaseOrderAlreadyReceivedError = exports.InvalidPurchaseOrderTransitionError = exports.UserNotFoundError = exports.PaymentAmountExceedsError = exports.PurchaseOrderItemNotFoundError = exports.InvalidQuantityError = exports.InvalidPurchaseOrderStatusError = exports.ProductNotFoundError = exports.SupplierNotFoundError = exports.PurchaseOrderNumberAlreadyExistsError = exports.PurchaseOrderNotFoundError = void 0;
class PurchaseOrderNotFoundError extends Error {
    name = 'PurchaseOrderNotFoundError';
    constructor(id) {
        super(`Purchase order with ID ${id} not found`);
    }
}
exports.PurchaseOrderNotFoundError = PurchaseOrderNotFoundError;
class PurchaseOrderNumberAlreadyExistsError extends Error {
    name = 'PurchaseOrderNumberAlreadyExistsError';
    constructor(orderNumber) {
        super(`Purchase order with number ${orderNumber} already exists`);
    }
}
exports.PurchaseOrderNumberAlreadyExistsError = PurchaseOrderNumberAlreadyExistsError;
class SupplierNotFoundError extends Error {
    name = 'SupplierNotFoundError';
    constructor(supplierId) {
        super(`Supplier with ID ${supplierId} not found`);
    }
}
exports.SupplierNotFoundError = SupplierNotFoundError;
class ProductNotFoundError extends Error {
    name = 'ProductNotFoundError';
    constructor(productId) {
        super(`Product with ID ${productId} not found`);
    }
}
exports.ProductNotFoundError = ProductNotFoundError;
class InvalidPurchaseOrderStatusError extends Error {
    name = 'InvalidPurchaseOrderStatusError';
    constructor(message) {
        super(message || 'Invalid purchase order status');
    }
}
exports.InvalidPurchaseOrderStatusError = InvalidPurchaseOrderStatusError;
class InvalidQuantityError extends Error {
    name = 'InvalidQuantityError';
    constructor(message) {
        super(message || 'Invalid quantity');
    }
}
exports.InvalidQuantityError = InvalidQuantityError;
class PurchaseOrderItemNotFoundError extends Error {
    name = 'PurchaseOrderItemNotFoundError';
    constructor(itemId) {
        super(`Purchase order item with ID ${itemId} not found`);
    }
}
exports.PurchaseOrderItemNotFoundError = PurchaseOrderItemNotFoundError;
class PaymentAmountExceedsError extends Error {
    name = 'PaymentAmountExceedsError';
    constructor(message) {
        super(message || 'Payment amount exceeds remaining amount');
    }
}
exports.PaymentAmountExceedsError = PaymentAmountExceedsError;
class UserNotFoundError extends Error {
    name = 'UserNotFoundError';
    constructor(userId) {
        super(`User with ID ${userId} not found`);
    }
}
exports.UserNotFoundError = UserNotFoundError;
class InvalidPurchaseOrderTransitionError extends Error {
    name = 'InvalidPurchaseOrderTransitionError';
    constructor(from, to) {
        super(`Cannot transition from ${from} to ${to}`);
    }
}
exports.InvalidPurchaseOrderTransitionError = InvalidPurchaseOrderTransitionError;
class PurchaseOrderAlreadyReceivedError extends Error {
    name = 'PurchaseOrderAlreadyReceivedError';
    constructor() {
        super('Purchase order has already been received');
    }
}
exports.PurchaseOrderAlreadyReceivedError = PurchaseOrderAlreadyReceivedError;
class EmptyPurchaseOrderError extends Error {
    name = 'EmptyPurchaseOrderError';
    constructor() {
        super('Purchase order must have at least one item');
    }
}
exports.EmptyPurchaseOrderError = EmptyPurchaseOrderError;
//# sourceMappingURL=PurchaseOrderExceptions.js.map