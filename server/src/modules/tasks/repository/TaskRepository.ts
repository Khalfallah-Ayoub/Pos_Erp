import { PrismaClient, TaskStatus } from '@prisma/client';
import { ITaskRepository, ICreateTaskData, ITaskQueryOptions, ITask, ITaskStatusHistory } from '../interfaces';
import { TaskNotFoundError } from '../errors';

/**
 * Task Repository
 * Handles all database operations for tasks
 */
export class TaskRepository implements ITaskRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Create a new task
   */
  async create(data: ICreateTaskData): Promise<ITask> {
    const task = await this.prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        type: data.type,
        priority: data.priority || ('NORMAL' as const),
        status: 'PENDING' as const,
        createdById: data.createdById,
        customerId: data.customerId,
        deliveryAddress: data.deliveryAddress,
        latitude: data.latitude ? data.latitude : null,
        longitude: data.longitude ? data.longitude : null,
        locationNote: data.locationNote,
        paymentMethod: data.paymentMethod,
        amountToCollect: data.amountToCollect,
        scheduledAt: data.scheduledAt,
        notes: data.notes,
        isSynced: true,
      },
      include: {
        createdBy: true,
        customer: true,
      },
    });

    return this.mapToTask(task);
  }

  /**
   * Find task by ID
   */
  async findById(id: string): Promise<ITask | null> {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        createdBy: true,
        assignedTo: true,
        customer: true,
        statusHistory: {
          orderBy: { createdAt: 'desc' as const },
        },
      },
    });

    return task ? this.mapToTask(task) : null;
  }

  /**
   * Find all tasks with pagination and filtering
   */
  async findAll(options?: ITaskQueryOptions): Promise<{ tasks: ITask[]; total: number }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {
      deletedAt: null,
    };

    if (options?.status) where.status = options.status;
    if (options?.type) where.type = options.type;
    if (options?.priority) where.priority = options.priority;
    if (options?.assignedToId) where.assignedToId = options.assignedToId;
    if (options?.customerId) where.customerId = options.customerId;

    const orderBy: any = {};
    const sortField = options?.sortBy || 'createdAt';
    const sortOrder = options?.sortOrder || 'desc';
    orderBy[sortField] = sortOrder;

    const [tasks, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        include: {
          createdBy: true,
          assignedTo: true,
          customer: true,
        },
        skip,
        take: limit,
        orderBy,
      }),
      this.prisma.task.count({ where }),
    ]);

    return {
      tasks: tasks.map(t => this.mapToTask(t)),
      total,
    };
  }

  /**
   * Update task
   */
  async update(id: string, data: Partial<ICreateTaskData>): Promise<ITask> {
    const task = await this.prisma.task.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        priority: data.priority,
        deliveryAddress: data.deliveryAddress,
        latitude: data.latitude !== undefined ? data.latitude : undefined,
        longitude: data.longitude !== undefined ? data.longitude : undefined,
        locationNote: data.locationNote,
        notes: data.notes,
        scheduledAt: data.scheduledAt,
      },
      include: {
        createdBy: true,
        assignedTo: true,
        customer: true,
      },
    });

    return this.mapToTask(task);
  }

  /**
   * Soft delete a task
   */
  async softDelete(id: string): Promise<void> {
    await this.prisma.task.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  /**
   * Restore a deleted task
   */
  async restore(id: string): Promise<void> {
    await this.prisma.task.update({
      where: { id },
      data: { deletedAt: null },
    });
  }

  /**
   * Find pending tasks
   */
  async findPending(limit: number = 20): Promise<ITask[]> {
    const tasks = await this.prisma.task.findMany({
      where: {
        status: { in: ['PENDING' as const, 'ASSIGNED' as const] },
        deletedAt: null,
      },
      include: {
        createdBy: true,
        customer: true,
      },
      orderBy: [
        { priority: 'desc' as const },
        { createdAt: 'asc' as const },
      ],
      take: limit,
    });

    return tasks.map(t => this.mapToTask(t));
  }

  /**
   * Find tasks by assigned user
   */
  async findByAssignedUser(userId: string, options?: ITaskQueryOptions): Promise<{ tasks: ITask[]; total: number }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {
      assignedToId: userId,
      deletedAt: null,
      status: { notIn: ['COMPLETED' as const, 'CANCELLED' as const, 'FAILED' as const] },
    };

    if (options?.status) where.status = options.status;

    const [tasks, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        include: {
          createdBy: true,
          assignedTo: true,
          customer: true,
        },
        skip,
        take: limit,
        orderBy: [
          { priority: 'desc' as const },
          { scheduledAt: 'asc' as const },
        ],
      }),
      this.prisma.task.count({ where }),
    ]);

    return {
      tasks: tasks.map(t => this.mapToTask(t)),
      total,
    };
  }

  /**
   * Find delivery tasks
   */
  async findDeliveries(options?: ITaskQueryOptions): Promise<{ tasks: ITask[]; total: number }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {
      type: 'DELIVERY' as const,
      deletedAt: null,
    };

    if (options?.status) where.status = options.status;

    const [tasks, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        include: {
          createdBy: true,
          assignedTo: true,
          customer: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' as const },
      }),
      this.prisma.task.count({ where }),
    ]);

    return {
      tasks: tasks.map(t => this.mapToTask(t)),
      total,
    };
  }

  /**
   * Find tasks by customer
   */
  async findByCustomer(customerId: string): Promise<ITask[]> {
    const tasks = await this.prisma.task.findMany({
      where: {
        customerId,
        deletedAt: null,
      },
      include: {
        createdBy: true,
        assignedTo: true,
        customer: true,
      },
      orderBy: { createdAt: 'desc' as const },
    });

    return tasks.map(t => this.mapToTask(t));
  }

  /**
   * Find tasks by status
   */
  async findByStatus(status: string, options?: ITaskQueryOptions): Promise<{ tasks: ITask[]; total: number }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const where = {
      status: status as any,
      deletedAt: null,
    };

    const [tasks, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        include: {
          createdBy: true,
          assignedTo: true,
          customer: true,
        },
        skip,
        take: limit,
      }),
      this.prisma.task.count({ where }),
    ]);

    return {
      tasks: tasks.map(t => this.mapToTask(t)),
      total,
    };
  }

  /**
   * Update task status
   */
  async updateStatus(id: string, newStatus: string): Promise<ITask> {
    const updates: any = {
      status: newStatus as any,
    };

    // Update related timestamps based on status
    if (newStatus === 'PICKED_UP') {
      updates.pickedUpAt = new Date();
    } else if (newStatus === 'COMPLETED') {
      updates.completedAt = new Date();
    }

    const task = await this.prisma.task.update({
      where: { id },
      data: updates,
      include: {
        createdBy: true,
        assignedTo: true,
        customer: true,
      },
    });

    return this.mapToTask(task);
  }

  /**
   * Update task assignment
   */
  async updateAssignment(id: string, assignedToId: string): Promise<ITask> {
    const task = await this.prisma.task.update({
      where: { id },
      data: {
        assignedToId,
      },
      include: {
        createdBy: true,
        assignedTo: true,
        customer: true,
      },
    });

    return this.mapToTask(task);
  }

  /**
   * Update pickup timestamp
   */
  async updatePickup(id: string): Promise<ITask> {
    const task = await this.prisma.task.update({
      where: { id },
      data: {
        pickedUpAt: new Date(),
      },
      include: {
        createdBy: true,
        assignedTo: true,
        customer: true,
      },
    });

    return this.mapToTask(task);
  }

  /**
   * Update completion data
   */
  async updateCompletion(id: string, completionData: any): Promise<ITask> {
    const task = await this.prisma.task.update({
      where: { id },
      data: {
        completedAt: new Date(),
        completionNote: completionData.completionNote,
        amountCollected: completionData.amountCollected,
        proofImageUrls: completionData.proofImageUrls || [],
      },
      include: {
        createdBy: true,
        assignedTo: true,
        customer: true,
      },
    });

    return this.mapToTask(task);
  }

  /**
   * Get status history for task
   */
  async getStatusHistory(taskId: string): Promise<ITaskStatusHistory[]> {
    const history = await this.prisma.taskStatusHistory.findMany({
      where: { taskId },
      orderBy: { createdAt: 'desc' as const },
    });

    return history.map(h => this.mapToStatusHistory(h));
  }

  /**
   * Add status history entry
   */
  async addStatusHistory(
    taskId: string,
    fromStatus: string | null | undefined,
    toStatus: string,
    note?: string,
    changedById?: string,
  ): Promise<ITaskStatusHistory> {
    const history = await this.prisma.taskStatusHistory.create({
      data: {
        taskId,
        fromStatus: (fromStatus as TaskStatus | null) || null,
        toStatus: toStatus as TaskStatus,
        note,
        changedById,
      },
    });

    return this.mapToStatusHistory(history);
  }

  /**
   * Count tasks
   */
  async count(where?: any): Promise<number> {
    return this.prisma.task.count({ where: { ...where, deletedAt: null } });
  }

  /**
   * Check if task exists
   */
  async exists(id: string): Promise<boolean> {
    const task = await this.prisma.task.findUnique({
      where: { id },
      select: { id: true },
    });
    return !!task;
  }

  /**
   * Map database task to ITask interface
   */
  private mapToTask(task: any): ITask {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      type: task.type,
      status: task.status,
      priority: task.priority,
      createdById: task.createdById,
      assignedToId: task.assignedToId,
      customerId: task.customerId,
      deliveryAddress: task.deliveryAddress,
      latitude: task.latitude,
      longitude: task.longitude,
      locationNote: task.locationNote,
      paymentMethod: task.paymentMethod,
      amountToCollect: task.amountToCollect,
      amountCollected: task.amountCollected,
      scheduledAt: task.scheduledAt,
      pickedUpAt: task.pickedUpAt,
      completedAt: task.completedAt,
      notes: task.notes,
      completionNote: task.completionNote,
      proofImageUrls: task.proofImageUrls || [],
      localId: task.localId,
      isSynced: task.isSynced,
      syncedAt: task.syncedAt,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      deletedAt: task.deletedAt,
    };
  }

  /**
   * Map database status history to ITaskStatusHistory interface
   */
  private mapToStatusHistory(history: any): ITaskStatusHistory {
    return {
      id: history.id,
      taskId: history.taskId,
      fromStatus: history.fromStatus,
      toStatus: history.toStatus,
      note: history.note,
      changedById: history.changedById,
      createdAt: history.createdAt,
    };
  }
}
