/**
 * Application Constants
 * Single Responsibility: Only holds constant values
 */
export declare const USER_ROLES: {
    readonly ADMIN: "ADMIN";
    readonly WORKER: "WORKER";
    readonly DELIVERY_SUPERVISOR: "DELIVERY_SUPERVISOR";
};
export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];
export declare const USER_STATUS: {
    readonly ACTIVE: "ACTIVE";
    readonly INACTIVE: "INACTIVE";
    readonly SUSPENDED: "SUSPENDED";
};
export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS];
export declare const FEATURE_TYPES: {
    readonly INSTANT_SALE: "INSTANT_SALE";
    readonly INVENTORY: "INVENTORY";
    readonly CUSTOMERS: "CUSTOMERS";
    readonly REPORTS: "REPORTS";
    readonly EMPLOYEES: "EMPLOYEES";
    readonly TASKS: "TASKS";
    readonly SETTINGS: "SETTINGS";
    readonly DELIVERY: "DELIVERY";
    readonly PRODUCTS: "PRODUCTS";
    readonly DEBTS: "DEBTS";
};
export type FeatureType = (typeof FEATURE_TYPES)[keyof typeof FEATURE_TYPES];
export declare const PERMISSION_ACTIONS: {
    readonly VIEW: "canView";
    readonly CREATE: "canCreate";
    readonly EDIT: "canEdit";
    readonly DELETE: "canDelete";
};
export type PermissionAction = (typeof PERMISSION_ACTIONS)[keyof typeof PERMISSION_ACTIONS];
export declare const HTTP_STATUS: {
    readonly OK: 200;
    readonly CREATED: 201;
    readonly NO_CONTENT: 204;
    readonly BAD_REQUEST: 400;
    readonly UNAUTHORIZED: 401;
    readonly FORBIDDEN: 403;
    readonly NOT_FOUND: 404;
    readonly CONFLICT: 409;
    readonly UNPROCESSABLE_ENTITY: 422;
    readonly TOO_MANY_REQUESTS: 429;
    readonly INTERNAL_SERVER_ERROR: 500;
};
export declare const ERROR_CODES: {
    readonly VALIDATION_ERROR: "VALIDATION_ERROR";
    readonly AUTHENTICATION_ERROR: "AUTHENTICATION_ERROR";
    readonly AUTHORIZATION_ERROR: "AUTHORIZATION_ERROR";
    readonly NOT_FOUND_ERROR: "NOT_FOUND_ERROR";
    readonly CONFLICT_ERROR: "CONFLICT_ERROR";
    readonly INTERNAL_ERROR: "INTERNAL_ERROR";
    readonly RATE_LIMIT_ERROR: "RATE_LIMIT_ERROR";
};
export declare const ACTIVITY_ACTIONS: {
    readonly LOGIN: "LOGIN";
    readonly LOGOUT: "LOGOUT";
    readonly LOGIN_FAILED: "LOGIN_FAILED";
    readonly PASSWORD_CHANGED: "PASSWORD_CHANGED";
    readonly USER_CREATED: "USER_CREATED";
    readonly USER_UPDATED: "USER_UPDATED";
    readonly USER_DELETED: "USER_DELETED";
    readonly PERMISSION_UPDATED: "PERMISSION_UPDATED";
};
//# sourceMappingURL=constants.d.ts.map