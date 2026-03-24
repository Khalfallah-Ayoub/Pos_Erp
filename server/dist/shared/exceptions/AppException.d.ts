/**
 * Base Application Exception
 * Open/Closed Principle: Base class for all custom exceptions
 */
export declare class AppException extends Error {
    readonly statusCode: number;
    readonly code: string;
    readonly details?: unknown;
    readonly isOperational: boolean;
    constructor(message: string, statusCode?: number, code?: string, details?: unknown);
    toJSON(): {
        success: boolean;
        error: {
            code: string;
            message: string;
            details: unknown;
        };
        timestamp: string;
    };
}
//# sourceMappingURL=AppException.d.ts.map