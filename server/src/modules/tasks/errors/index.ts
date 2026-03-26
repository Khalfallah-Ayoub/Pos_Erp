/**
 * Base Task Error
 */
export class TaskError extends Error {
  constructor(message: string, public statusCode: number = 500) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Task Not Found Error
 */
export class TaskNotFoundError extends TaskError {
  constructor(taskId: string) {
    super(`Task with ID ${taskId} not found`, 404);
  }
}

/**
 * Invalid Status Transition Error
 */
export class InvalidStatusTransitionError extends TaskError {
  constructor(currentStatus: string, attemptedStatus: string) {
    super(`Cannot transition from ${currentStatus} to ${attemptedStatus}. Invalid status transition.`, 422);
  }
}

/**
 * Task Already Assigned Error
 */
export class TaskAlreadyAssignedError extends TaskError {
  constructor(taskId: string) {
    super(`Task ${taskId} is already assigned to a user`, 409);
  }
}

/**
 * Invalid Assignment Error
 */
export class InvalidAssignmentError extends TaskError {
  constructor(message: string) {
    super(message, 422);
  }
}

/**
 * User Not Found Error
 */
export class UserNotFoundError extends TaskError {
  constructor(userId: string) {
    super(`User with ID ${userId} not found`, 404);
  }
}

/**
 * Customer Not Found Error
 */
export class CustomerNotFoundError extends TaskError {
  constructor(customerId: string) {
    super(`Customer with ID ${customerId} not found`, 404);
  }
}

/**
 * Invalid Amount Error
 */
export class InvalidAmountError extends TaskError {
  constructor(message: string) {
    super(message, 422);
  }
}

/**
 * Task Already Completed Error
 */
export class TaskAlreadyCompletedError extends TaskError {
  constructor(taskId: string) {
    super(`Task ${taskId} is already completed and cannot be modified`, 409);
  }
}

/**
 * Task Already Cancelled Error
 */
export class TaskAlreadyCancelledError extends TaskError {
  constructor(taskId: string) {
    super(`Task ${taskId} is already cancelled and cannot be modified`, 409);
  }
}

/**
 * Unauthorized Task Operation Error
 */
export class UnauthorizedTaskOperationError extends TaskError {
  constructor(operation: string) {
    super(`Unauthorized to perform ${operation} operation`, 403);
  }
}

/**
 * Invalid Schedule Date Error
 */
export class InvalidScheduleDateError extends TaskError {
  constructor(message: string = 'Scheduled date must be in the future') {
    super(message, 422);
  }
}
