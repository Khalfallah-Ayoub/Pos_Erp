import { Decimal } from '@prisma/client/runtime/library';
/**
 * Response DTO Transformations
 * Convert Decimal and Date objects to JSON-serializable format
 */
export declare class DecimalTransformer {
    static toNumber(value: Decimal | null | undefined): number | null;
    static toNumberArray(values: Decimal[]): number[];
    static toRecord(record: Record<string, Decimal>): Record<string, number>;
}
/**
 * Financial Report Response DTO Utility
 */
export declare class FinancialReportResponseDto {
    static cleanDecimals(obj: any): any;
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
    data: string;
    mimeType: string;
    generatedAt: Date;
}
//# sourceMappingURL=response.dto.d.ts.map