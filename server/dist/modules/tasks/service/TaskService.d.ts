import { PrismaClient } from '@prisma/client';
import { ITaskService, ITaskRepository, ITask, ICreateTaskData, IUpdateTaskData, ITaskQueryOptions, ICompleteTaskData, ITaskStatusHistory } from '../interfaces';
import { INotificationService } from '../../notifications/interfaces';
import { UserRepository } from '../../auth/repository';
/**
 * Task Service
 * Business logic for task management
 */
export declare class TaskService implements ITaskService {
    private readonly taskRepository;
    private readonly prisma;
    private readonly notificationService?;
    private readonly userRepository?;
    constructor(taskRepository: ITaskRepository, prisma: PrismaClient, notificationService?: INotificationService | undefined, userRepository?: UserRepository | undefined);
    /**
     * Create a new task
     */
    createTask(data: ICreateTaskData): Promise<ITask>;
    /**
     * Get task by ID
     */
    getTaskById(id: string): Promise<ITask>;
    /**
     * Get all tasks with pagination and filtering
     */
    getAllTasks(options?: ITaskQueryOptions): Promise<{
        tasks: ITask[];
        total: number;
    }>;
    /**
     * Update task
     */
    updateTask(id: string, data: IUpdateTaskData): Promise<ITask>;
    /**
     * Delete task (soft delete)
     */
    deleteTask(id: string): Promise<void>;
    /**
     * Get pending tasks
     */
    getPendingTasks(limit?: number): Promise<ITask[]>;
    /**
     * Get tasks by assigned user
     */
    getTasksByAssignedUser(userId: string, options?: ITaskQueryOptions): Promise<ITask[]>;
    /**
     * Get delivery tasks
     */
    getDeliveryTasks(options?: ITaskQueryOptions): Promise<ITask[]>;
    /**
     * Get tasks by customer
     */
    getTasksByCustomer(customerId: string): Promise<ITask[]>;
    /**
     * Assign task to user
     */
    assignTask(taskId: string, assignedToId: string, note?: string): Promise<ITask>;
    /**
     * Pick up task
     */
    pickUpTask(taskId: string, note?: string): Promise<ITask>;
    /**
     * Start task (begin execution)
     */
    startTask(taskId: string, note?: string, location?: {
        latitude: number;
        longitude: number;
    }): Promise<ITask>;
    /**
     * Complete task
     */
    completeTask(taskId: string, data: ICompleteTaskData): Promise<ITask>;
    /**
     * Fail task
     */
    failTask(taskId: string, reason?: string): Promise<ITask>;
    /**
     * Cancel task
     */
    cancelTask(taskId: string, reason?: string): Promise<ITask>;
    /**
     * Get status history for task
     */
    getStatusHistory(taskId: string): Promise<ITaskStatusHistory[]>;
    /**
     * Validate status transition
     * Returns true if transition is allowed
     */
    validateStatusTransition(currentStatus: string, newStatus: string): boolean;
}
//# sourceMappingURL=TaskService.d.ts.map