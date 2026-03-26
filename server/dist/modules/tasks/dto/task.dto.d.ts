import { z } from 'zod';
/**
 * Create Task Validation Schema
 */
export declare const createTaskSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    type: z.ZodEnum<["DELIVERY", "STORE_TASK", "GENERAL"]>;
    priority: z.ZodDefault<z.ZodEnum<["LOW", "NORMAL", "HIGH", "URGENT"]>>;
    customerId: z.ZodOptional<z.ZodString>;
    deliveryAddress: z.ZodOptional<z.ZodString>;
    latitude: z.ZodOptional<z.ZodNumber>;
    longitude: z.ZodOptional<z.ZodNumber>;
    locationNote: z.ZodOptional<z.ZodString>;
    paymentMethod: z.ZodOptional<z.ZodEnum<["CASH", "DEFERRED", "MIXED", "CARD", "TRANSFER"]>>;
    amountToCollect: z.ZodOptional<z.ZodNumber>;
    scheduledAt: z.ZodEffects<z.ZodOptional<z.ZodString>, Date | undefined, string | undefined>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    type: "DELIVERY" | "STORE_TASK" | "GENERAL";
    title: string;
    priority: "NORMAL" | "LOW" | "HIGH" | "URGENT";
    notes?: string | undefined;
    description?: string | undefined;
    customerId?: string | undefined;
    paymentMethod?: "TRANSFER" | "CASH" | "DEFERRED" | "MIXED" | "CARD" | undefined;
    deliveryAddress?: string | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    locationNote?: string | undefined;
    amountToCollect?: number | undefined;
    scheduledAt?: Date | undefined;
}, {
    type: "DELIVERY" | "STORE_TASK" | "GENERAL";
    title: string;
    notes?: string | undefined;
    description?: string | undefined;
    customerId?: string | undefined;
    paymentMethod?: "TRANSFER" | "CASH" | "DEFERRED" | "MIXED" | "CARD" | undefined;
    priority?: "NORMAL" | "LOW" | "HIGH" | "URGENT" | undefined;
    deliveryAddress?: string | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    locationNote?: string | undefined;
    amountToCollect?: number | undefined;
    scheduledAt?: string | undefined;
}>;
export type CreateTaskDto = z.infer<typeof createTaskSchema>;
/**
 * Update Task Validation Schema
 */
export declare const updateTaskSchema: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    priority: z.ZodOptional<z.ZodEnum<["LOW", "NORMAL", "HIGH", "URGENT"]>>;
    deliveryAddress: z.ZodOptional<z.ZodString>;
    latitude: z.ZodOptional<z.ZodNumber>;
    longitude: z.ZodOptional<z.ZodNumber>;
    locationNote: z.ZodOptional<z.ZodString>;
    notes: z.ZodOptional<z.ZodString>;
    scheduledAt: z.ZodEffects<z.ZodOptional<z.ZodString>, Date | undefined, string | undefined>;
}, "strip", z.ZodTypeAny, {
    notes?: string | undefined;
    description?: string | undefined;
    title?: string | undefined;
    priority?: "NORMAL" | "LOW" | "HIGH" | "URGENT" | undefined;
    deliveryAddress?: string | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    locationNote?: string | undefined;
    scheduledAt?: Date | undefined;
}, {
    notes?: string | undefined;
    description?: string | undefined;
    title?: string | undefined;
    priority?: "NORMAL" | "LOW" | "HIGH" | "URGENT" | undefined;
    deliveryAddress?: string | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
    locationNote?: string | undefined;
    scheduledAt?: string | undefined;
}>;
export type UpdateTaskDto = z.infer<typeof updateTaskSchema>;
/**
 * Assign Task Validation Schema
 */
export declare const assignTaskSchema: z.ZodObject<{
    assignedToId: z.ZodString;
    note: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    assignedToId: string;
    note?: string | undefined;
}, {
    assignedToId: string;
    note?: string | undefined;
}>;
export type AssignTaskDto = z.infer<typeof assignTaskSchema>;
/**
 * Pick Up Task Validation Schema
 */
export declare const pickUpTaskSchema: z.ZodObject<{
    note: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    note?: string | undefined;
}, {
    note?: string | undefined;
}>;
export type PickUpTaskDto = z.infer<typeof pickUpTaskSchema>;
/**
 * Start Task Validation Schema
 */
export declare const startTaskSchema: z.ZodObject<{
    note: z.ZodOptional<z.ZodString>;
    latitude: z.ZodOptional<z.ZodNumber>;
    longitude: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    latitude?: number | undefined;
    longitude?: number | undefined;
    note?: string | undefined;
}, {
    latitude?: number | undefined;
    longitude?: number | undefined;
    note?: string | undefined;
}>;
export type StartTaskDto = z.infer<typeof startTaskSchema>;
/**
 * Complete Task Validation Schema
 */
export declare const completeTaskSchema: z.ZodObject<{
    completionNote: z.ZodOptional<z.ZodString>;
    amountCollected: z.ZodOptional<z.ZodNumber>;
    proofImageUrls: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    amountCollected?: number | undefined;
    completionNote?: string | undefined;
    proofImageUrls?: string[] | undefined;
}, {
    amountCollected?: number | undefined;
    completionNote?: string | undefined;
    proofImageUrls?: string[] | undefined;
}>;
export type CompleteTaskDto = z.infer<typeof completeTaskSchema>;
/**
 * Cancel Task Validation Schema
 */
export declare const cancelTaskSchema: z.ZodObject<{
    reason: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    reason?: string | undefined;
}, {
    reason?: string | undefined;
}>;
export type CancelTaskDto = z.infer<typeof cancelTaskSchema>;
/**
 * Fail Task Validation Schema
 */
export declare const failTaskSchema: z.ZodObject<{
    reason: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    reason?: string | undefined;
}, {
    reason?: string | undefined;
}>;
export type FailTaskDto = z.infer<typeof failTaskSchema>;
/**
 * Query Tasks Validation Schema
 */
export declare const queryTasksSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    status: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodString>;
    priority: z.ZodOptional<z.ZodString>;
    assignedToId: z.ZodOptional<z.ZodString>;
    customerId: z.ZodOptional<z.ZodString>;
    sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "scheduledAt", "priority"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    sortBy: "createdAt" | "priority" | "scheduledAt";
    sortOrder: "asc" | "desc";
    status?: string | undefined;
    type?: string | undefined;
    customerId?: string | undefined;
    priority?: string | undefined;
    assignedToId?: string | undefined;
}, {
    status?: string | undefined;
    type?: string | undefined;
    page?: number | undefined;
    limit?: number | undefined;
    sortBy?: "createdAt" | "priority" | "scheduledAt" | undefined;
    sortOrder?: "asc" | "desc" | undefined;
    customerId?: string | undefined;
    priority?: string | undefined;
    assignedToId?: string | undefined;
}>;
export type QueryTasksDto = z.infer<typeof queryTasksSchema>;
//# sourceMappingURL=task.dto.d.ts.map