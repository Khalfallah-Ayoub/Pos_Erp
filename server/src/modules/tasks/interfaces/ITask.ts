import { Decimal } from '@prisma/client/runtime/library';

/**
 * Task Entity Interface
 * Represents a task/delivery with all its properties
 */
export interface ITask {
  // Basic Info
  id: string;
  title: string;
  description?: string | null;
  type: 'DELIVERY' | 'STORE_TASK' | 'GENERAL';
  status: 'PENDING' | 'ASSIGNED' | 'PICKED_UP' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'FAILED';
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

  // Actors
  createdById: string;
  assignedToId?: string | null;
  customerId?: string | null;

  // Location (for delivery)
  deliveryAddress?: string | null;
  latitude?: Decimal | null;
  longitude?: Decimal | null;
  locationNote?: string | null;

  // Payment (Cash on Delivery)
  paymentMethod?: 'CASH' | 'DEFERRED' | 'MIXED' | 'CARD' | 'TRANSFER' | null;
  amountToCollect?: Decimal | null;
  amountCollected?: Decimal | null;

  // Timestamps
  scheduledAt?: Date | null;
  pickedUpAt?: Date | null;
  completedAt?: Date | null;

  // Notes & Completion
  notes?: string | null;
  completionNote?: string | null;
  proofImageUrls: string[];

  // Offline Sync
  localId?: string | null;
  isSynced: boolean;
  syncedAt?: Date | null;

  // Audit
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}

/**
 * Create Task DTO
 */
export interface ICreateTaskData {
  title: string;
  description?: string;
  type: 'DELIVERY' | 'STORE_TASK' | 'GENERAL';
  priority?: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

  // For deliveries
  customerId?: string;
  deliveryAddress?: string;
  latitude?: number;
  longitude?: number;
  locationNote?: string;

  // Payment
  paymentMethod?: 'CASH' | 'DEFERRED' | 'MIXED' | 'CARD' | 'TRANSFER';
  amountToCollect?: number;

  // Timing
  scheduledAt?: Date;
  notes?: string;

  // User creating the task
  createdById: string;
}

/**
 * Update Task DTO
 */
export interface IUpdateTaskData {
  title?: string;
  description?: string;
  priority?: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  deliveryAddress?: string;
  latitude?: number;
  longitude?: number;
  locationNote?: string;
  notes?: string;
  scheduledAt?: Date;
}

/**
 * Task Status History Entry
 */
export interface ITaskStatusHistory {
  id: string;
  taskId: string;
  fromStatus?: 'PENDING' | 'ASSIGNED' | 'PICKED_UP' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'FAILED' | null;
  toStatus: 'PENDING' | 'ASSIGNED' | 'PICKED_UP' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'FAILED';
  note?: string | null;
  changedById?: string | null;
  createdAt: Date;
}

/**
 * Query Options for tasks
 */
export interface ITaskQueryOptions {
  page?: number;
  limit?: number;
  status?: string;
  type?: string;
  priority?: string;
  assignedToId?: string;
  customerId?: string;
  sortBy?: 'createdAt' | 'scheduledAt' | 'priority';
  sortOrder?: 'asc' | 'desc';
}

/**
 * Task Completion Data
 */
export interface ICompleteTaskData {
  completionNote?: string;
  amountCollected?: number;
  proofImageUrls?: string[];
}

/**
 * Status Transition Result
 */
export interface IStatusTransitionResult {
  success: boolean;
  message: string;
  task: ITask;
}
