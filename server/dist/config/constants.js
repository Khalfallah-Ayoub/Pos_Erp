"use strict";
/**
 * Application Constants
 * Single Responsibility: Only holds constant values
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ACTIVITY_ACTIONS = exports.ERROR_CODES = exports.HTTP_STATUS = exports.PERMISSION_ACTIONS = exports.FEATURE_TYPES = exports.USER_STATUS = exports.USER_ROLES = void 0;
// User Roles - matches Prisma enum
exports.USER_ROLES = {
    ADMIN: 'ADMIN',
    WORKER: 'WORKER',
    DELIVERY_SUPERVISOR: 'DELIVERY_SUPERVISOR',
};
// User Status - matches Prisma enum
exports.USER_STATUS = {
    ACTIVE: 'ACTIVE',
    INACTIVE: 'INACTIVE',
    SUSPENDED: 'SUSPENDED',
};
// Feature Types - matches Prisma enum
exports.FEATURE_TYPES = {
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
};
// Permission Actions
exports.PERMISSION_ACTIONS = {
    VIEW: 'canView',
    CREATE: 'canCreate',
    EDIT: 'canEdit',
    DELETE: 'canDelete',
};
// HTTP Status Codes
exports.HTTP_STATUS = {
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
};
// Error Codes
exports.ERROR_CODES = {
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
    AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
    NOT_FOUND_ERROR: 'NOT_FOUND_ERROR',
    CONFLICT_ERROR: 'CONFLICT_ERROR',
    INTERNAL_ERROR: 'INTERNAL_ERROR',
    RATE_LIMIT_ERROR: 'RATE_LIMIT_ERROR',
};
// Activity Log Actions
exports.ACTIVITY_ACTIONS = {
    LOGIN: 'LOGIN',
    LOGOUT: 'LOGOUT',
    LOGIN_FAILED: 'LOGIN_FAILED',
    PASSWORD_CHANGED: 'PASSWORD_CHANGED',
    USER_CREATED: 'USER_CREATED',
    USER_UPDATED: 'USER_UPDATED',
    USER_DELETED: 'USER_DELETED',
    PERMISSION_UPDATED: 'PERMISSION_UPDATED',
};
//# sourceMappingURL=constants.js.map