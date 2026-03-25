import { z } from 'zod';

// Create Return Schema
export const createReturnSchema = z.object({
  saleId: z.string().uuid('Sale ID must be a valid UUID'),
  reason: z.string().min(3).max(500).optional(),
  items: z.array(z.object({
    saleItemId: z.string().uuid().optional(),
    productId: z.string().uuid('Product ID must be a valid UUID'),
    quantity: z.number().int().positive('Quantity must be positive'),
    unitRefund: z.number().positive('Unit refund must be positive'),
    unitCostAtReturn: z.number().nonnegative('Unit cost must be non-negative'),
  })).nonempty('At least one item is required'),
  discountAmount: z.number().nonnegative('Discount must be non-negative').optional().default(0),
  restockToInventory: z.boolean().optional().default(true),
  notes: z.string().max(500).optional(),
});

export type CreateReturnDto = z.infer<typeof createReturnSchema>;

// Update Return Schema
export const updateReturnSchema = z.object({
  reason: z.string().min(3).max(500).optional(),
  notes: z.string().max(500).optional(),
});

export type UpdateReturnDto = z.infer<typeof updateReturnSchema>;

// Approve Return Schema
export const approveReturnSchema = z.object({
  refundMethod: z.enum(['CASH', 'STORE_CREDIT', 'EXCHANGE', 'TRANSFER']),
  processedById: z.string().uuid('User ID must be a valid UUID'),
  notes: z.string().max(500).optional(),
});

export type ApproveReturnDto = z.infer<typeof approveReturnSchema>;

// Reject Return Schema
export const rejectReturnSchema = z.object({
  reason: z.string().min(5).max(500),
});

export type RejectReturnDto = z.infer<typeof rejectReturnSchema>;

// Process Refund Schema
export const processRefundSchema = z.object({
  refundMethod: z.enum(['CASH', 'STORE_CREDIT', 'EXCHANGE', 'TRANSFER']),
});

export type ProcessRefundDto = z.infer<typeof processRefundSchema>;

// Query Options
export const returnQuerySchema = z.object({
  page: z.union([z.string(), z.number()]).transform(val => parseInt(val as string, 10)).optional().default(1),
  limit: z.union([z.string(), z.number()]).transform(val => parseInt(val as string, 10)).optional().default(10),
  status: z.string().optional(),
  customerId: z.string().uuid().optional(),
  saleId: z.string().uuid().optional(),
  sortBy: z.enum(['createdAt', 'totalRefund', 'returnNumber']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  startDate: z.string().or(z.date()).optional(),
  endDate: z.string().or(z.date()).optional(),
});

export type ReturnQueryDto = z.infer<typeof returnQuerySchema>;
