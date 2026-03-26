import { Request, Response, NextFunction } from 'express';
import { ITaskService } from '../interfaces';
/**
 * Task Controller
 * Handles all HTTP requests for task operations
 */
export declare class TaskController {
    private readonly taskService;
    constructor(taskService: ITaskService);
    /**
     * POST /api/tasks
     * Create a new task
     */
    create: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/tasks
     * Get all tasks with pagination and filtering
     */
    getAllTasks: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/tasks/:id
     * Get single task details
     */
    getTaskById: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * PUT /api/tasks/:id
     * Update task
     */
    updateTask: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * DELETE /api/tasks/:id
     * Soft delete task
     */
    deleteTask: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/tasks/:id/assign
     * Assign task to user
     */
    assignTask: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/tasks/:id/pick-up
     * Pick up task (retrieve from store)
     */
    pickUpTask: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/tasks/:id/start
     * Start task execution
     */
    startTask: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/tasks/:id/complete
     * Complete task with optional payment collection
     */
    completeTask: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * POST /api/tasks/:id/cancel
     * Cancel task
     */
    cancelTask: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/tasks/pending
     * Get pending tasks
     */
    getPendingTasks: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/tasks/assigned-to/:userId
     * Get tasks assigned to specific user
     */
    getTasksByAssignedUser: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/tasks/delivery
     * Get delivery tasks
     */
    getDeliveryTasks: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/tasks/by-customer/:customerId
     * Get tasks by customer
     */
    getTasksByCustomer: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * GET /api/tasks/:id/status-history
     * Get task status history
     */
    getStatusHistory: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    /**
     * Convert Zod errors to ValidationException
     */
    private parseValidationErrors;
    /**
     * Error handler
     */
    private handleError;
}
//# sourceMappingURL=TaskController.d.ts.map