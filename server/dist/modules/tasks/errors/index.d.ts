/**
 * Base Task Error
 */
export declare class TaskError extends Error {
    statusCode: number;
    constructor(message: string, statusCode?: number);
}
/**
 * Task Not Found Error
 */
export declare class TaskNotFoundError extends TaskError {
    constructor(taskId: string);
}
/**
 * Invalid Status Transition Error
 */
export declare class InvalidStatusTransitionError extends TaskError {
    constructor(currentStatus: string, attemptedStatus: string);
}
/**
 * Task Already Assigned Error
 */
export declare class TaskAlreadyAssignedError extends TaskError {
    constructor(taskId: string);
}
/**
 * Invalid Assignment Error
 */
export declare class InvalidAssignmentError extends TaskError {
    constructor(message: string);
}
/**
 * User Not Found Error
 */
export declare class UserNotFoundError extends TaskError {
    constructor(userId: string);
}
/**
 * Customer Not Found Error
 */
export declare class CustomerNotFoundError extends TaskError {
    constructor(customerId: string);
}
/**
 * Invalid Amount Error
 */
export declare class InvalidAmountError extends TaskError {
    constructor(message: string);
}
/**
 * Task Already Completed Error
 */
export declare class TaskAlreadyCompletedError extends TaskError {
    constructor(taskId: string);
}
/**
 * Task Already Cancelled Error
 */
export declare class TaskAlreadyCancelledError extends TaskError {
    constructor(taskId: string);
}
/**
 * Unauthorized Task Operation Error
 */
export declare class UnauthorizedTaskOperationError extends TaskError {
    constructor(operation: string);
}
/**
 * Invalid Schedule Date Error
 */
export declare class InvalidScheduleDateError extends TaskError {
    constructor(message?: string);
}
//# sourceMappingURL=index.d.ts.map