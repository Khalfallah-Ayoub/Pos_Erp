"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvalidScheduleDateError = exports.UnauthorizedTaskOperationError = exports.TaskAlreadyCancelledError = exports.TaskAlreadyCompletedError = exports.InvalidAmountError = exports.CustomerNotFoundError = exports.UserNotFoundError = exports.InvalidAssignmentError = exports.TaskAlreadyAssignedError = exports.InvalidStatusTransitionError = exports.TaskNotFoundError = exports.TaskError = void 0;
/**
 * Base Task Error
 */
class TaskError extends Error {
    statusCode;
    constructor(message, statusCode = 500) {
        super(message);
        this.statusCode = statusCode;
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.TaskError = TaskError;
/**
 * Task Not Found Error
 */
class TaskNotFoundError extends TaskError {
    constructor(taskId) {
        super(`Task with ID ${taskId} not found`, 404);
    }
}
exports.TaskNotFoundError = TaskNotFoundError;
/**
 * Invalid Status Transition Error
 */
class InvalidStatusTransitionError extends TaskError {
    constructor(currentStatus, attemptedStatus) {
        super(`Cannot transition from ${currentStatus} to ${attemptedStatus}. Invalid status transition.`, 422);
    }
}
exports.InvalidStatusTransitionError = InvalidStatusTransitionError;
/**
 * Task Already Assigned Error
 */
class TaskAlreadyAssignedError extends TaskError {
    constructor(taskId) {
        super(`Task ${taskId} is already assigned to a user`, 409);
    }
}
exports.TaskAlreadyAssignedError = TaskAlreadyAssignedError;
/**
 * Invalid Assignment Error
 */
class InvalidAssignmentError extends TaskError {
    constructor(message) {
        super(message, 422);
    }
}
exports.InvalidAssignmentError = InvalidAssignmentError;
/**
 * User Not Found Error
 */
class UserNotFoundError extends TaskError {
    constructor(userId) {
        super(`User with ID ${userId} not found`, 404);
    }
}
exports.UserNotFoundError = UserNotFoundError;
/**
 * Customer Not Found Error
 */
class CustomerNotFoundError extends TaskError {
    constructor(customerId) {
        super(`Customer with ID ${customerId} not found`, 404);
    }
}
exports.CustomerNotFoundError = CustomerNotFoundError;
/**
 * Invalid Amount Error
 */
class InvalidAmountError extends TaskError {
    constructor(message) {
        super(message, 422);
    }
}
exports.InvalidAmountError = InvalidAmountError;
/**
 * Task Already Completed Error
 */
class TaskAlreadyCompletedError extends TaskError {
    constructor(taskId) {
        super(`Task ${taskId} is already completed and cannot be modified`, 409);
    }
}
exports.TaskAlreadyCompletedError = TaskAlreadyCompletedError;
/**
 * Task Already Cancelled Error
 */
class TaskAlreadyCancelledError extends TaskError {
    constructor(taskId) {
        super(`Task ${taskId} is already cancelled and cannot be modified`, 409);
    }
}
exports.TaskAlreadyCancelledError = TaskAlreadyCancelledError;
/**
 * Unauthorized Task Operation Error
 */
class UnauthorizedTaskOperationError extends TaskError {
    constructor(operation) {
        super(`Unauthorized to perform ${operation} operation`, 403);
    }
}
exports.UnauthorizedTaskOperationError = UnauthorizedTaskOperationError;
/**
 * Invalid Schedule Date Error
 */
class InvalidScheduleDateError extends TaskError {
    constructor(message = 'Scheduled date must be in the future') {
        super(message, 422);
    }
}
exports.InvalidScheduleDateError = InvalidScheduleDateError;
//# sourceMappingURL=index.js.map