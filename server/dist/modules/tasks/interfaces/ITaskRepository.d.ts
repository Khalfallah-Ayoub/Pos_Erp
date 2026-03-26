import { ITask, ICreateTaskData, ITaskQueryOptions, ITaskStatusHistory } from './ITask';
/**
 * Task Repository Interface
 * Defines data access methods for tasks
 */
export interface ITaskRepository {
    create(data: ICreateTaskData): Promise<ITask>;
    findById(id: string): Promise<ITask | null>;
    findAll(options?: ITaskQueryOptions): Promise<{
        tasks: ITask[];
        total: number;
    }>;
    update(id: string, data: Partial<ICreateTaskData>): Promise<ITask>;
    softDelete(id: string): Promise<void>;
    restore(id: string): Promise<void>;
    findPending(limit?: number): Promise<ITask[]>;
    findByAssignedUser(userId: string, options?: ITaskQueryOptions): Promise<{
        tasks: ITask[];
        total: number;
    }>;
    findDeliveries(options?: ITaskQueryOptions): Promise<{
        tasks: ITask[];
        total: number;
    }>;
    findByCustomer(customerId: string): Promise<ITask[]>;
    findByStatus(status: string, options?: ITaskQueryOptions): Promise<{
        tasks: ITask[];
        total: number;
    }>;
    updateStatus(id: string, newStatus: string): Promise<ITask>;
    updateAssignment(id: string, assignedToId: string): Promise<ITask>;
    updatePickup(id: string): Promise<ITask>;
    updateCompletion(id: string, completionData: any): Promise<ITask>;
    getStatusHistory(taskId: string): Promise<ITaskStatusHistory[]>;
    addStatusHistory(taskId: string, fromStatus: string | null, toStatus: string, note?: string, changedById?: string): Promise<ITaskStatusHistory>;
    count(where?: any): Promise<number>;
    exists(id: string): Promise<boolean>;
}
/**
 * Task Status History Repository Interface
 */
export interface ITaskStatusHistoryRepository {
    create(taskId: string, fromStatus: string | null, toStatus: string, note?: string, changedById?: string): Promise<ITaskStatusHistory>;
    findByTaskId(taskId: string): Promise<ITaskStatusHistory[]>;
    findById(id: string): Promise<ITaskStatusHistory | null>;
    count(taskId: string): Promise<number>;
}
//# sourceMappingURL=ITaskRepository.d.ts.map