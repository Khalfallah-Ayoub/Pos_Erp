import { IPagination, IPaginatedResult, IFilter } from './IRepository';
/**
 * Base Service Interface
 * Open/Closed Principle: Open for extension, closed for modification
 */
/**
 * Read Service Interface
 */
export interface IReadService<T> {
    getAll(pagination?: IPagination, filter?: IFilter): Promise<IPaginatedResult<T>>;
    getById(id: string): Promise<T>;
}
/**
 * Write Service Interface
 */
export interface IWriteService<T, CreateDTO, UpdateDTO> {
    create(data: CreateDTO): Promise<T>;
    update(id: string, data: UpdateDTO): Promise<T>;
    delete(id: string): Promise<void>;
}
/**
 * Full CRUD Service Interface
 */
export interface IService<T, CreateDTO, UpdateDTO> extends IReadService<T>, IWriteService<T, CreateDTO, UpdateDTO> {
}
//# sourceMappingURL=IService.d.ts.map