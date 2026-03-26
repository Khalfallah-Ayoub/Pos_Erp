"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaginatedTasksResponseDto = exports.StatusHistoryResponseDto = exports.TaskDetailResponseDto = exports.TaskResponseDto = void 0;
/**
 * Task Response DTO
 * Transform Task entity to API response format
 */
class TaskResponseDto {
    id;
    title;
    description;
    type;
    status;
    priority;
    createdBy;
    assignedTo;
    customer;
    deliveryAddress;
    location;
    payment;
    dates;
    notes;
    completionNote;
    proofImages;
    offline;
    static fromEntity(task) {
        const dto = new TaskResponseDto();
        dto.id = task.id;
        dto.title = task.title;
        dto.description = task.description;
        dto.type = task.type;
        dto.status = task.status;
        dto.priority = task.priority;
        dto.createdBy = {
            id: task.createdById,
            fullName: task.createdBy?.fullName,
        };
        if (task.assignedToId) {
            dto.assignedTo = {
                id: task.assignedToId,
                fullName: task.assignedTo?.fullName,
            };
        }
        if (task.customerId) {
            dto.customer = {
                id: task.customerId,
                name: task.customer?.name,
                phone: task.customer?.phone,
            };
        }
        if (task.deliveryAddress) {
            dto.deliveryAddress = task.deliveryAddress;
            dto.location = {
                latitude: Number(task.latitude),
                longitude: Number(task.longitude),
                note: task.locationNote,
            };
        }
        if (task.amountToCollect) {
            dto.payment = {
                method: task.paymentMethod,
                amountToCollect: Number(task.amountToCollect),
                amountCollected: task.amountCollected ? Number(task.amountCollected) : undefined,
            };
        }
        dto.dates = {
            scheduledAt: task.scheduledAt?.toISOString(),
            pickedUpAt: task.pickedUpAt?.toISOString(),
            completedAt: task.completedAt?.toISOString(),
            createdAt: task.createdAt.toISOString(),
            updatedAt: task.updatedAt.toISOString(),
        };
        dto.notes = task.notes;
        dto.completionNote = task.completionNote;
        dto.proofImages = task.proofImageUrls || [];
        dto.offline = {
            localId: task.localId,
            isSynced: task.isSynced,
            syncedAt: task.syncedAt?.toISOString(),
        };
        return dto;
    }
}
exports.TaskResponseDto = TaskResponseDto;
/**
 * Task Detail Response DTO
 * Include statusHistory
 */
class TaskDetailResponseDto extends TaskResponseDto {
    statusHistory = [];
    static fromEntity(task) {
        const dto = new TaskDetailResponseDto();
        const baseDto = TaskResponseDto.fromEntity(task);
        Object.assign(dto, baseDto);
        if (task.statusHistory && Array.isArray(task.statusHistory)) {
            dto.statusHistory = task.statusHistory.map((h) => StatusHistoryResponseDto.fromEntity(h));
        }
        return dto;
    }
}
exports.TaskDetailResponseDto = TaskDetailResponseDto;
/**
 * Status History Response DTO
 */
class StatusHistoryResponseDto {
    id;
    taskId;
    fromStatus;
    toStatus;
    note;
    changedBy;
    createdAt;
    static fromEntity(history) {
        const dto = new StatusHistoryResponseDto();
        dto.id = history.id;
        dto.taskId = history.taskId;
        dto.fromStatus = history.fromStatus;
        dto.toStatus = history.toStatus;
        dto.note = history.note;
        if (history.changedById) {
            dto.changedBy = {
                id: history.changedById,
                fullName: history.changedBy?.fullName,
            };
        }
        dto.createdAt = history.createdAt.toISOString();
        return dto;
    }
}
exports.StatusHistoryResponseDto = StatusHistoryResponseDto;
/**
 * Paginated Tasks Response
 */
class PaginatedTasksResponseDto {
    items;
    pagination;
    static from(tasks, page, limit, total) {
        const dto = new PaginatedTasksResponseDto();
        dto.items = tasks.map(task => TaskResponseDto.fromEntity(task));
        dto.pagination = {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        };
        return dto;
    }
}
exports.PaginatedTasksResponseDto = PaginatedTasksResponseDto;
//# sourceMappingURL=response.dto.js.map