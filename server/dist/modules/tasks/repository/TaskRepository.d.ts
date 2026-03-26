import { PrismaClient } from '@prisma/client';
import { ITaskRepository, ICreateTaskData, ITaskQueryOptions, ITask, ITaskStatusHistory } from '../interfaces';
/**
 * Task Repository
 * Handles all database operations for tasks
 */
export declare class TaskRepository implements ITaskRepository {
    private readonly prisma;
    constructor(prisma: PrismaClient);
    /**
     * Create a new task
     */
    create(data: ICreateTaskData): Promise<ITask>;
    /**
     * Find task by ID
     */
    findById(id: string): Promise<ITask | null>;
    /**
     * Find all tasks with pagination and filtering
     */
    findAll(options?: ITaskQueryOptions): Promise<{
        tasks: ITask[];
        total: number;
    }>;
    /**
     * Update task
     */
    update(id: string, data: Partial<ICreateTaskData>): Promise<ITask>;
    /**
     * Soft delete a task
     */
    softDelete(id: string): Promise<void>;
    /**
     * Restore a deleted task
     */
    restore(id: string): Promise<void>;
    /**
     * Find pending tasks
     */
    findPending(limit?: number): Promise<ITask[]>;
    /**
     * Find tasks by assigned user
     */
    findByAssignedUser(userId: string, options?: ITaskQueryOptions): Promise<{
        tasks: ITask[];
        total: number;
    }>;
    /**
     * Find delivery tasks
     */
    findDeliveries(options?: ITaskQueryOptions): Promise<{
        tasks: ITask[];
        total: number;
    }>;
    /**
     * Find tasks by customer
     */
    findByCustomer(customerId: string): Promise<ITask[]>;
    /**
     * Find tasks by status
     */
    findByStatus(status: string, options?: ITaskQueryOptions): Promise<{
        tasks: ITask[];
        total: number;
    }>;
    /**
     * Update task status
     */
    updateStatus(id: string, newStatus: string): Promise<ITask>;
    /**
     * Update task assignment
     */
    updateAssignment(id: string, assignedToId: string): Promise<ITask>;
    /**
     * Update pickup timestamp
     */
    updatePickup(id: string): Promise<ITask>;
    /**
     * Update completion data
     */
    updateCompletion(id: string, completionData: any): Promise<ITask>;
    /**
     * Get status history for task
     */
    getStatusHistory(taskId: string): Promise<ITaskStatusHistory[]>;
    /**
     * Add status history entry
     */
    addStatusHistory(taskId: string, fromStatus: string | null | undefined, toStatus: string, note?: string, changedById?: string): Promise<ITaskStatusHistory>;
    /**
     * Count tasks
     */
    count(where?: any): Promise<number>;
    /**
     * Check if task exists
     */
    exists(id: string): Promise<boolean>;
    /**
     * Map database task to ITask interface
     */
    private mapToTask;
    /**
     * Map database status history to ITaskStatusHistory interface
     */
    private mapToStatusHistory;
}
//# sourceMappingURL=TaskRepository.d.ts.map