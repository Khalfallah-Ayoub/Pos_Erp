/**
 * Application Constants
 * Single Responsibility: Only holds constant values
 */

// User Roles - matches Prisma enum
export const USER_ROLES = {
  ADMIN: 'ADMIN',
  WORKER: 'WORKER',
  DELIVERY_SUPERVISOR: 'DELIVERY_SUPERVISOR',
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

// User Status - matches Prisma enum
export const USER_STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  SUSPENDED: 'SUSPENDED',
} as const;

export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS];

// Feature Types - matches Prisma enum
export const FEATURE_TYPES = {
  INSTANT_SALE: 'INSTANT_SALE',
  INVENTORY: 'INVENTORY',
  CUSTOMERS: 'CUSTOMERS',
  REPORTS: 'REPORTS',
  EMPLOYEES: 'EMPLOYEES',
  TASKS: 'TASKS',
  SETTINGS: 'SETTINGS',
  DELIVERY: 'DELIVERY',
  PRODUCTS: 'PRODUCTS',
  DEBTS: 'DEBTS',
} as const;

export type FeatureType = (typeof FEATURE_TYPES)[keyof typeof FEATURE_TYPES];

// Permission Actions
export const PERMISSION_ACTIONS = {
  VIEW: 'canView',
  CREATE: 'canCreate',
  EDIT: 'canEdit',
  DELETE: 'canDelete',
} as const;

export type PermissionAction = (typeof PERMISSION_ACTIONS)[keyof typeof PERMISSION_ACTIONS];

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
} as const;

// Error Codes
export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  NOT_FOUND_ERROR: 'NOT_FOUND_ERROR',
  CONFLICT_ERROR: 'CONFLICT_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  RATE_LIMIT_ERROR: 'RATE_LIMIT_ERROR',
} as const;

// Activity Log Actions
export const ACTIVITY_ACTIONS = {
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  LOGIN_FAILED: 'LOGIN_FAILED',
  PASSWORD_CHANGED: 'PASSWORD_CHANGED',
  USER_CREATED: 'USER_CREATED',
  USER_UPDATED: 'USER_UPDATED',
  USER_DELETED: 'USER_DELETED',
  PERMISSION_UPDATED: 'PERMISSION_UPDATED',
} as const;
