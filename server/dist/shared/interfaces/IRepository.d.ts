/**
 * Base Repository Interface
 * Interface Segregation Principle: Separate read and write operations
 */
export interface IPagination {
    page: number;
    limit: number;
}
export interface IPaginatedResult<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
export interface IFilter {
    [key: string]: unknown;
}
/**
 * Read Repository Interface
 */
export interface IReadRepository<T> {
    findAll(pagination?: IPagination, filter?: IFilter): Promise<IPaginatedResult<T>>;
    findById(id: string): Promise<T | null>;
    count(filter?: IFilter): Promise<number>;
}
/**
 * Write Repository Interface
 */
export interface IWriteRepository<T, CreateDTO, UpdateDTO> {
    create(data: CreateDTO): Promise<T>;
    update(id: string, data: UpdateDTO): Promise<T>;
    delete(id: string): Promise<void>;
}
/**
 * Full CRUD Repository Interface
 * Combines Read and Write operations
 */
export interface IRepository<T, CreateDTO, UpdateDTO> extends IReadRepository<T>, IWriteRepository<T, CreateDTO, UpdateDTO> {
}
/**
 * Soft Delete Repository Interface
 */
export interface ISoftDeleteRepository {
    softDelete(id: string): Promise<void>;
    restore(id: string): Promise<void>;
    findDeleted(pagination?: IPagination): Promise<IPaginatedResult<unknown>>;
}
//# sourceMappingURL=IRepository.d.ts.map