import { PrismaClient } from '@prisma/client';
import {
  ITaskService,
  ITaskRepository,
  ITask,
  ICreateTaskData,
  IUpdateTaskData,
  ITaskQueryOptions,
  ICompleteTaskData,
  ITaskStatusHistory,
} from '../interfaces';
import {
  TaskNotFoundError,
  InvalidStatusTransitionError,
  TaskAlreadyAssignedError,
  InvalidAssignmentError,
  UserNotFoundError,
  CustomerNotFoundError,
  InvalidAmountError,
  TaskAlreadyCompletedError,
  TaskAlreadyCancelledError,
  InvalidScheduleDateError,
} from '../errors';
import { INotificationService } from '../../notifications/interfaces';
import { UserRepository } from '../../auth/repository';

/**
 * Task Service
 * Business logic for task management
 */
export class TaskService implements ITaskService {
  constructor(
    private readonly taskRepository: ITaskRepository,
    private readonly prisma: PrismaClient,
    private readonly notificationService?: INotificationService,
    private readonly userRepository?: UserRepository
  ) {}

  /**
   * Create a new task
   */
  async createTask(data: ICreateTaskData): Promise<ITask> {
    // Validate user exists
    const user = await this.prisma.user.findUnique({
      where: { id: data.createdById },
    });
    if (!user) {
      throw new UserNotFoundError(data.createdById);
    }

    // Validate customer exists if provided
    if (data.customerId) {
      const customer = await this.prisma.customer.findUnique({
        where: { id: data.customerId },
      });
      if (!customer) {
        throw new CustomerNotFoundError(data.customerId);
      }
    }

    // Validate scheduled date is in future
    if (data.scheduledAt && new Date(data.scheduledAt) <= new Date()) {
      throw new InvalidScheduleDateError('Scheduled date must be in the future');
    }

    const task = await this.taskRepository.create(data);

    // Create initial status history entry
    await this.taskRepository.addStatusHistory(task.id, null, 'PENDING', undefined, data.createdById);

    return task;
  }

  /**
   * Get task by ID
   */
  async getTaskById(id: string): Promise<ITask> {
    const task = await this.taskRepository.findById(id);
    if (!task || task.deletedAt) {
      throw new TaskNotFoundError(id);
    }
    return task;
  }

  /**
   * Get all tasks with pagination and filtering
   */
  async getAllTasks(options?: ITaskQueryOptions): Promise<{ tasks: ITask[]; total: number }> {
    return this.taskRepository.findAll(options);
  }

  /**
   * Update task
   */
  async updateTask(id: string, data: IUpdateTaskData): Promise<ITask> {
    const task = await this.getTaskById(id);

    // Can only update pending or assigned tasks
    if (['COMPLETED', 'CANCELLED', 'FAILED'].includes(task.status)) {
      throw new TaskAlreadyCompletedError(id);
    }

    return this.taskRepository.update(id, data as any);
  }

  /**
   * Delete task (soft delete)
   */
  async deleteTask(id: string): Promise<void> {
    const task = await this.getTaskById(id);
    await this.taskRepository.softDelete(id);
  }

  /**
   * Get pending tasks
   */
  async getPendingTasks(limit?: number): Promise<ITask[]> {
    return this.taskRepository.findPending(limit);
  }

  /**
   * Get tasks by assigned user
   */
  async getTasksByAssignedUser(userId: string, options?: ITaskQueryOptions): Promise<ITask[]> {
    const result = await this.taskRepository.findByAssignedUser(userId, options);
    return result.tasks;
  }

  /**
   * Get delivery tasks
   */
  async getDeliveryTasks(options?: ITaskQueryOptions): Promise<ITask[]> {
    const result = await this.taskRepository.findDeliveries(options);
    return result.tasks;
  }

  /**
   * Get tasks by customer
   */
  async getTasksByCustomer(customerId: string): Promise<ITask[]> {
    return this.taskRepository.findByCustomer(customerId);
  }

  /**
   * Assign task to user
   */
  async assignTask(taskId: string, assignedToId: string, note?: string): Promise<ITask> {
    const task = await this.getTaskById(taskId);

    // Validate user exists
    const user = await this.prisma.user.findUnique({
      where: { id: assignedToId },
    });
    if (!user) {
      throw new UserNotFoundError(assignedToId);
    }

    // Validate status transition
    if (!this.validateStatusTransition(task.status, 'ASSIGNED')) {
      throw new InvalidStatusTransitionError(task.status, 'ASSIGNED');
    }

    // Check if already assigned
    if (task.assignedToId && task.status === 'ASSIGNED') {
      throw new TaskAlreadyAssignedError(taskId);
    }

    // Update task
    await this.taskRepository.updateAssignment(taskId, assignedToId);
    await this.taskRepository.updateStatus(taskId, 'ASSIGNED');
    await this.taskRepository.addStatusHistory(
      taskId,
      task.status,
      'ASSIGNED',
      note || `Assigned to ${user.fullName}`,
      assignedToId,
    );

    return this.getTaskById(taskId);
  }

  /**
   * Pick up task
   */
  async pickUpTask(taskId: string, note?: string): Promise<ITask> {
    const task = await this.getTaskById(taskId);

    // Validate status transition
    if (!this.validateStatusTransition(task.status, 'PICKED_UP')) {
      throw new InvalidStatusTransitionError(task.status, 'PICKED_UP');
    }

    // Update task
    await this.taskRepository.updatePickup(taskId);
    await this.taskRepository.updateStatus(taskId, 'PICKED_UP');

    const changedById = task.assignedToId || undefined;
    await this.taskRepository.addStatusHistory(
      taskId,
      task.status,
      'PICKED_UP',
      note || 'Task picked up',
      changedById,
    );

    return this.getTaskById(taskId);
  }

