import { z } from 'zod';

/**
 * Create Task Validation Schema
 */
export const createTaskSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().max(500).optional(),
  type: z.enum(['DELIVERY', 'STORE_TASK', 'GENERAL']),
  priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT']).default('NORMAL'),

  // For deliveries
  customerId: z.string().uuid().optional(),
  deliveryAddress: z.string().max(500).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  locationNote: z.string().max(200).optional(),

  // Payment
  paymentMethod: z.enum(['CASH', 'DEFERRED', 'MIXED', 'CARD', 'TRANSFER']).optional(),
  amountToCollect: z.number().positive().optional(),

  // Timing
  scheduledAt: z.string().datetime().optional().transform(val => val ? new Date(val) : undefined),
  notes: z.string().max(500).optional(),
});

export type CreateTaskDto = z.infer<typeof createTaskSchema>;

/**
 * Update Task Validation Schema
 */
export const updateTaskSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().max(500).optional(),
  priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT']).optional(),
  deliveryAddress: z.string().max(500).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  locationNote: z.string().max(200).optional(),
  notes: z.string().max(500).optional(),
  scheduledAt: z.string().datetime().optional().transform(val => val ? new Date(val) : undefined),
});

export type UpdateTaskDto = z.infer<typeof updateTaskSchema>;

/**
 * Assign Task Validation Schema
 */
export const assignTaskSchema = z.object({
  assignedToId: z.string().uuid('Invalid user ID'),
  note: z.string().max(500).optional(),
});

export type AssignTaskDto = z.infer<typeof assignTaskSchema>;

/**
 * Pick Up Task Validation Schema
 */
export const pickUpTaskSchema = z.object({
  note: z.string().max(500).optional(),
});

export type PickUpTaskDto = z.infer<typeof pickUpTaskSchema>;

/**
 * Start Task Validation Schema
 */
export const startTaskSchema = z.object({
  note: z.string().max(500).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

export type StartTaskDto = z.infer<typeof startTaskSchema>;

/**
 * Complete Task Validation Schema
 */
export const completeTaskSchema = z.object({
  completionNote: z.string().max(500).optional(),
  amountCollected: z.number().nonnegative().optional(),
  proofImageUrls: z.array(z.string().url()).optional(),
});

export type CompleteTaskDto = z.infer<typeof completeTaskSchema>;

/**
 * Cancel Task Validation Schema
 */
export const cancelTaskSchema = z.object({
  reason: z.string().max(500).optional(),
});

export type CancelTaskDto = z.infer<typeof cancelTaskSchema>;

/**
 * Fail Task Validation Schema
 */
export const failTaskSchema = z.object({
  reason: z.string().max(500).optional(),
});

export type FailTaskDto = z.infer<typeof failTaskSchema>;

/**
 * Query Tasks Validation Schema
 */
export const queryTasksSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
  status: z.string().optional(),
  type: z.string().optional(),
  priority: z.string().optional(),
  assignedToId: z.string().uuid().optional(),
  customerId: z.string().uuid().optional(),
  sortBy: z.enum(['createdAt', 'scheduledAt', 'priority']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type QueryTasksDto = z.infer<typeof queryTasksSchema>;
