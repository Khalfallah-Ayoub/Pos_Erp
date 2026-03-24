/**
 * Base Entity Interface
 * Interface Segregation Principle: Minimal base interface
 */
export interface IEntity {
    id: string;
    createdAt: Date;
    updatedAt: Date;
}
/**
 * Soft Delete Entity Interface
 */
export interface ISoftDeletable {
    deletedAt: Date | null;
}
/**
 * Syncable Entity Interface (for offline support)
 */
export interface ISyncable {
    localId: string | null;
    isSynced: boolean;
    syncedAt: Date | null;
}
//# sourceMappingURL=IEntity.d.ts.map