  /**
   * Start task (begin execution)
   */
  async startTask(taskId: string, note?: string, location?: { latitude: number; longitude: number }): Promise<ITask> {
    const task = await this.getTaskById(taskId);

    // Validate status transition
    if (!this.validateStatusTransition(task.status, 'IN_PROGRESS')) {
      throw new InvalidStatusTransitionError(task.status, 'IN_PROGRESS');
    }

    // Update task status
    await this.taskRepository.updateStatus(taskId, 'IN_PROGRESS');

    const changedById = task.assignedToId || undefined;
    await this.taskRepository.addStatusHistory(
      taskId,
      task.status,
      'IN_PROGRESS',
      note || 'Task execution started',
      changedById,
    );

    return this.getTaskById(taskId);
  }

  /**
   * Complete task
   */
  async completeTask(taskId: string, data: ICompleteTaskData): Promise<ITask> {
    const task = await this.getTaskById(taskId);

    // Validate status transition
    if (!this.validateStatusTransition(task.status, 'COMPLETED')) {
      throw new InvalidStatusTransitionError(task.status, 'COMPLETED');
    }

    // Validate amount if providing payment
    if (data.amountCollected !== undefined) {
      if (task.amountToCollect && data.amountCollected > Number(task.amountToCollect)) {
        throw new InvalidAmountError(
          `Amount collected (${data.amountCollected}) cannot exceed amount to collect (${task.amountToCollect})`,
        );
      }
    }

    // Update task
    await this.taskRepository.updateCompletion(taskId, {
      completionNote: data.completionNote,
      amountCollected: data.amountCollected,
      proofImageUrls: data.proofImageUrls,
    });
    await this.taskRepository.updateStatus(taskId, 'COMPLETED');

    const changedById = task.assignedToId || undefined;
    await this.taskRepository.addStatusHistory(
      taskId,
      task.status,
      'COMPLETED',
      data.completionNote || 'Task completed successfully',
      changedById,
    );

    // If this is a deferred payment task, create debt record
    if (data.amountCollected !== undefined && task.paymentMethod === 'DEFERRED') {
      const remainingAmount = Number(task.amountToCollect || 0) - data.amountCollected;
      if (remainingAmount > 0 && task.customerId) {
        // This would trigger debt creation in real implementation
        // For now, just log
      }
    }

    // Send notification to admins (fire-and-forget)
    if (this.notificationService && this.userRepository) {
      setImmediate(async () => {
        try {
          const admins = await this.userRepository!.findByRole('ADMIN');
          const taskType = task.type === 'DELIVERY' ? 'توصيل' : task.type === 'STORE_TASK' ? 'مهمة متجر' : 'مهمة عام';

          for (const admin of admins) {
            await this.notificationService!.createAndSend({
              userId: admin.id,
              type: task.type === 'DELIVERY' ? 'DELIVERY_COMPLETED' : 'TASK_COMPLETED',
              title: `✅ ${task.type === 'DELIVERY' ? '📦 توصيل انتهى' : '✅ مهمة اكتملت'}`,
              body: `${task.title} - ${taskType}`,
              data: {
                taskId,
                type: task.type,
                title: task.title,
                assignedTo: task.assignedToId,
              },
            });
          }
        } catch (error) {
          console.error('Failed to send task completion notification:', error);
        }
      });
    }

    return this.getTaskById(taskId);
  }

  /**
   * Fail task
   */
  async failTask(taskId: string, reason?: string): Promise<ITask> {
    const task = await this.getTaskById(taskId);

    // Can only fail in-progress tasks
    if (task.status !== 'IN_PROGRESS') {
      throw new InvalidStatusTransitionError(task.status, 'FAILED');
    }

    // Update task
    await this.taskRepository.updateStatus(taskId, 'FAILED');

    const changedById = task.assignedToId || undefined;
    await this.taskRepository.addStatusHistory(
      taskId,
      task.status,
      'FAILED',
      reason || 'Task failed',
      changedById,
    );

    return this.getTaskById(taskId);
  }

  /**
   * Cancel task
   */
  async cancelTask(taskId: string, reason?: string): Promise<ITask> {
    const task = await this.getTaskById(taskId);

    // Cannot cancel completed, already cancelled, or failed tasks
    if (['COMPLETED', 'CANCELLED', 'FAILED'].includes(task.status)) {
      throw new TaskAlreadyCancelledError(taskId);
    }

    // Update task
    await this.taskRepository.updateStatus(taskId, 'CANCELLED');
    await this.taskRepository.addStatusHistory(
      taskId,
      task.status,
      'CANCELLED',
      reason || 'Task cancelled',
      undefined,
    );

    return this.getTaskById(taskId);
  }

  /**
   * Get status history for task
   */
  async getStatusHistory(taskId: string): Promise<ITaskStatusHistory[]> {
    // Verify task exists
    await this.getTaskById(taskId);
    return this.taskRepository.getStatusHistory(taskId);
  }

  /**
   * Validate status transition
   * Returns true if transition is allowed
   */
  validateStatusTransition(currentStatus: string, newStatus: string): boolean {
    const validTransitions: Record<string, string[]> = {
      PENDING: ['ASSIGNED', 'CANCELLED'],
      ASSIGNED: ['PICKED_UP', 'CANCELLED'],
      PICKED_UP: ['IN_PROGRESS', 'CANCELLED'],
      IN_PROGRESS: ['COMPLETED', 'FAILED', 'CANCELLED'],
      COMPLETED: [], // Immutable
      CANCELLED: [], // Immutable
      FAILED: [], // Immutable
    };

    return validTransitions[currentStatus]?.includes(newStatus) || false;
  }
}
