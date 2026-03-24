import { PaginationMeta } from './PaginationDto';
/**
 * Standard API Response DTO
 * Ensures consistent response format across all endpoints
 */
export interface SuccessResponse<T> {
    success: true;
    data: T;
    message?: string;
    timestamp: string;
}
export interface PaginatedResponse<T> {
    success: true;
    data: T[];
    pagination: PaginationMeta;
    message?: string;
    timestamp: string;
}
export interface ErrorResponse {
    success: false;
    error: {
        code: string;
        message: string;
        details?: unknown;
    };
    timestamp: string;
}
export type ApiResponse<T> = SuccessResponse<T> | PaginatedResponse<T> | ErrorResponse;
/**
 * Response Builder
 * Factory Pattern: Creates standardized responses
 */
export declare class ResponseDto {
    static success<T>(data: T, message?: string): SuccessResponse<T>;
    static paginated<T>(data: T[], pagination: PaginationMeta, message?: string): PaginatedResponse<T>;
    static error(code: string, message: string, details?: unknown): ErrorResponse;
}
//# sourceMappingURL=ResponseDto.d.ts.map