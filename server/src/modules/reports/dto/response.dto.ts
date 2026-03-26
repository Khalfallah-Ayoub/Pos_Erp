import { Decimal } from '@prisma/client/runtime/library';

/**
 * Response DTO Transformations
 * Convert Decimal and Date objects to JSON-serializable format
 */

export class DecimalTransformer {
  static toNumber(value: Decimal | null | undefined): number | null {
    if (value === null || value === undefined) return null;
    return Number(value);
  }

  static toNumberArray(values: Decimal[]): number[] {
    return values.map(v => Number(v));
  }

  static toRecord(record: Record<string, Decimal>): Record<string, number> {
    const result: Record<string, number> = {};
    for (const key in record) {
      result[key] = Number(record[key]);
    }
    return result;
  }
}

/**
 * Financial Report Response DTO Utility
 */
export class FinancialReportResponseDto {
  static cleanDecimals(obj: any): any {
    if (obj === null || obj === undefined) return obj;
    if (obj instanceof Decimal) return Number(obj);
    if (Array.isArray(obj)) return obj.map(item => this.cleanDecimals(item));
    if (typeof obj === 'object') {
      const cleaned: any = {};
      for (const key in obj) {
        cleaned[key] = this.cleanDecimals(obj[key]);
      }
      return cleaned;
    }
    return obj;
  }
}

/**
 * Pagination Response DTO
 */
export interface IPaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * Report Export Response
 */
export interface IReportExportResponse {
  filename: string;
  format: 'json' | 'csv' | 'pdf';
  data: string;  // base64 encoded for binary
  mimeType: string;
  generatedAt: Date;
}
