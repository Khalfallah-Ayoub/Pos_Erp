/**
 * Purchase Order specific exceptions
 */

export class PurchaseOrderNotFoundError extends Error {
  name = 'PurchaseOrderNotFoundError';
  constructor(id: string) {
    super(`Purchase order with ID ${id} not found`);
  }
}

export class PurchaseOrderNumberAlreadyExistsError extends Error {
  name = 'PurchaseOrderNumberAlreadyExistsError';
  constructor(orderNumber: string) {
    super(`Purchase order with number ${orderNumber} already exists`);
  }
}

export class SupplierNotFoundError extends Error {
  name = 'SupplierNotFoundError';
  constructor(supplierId: string) {
    super(`Supplier with ID ${supplierId} not found`);
  }
}

export class ProductNotFoundError extends Error {
  name = 'ProductNotFoundError';
  constructor(productId: string) {
    super(`Product with ID ${productId} not found`);
  }
}

export class InvalidPurchaseOrderStatusError extends Error {
  name = 'InvalidPurchaseOrderStatusError';
  constructor(message?: string) {
    super(message || 'Invalid purchase order status');
  }
}

export class InvalidQuantityError extends Error {
  name = 'InvalidQuantityError';
  constructor(message?: string) {
    super(message || 'Invalid quantity');
  }
}

export class PurchaseOrderItemNotFoundError extends Error {
  name = 'PurchaseOrderItemNotFoundError';
  constructor(itemId: string) {
    super(`Purchase order item with ID ${itemId} not found`);
  }
}

export class PaymentAmountExceedsError extends Error {
  name = 'PaymentAmountExceedsError';
  constructor(message?: string) {
    super(message || 'Payment amount exceeds remaining amount');
  }
}

export class UserNotFoundError extends Error {
  name = 'UserNotFoundError';
  constructor(userId: string) {
    super(`User with ID ${userId} not found`);
  }
}

export class InvalidPurchaseOrderTransitionError extends Error {
  name = 'InvalidPurchaseOrderTransitionError';
  constructor(from: string, to: string) {
    super(`Cannot transition from ${from} to ${to}`);
  }
}

export class PurchaseOrderAlreadyReceivedError extends Error {
  name = 'PurchaseOrderAlreadyReceivedError';
  constructor() {
    super('Purchase order has already been received');
  }
}

export class EmptyPurchaseOrderError extends Error {
  name = 'EmptyPurchaseOrderError';
  constructor() {
    super('Purchase order must have at least one item');
  }
}
