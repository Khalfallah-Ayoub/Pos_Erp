/**
 * Task Response DTO
 * Transform Task entity to API response format
 */
export declare class TaskResponseDto {
    id: string;
    title: string;
    description?: string;
    type: string;
    status: string;
    priority: string;
    createdBy: {
        id: string;
        fullName?: string;
    };
    assignedTo?: {
        id: string;
        fullName?: string;
    };
    customer?: {
        id: string;
        name?: string;
        phone?: string;
    };
    deliveryAddress?: string;
    location?: {
        latitude: number;
        longitude: number;
        note?: string;
    };
    payment?: {
        method?: string;
        amountToCollect: number;
        amountCollected?: number;
    };
    dates: {
        scheduledAt?: string;
        pickedUpAt?: string;
        completedAt?: string;
        createdAt: string;
        updatedAt: string;
    };
    notes?: string;
    completionNote?: string;
    proofImages: string[];
    offline?: {
        localId?: string;
        isSynced: boolean;
        syncedAt?: string;
    };
    static fromEntity(task: any): TaskResponseDto;
}
/**
 * Task Detail Response DTO
 * Include statusHistory
 */
export declare class TaskDetailResponseDto extends TaskResponseDto {
    statusHistory: StatusHistoryResponseDto[];
    static fromEntity(task: any): TaskDetailResponseDto;
}
/**
 * Status History Response DTO
 */
export declare class StatusHistoryResponseDto {
    id: string;
    taskId: string;
    fromStatus?: string;
    toStatus: string;
    note?: string;
    changedBy?: {
        id: string;
        fullName?: string;
    };
    createdAt: string;
    static fromEntity(history: any): StatusHistoryResponseDto;
}
/**
 * Paginated Tasks Response
 */
export declare class PaginatedTasksResponseDto {
    items: TaskResponseDto[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
    static from(tasks: any[], page: number, limit: number, total: number): PaginatedTasksResponseDto;
}
//# sourceMappingURL=response.dto.d.ts.map