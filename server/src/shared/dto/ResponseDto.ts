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
export class ResponseDto {
  static success<T>(data: T, message?: string): SuccessResponse<T> {
    return {
      success: true,
      data,
      message,
      timestamp: new Date().toISOString(),
    };
  }

  static paginated<T>(
    data: T[],
    pagination: PaginationMeta,
    message?: string
  ): PaginatedResponse<T> {
    return {
      success: true,
      data,
      pagination,
      message,
      timestamp: new Date().toISOString(),
    };
  }

  static error(code: string, message: string, details?: unknown): ErrorResponse {
    return {
      success: false,
      error: {
        code,
        message,
        details,
      },
      timestamp: new Date().toISOString(),
    };
  }
}
