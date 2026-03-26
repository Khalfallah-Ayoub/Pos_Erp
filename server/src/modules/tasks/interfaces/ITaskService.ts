import { ITask, ICreateTaskData, IUpdateTaskData, ITaskQueryOptions, ICompleteTaskData, ITaskStatusHistory, IStatusTransitionResult } from './ITask';

/**
 * Task Service Interface
 * Defines the contract for task business logic
 */
export interface ITaskService {
  // CRUD Operations
  createTask(data: ICreateTaskData): Promise<ITask>;
  getTaskById(id: string): Promise<ITask>;
  getAllTasks(options?: ITaskQueryOptions): Promise<{ tasks: ITask[]; total: number }>;
  updateTask(id: string, data: IUpdateTaskData): Promise<ITask>;
  deleteTask(id: string): Promise<void>;

  // Query Methods
  getPendingTasks(limit?: number): Promise<ITask[]>;
  getTasksByAssignedUser(userId: string, options?: ITaskQueryOptions): Promise<ITask[]>;
  getDeliveryTasks(options?: ITaskQueryOptions): Promise<ITask[]>;
  getTasksByCustomer(customerId: string): Promise<ITask[]>;

  // Status Management
  assignTask(taskId: string, assignedToId: string, note?: string): Promise<ITask>;
  pickUpTask(taskId: string, note?: string): Promise<ITask>;
  startTask(taskId: string, note?: string, location?: { latitude: number; longitude: number }): Promise<ITask>;
  completeTask(taskId: string, data: ICompleteTaskData): Promise<ITask>;
  failTask(taskId: string, reason?: string): Promise<ITask>;
  cancelTask(taskId: string, reason?: string): Promise<ITask>;

  // Status History
  getStatusHistory(taskId: string): Promise<ITaskStatusHistory[]>;

  // Utilities
  validateStatusTransition(currentStatus: string, newStatus: string): boolean;
}
