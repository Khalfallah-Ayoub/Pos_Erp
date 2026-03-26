"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.queryTasksSchema = exports.failTaskSchema = exports.cancelTaskSchema = exports.completeTaskSchema = exports.startTaskSchema = exports.pickUpTaskSchema = exports.assignTaskSchema = exports.updateTaskSchema = exports.createTaskSchema = void 0;
const zod_1 = require("zod");
/**
 * Create Task Validation Schema
 */
exports.createTaskSchema = zod_1.z.object({
    title: zod_1.z.string().min(3).max(200),
    description: zod_1.z.string().max(500).optional(),
    type: zod_1.z.enum(['DELIVERY', 'STORE_TASK', 'GENERAL']),
    priority: zod_1.z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT']).default('NORMAL'),
    // For deliveries
    customerId: zod_1.z.string().uuid().optional(),
    deliveryAddress: zod_1.z.string().max(500).optional(),
    latitude: zod_1.z.number().min(-90).max(90).optional(),
    longitude: zod_1.z.number().min(-180).max(180).optional(),
    locationNote: zod_1.z.string().max(200).optional(),
    // Payment
    paymentMethod: zod_1.z.enum(['CASH', 'DEFERRED', 'MIXED', 'CARD', 'TRANSFER']).optional(),
    amountToCollect: zod_1.z.number().positive().optional(),
    // Timing
    scheduledAt: zod_1.z.string().datetime().optional().transform(val => val ? new Date(val) : undefined),
    notes: zod_1.z.string().max(500).optional(),
});
/**
 * Update Task Validation Schema
 */
exports.updateTaskSchema = zod_1.z.object({
    title: zod_1.z.string().min(3).max(200).optional(),
    description: zod_1.z.string().max(500).optional(),
    priority: zod_1.z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT']).optional(),
    deliveryAddress: zod_1.z.string().max(500).optional(),
    latitude: zod_1.z.number().min(-90).max(90).optional(),
    longitude: zod_1.z.number().min(-180).max(180).optional(),
    locationNote: zod_1.z.string().max(200).optional(),
    notes: zod_1.z.string().max(500).optional(),
    scheduledAt: zod_1.z.string().datetime().optional().transform(val => val ? new Date(val) : undefined),
});
/**
 * Assign Task Validation Schema
 */
exports.assignTaskSchema = zod_1.z.object({
    assignedToId: zod_1.z.string().uuid('Invalid user ID'),
    note: zod_1.z.string().max(500).optional(),
});
/**
 * Pick Up Task Validation Schema
 */
exports.pickUpTaskSchema = zod_1.z.object({
    note: zod_1.z.string().max(500).optional(),
});
/**
 * Start Task Validation Schema
 */
exports.startTaskSchema = zod_1.z.object({
    note: zod_1.z.string().max(500).optional(),
    latitude: zod_1.z.number().min(-90).max(90).optional(),
    longitude: zod_1.z.number().min(-180).max(180).optional(),
});
/**
 * Complete Task Validation Schema
 */
exports.completeTaskSchema = zod_1.z.object({
    completionNote: zod_1.z.string().max(500).optional(),
    amountCollected: zod_1.z.number().nonnegative().optional(),
    proofImageUrls: zod_1.z.array(zod_1.z.string().url()).optional(),
});
/**
 * Cancel Task Validation Schema
 */
exports.cancelTaskSchema = zod_1.z.object({
    reason: zod_1.z.string().max(500).optional(),
});
/**
 * Fail Task Validation Schema
 */
exports.failTaskSchema = zod_1.z.object({
    reason: zod_1.z.string().max(500).optional(),
});
/**
 * Query Tasks Validation Schema
 */
exports.queryTasksSchema = zod_1.z.object({
    page: zod_1.z.number().int().positive().default(1),
    limit: zod_1.z.number().int().positive().max(100).default(10),
    status: zod_1.z.string().optional(),
    type: zod_1.z.string().optional(),
    priority: zod_1.z.string().optional(),
    assignedToId: zod_1.z.string().uuid().optional(),
    customerId: zod_1.z.string().uuid().optional(),
    sortBy: zod_1.z.enum(['createdAt', 'scheduledAt', 'priority']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
//# sourceMappingURL=task.dto.js.map