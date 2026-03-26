/**
 * Purchase Order specific exceptions
 */
export declare class PurchaseOrderNotFoundError extends Error {
    name: string;
    constructor(id: string);
}
export declare class PurchaseOrderNumberAlreadyExistsError extends Error {
    name: string;
    constructor(orderNumber: string);
}
export declare class SupplierNotFoundError extends Error {
    name: string;
    constructor(supplierId: string);
}
export declare class ProductNotFoundError extends Error {
    name: string;
    constructor(productId: string);
}
export declare class InvalidPurchaseOrderStatusError extends Error {
    name: string;
    constructor(message?: string);
}
export declare class InvalidQuantityError extends Error {
    name: string;
    constructor(message?: string);
}
export declare class PurchaseOrderItemNotFoundError extends Error {
    name: string;
    constructor(itemId: string);
}
export declare class PaymentAmountExceedsError extends Error {
    name: string;
    constructor(message?: string);
}
export declare class UserNotFoundError extends Error {
    name: string;
    constructor(userId: string);
}
export declare class InvalidPurchaseOrderTransitionError extends Error {
    name: string;
    constructor(from: string, to: string);
}
export declare class PurchaseOrderAlreadyReceivedError extends Error {
    name: string;
    constructor();
}
export declare class EmptyPurchaseOrderError extends Error {
    name: string;
    constructor();
}
//# sourceMappingURL=PurchaseOrderExceptions.d.ts.map