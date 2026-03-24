/**
 * Pagination DTO
 * Used for paginated requests
 */
export interface PaginationDto {
    page?: number;
    limit?: number;
}
export interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}
/**
 * Parse pagination from query params with defaults
 */
export declare function parsePagination(query: PaginationDto): {
    page: number;
    limit: number;
};
/**
 * Calculate pagination meta
 */
export declare function calculatePaginationMeta(page: number, limit: number, total: number): PaginationMeta;
//# sourceMappingURL=PaginationDto.d.ts.map