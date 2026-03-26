import { z } from 'zod';
import { ShiftStatus } from '@prisma/client';

/**
 * Open Shift Validation Schema
 */
export const openShiftSchema = z.object({
  openingCash: z.number()
    .positive('الرصيد الافتتاحي يجب أن يكون أكبر من صفر')
    .max(1000000, 'الرصيد الافتتاحي أعلى من الحد المسموح'),
  notes: z.string().max(500).optional(),
});

export type OpenShiftDto = z.infer<typeof openShiftSchema>;

/**
 * Close Shift Validation Schema
 */
export const closeShiftSchema = z.object({
  actualCash: z.number()
    .nonnegative('الرصيد الفعلي لا يمكن أن يكون سالب'),
  notes: z.string().max(500).optional(),
});

export type CloseShiftDto = z.infer<typeof closeShiftSchema>;

/**
 * Reconcile Shift Validation Schema
 */
export const reconcileShiftSchema = z.object({
  approvalNotes: z.string().max(500).optional(),
  adjustmentReason: z.string().max(500).optional(),
});

export type ReconcileShiftDto = z.infer<typeof reconcileShiftSchema>;

/**
 * Reopen Shift Validation Schema
 */
export const reopenShiftSchema = z.object({
  reason: z.string()
    .min(5, 'السبب يجب أن يكون على الأقل 5 أحرف')
    .max(500, 'السبب يجب ألا يتجاوز 500 حرف'),
});

export type ReopenShiftDto = z.infer<typeof reopenShiftSchema>;

/**
 * Query Parameters Validation Schema
 */
export const queryShiftSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
  status: z.enum(['OPEN', 'CLOSED', 'RECONCILED']).optional(),
  date: z.union([z.date(), z.string()])
    .transform(val => typeof val === 'string' ? new Date(val) : val)
    .optional(),
  startDate: z.union([z.date(), z.string()])
    .transform(val => typeof val === 'string' ? new Date(val) : val)
    .optional(),
  endDate: z.union([z.date(), z.string()])
    .transform(val => typeof val === 'string' ? new Date(val) : val)
    .optional(),
  userId: z.string().optional(),
  sortBy: z.string().default('openedAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type QueryShiftDto = z.infer<typeof queryShiftSchema>;

/**
 * Date Range Shift Query
 */
export const dateRangeShiftSchema = z.object({
  startDate: z.union([z.date(), z.string().datetime()])
    .transform(val => typeof val === 'string' ? new Date(val) : val),
  endDate: z.union([z.date(), z.string().datetime()])
    .transform(val => typeof val === 'string' ? new Date(val) : val),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
}).refine(data => data.startDate < data.endDate, {
  message: 'تاريخ البداية يجب أن يكون قبل تاريخ النهاية',
  path: ['startDate'],
});

export type DateRangeShiftDto = z.infer<typeof dateRangeShiftSchema>;
