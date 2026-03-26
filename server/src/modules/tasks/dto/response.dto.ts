import { ITask, ITaskStatusHistory } from '../interfaces/ITask';

/**
 * Task Response DTO
 * Transform Task entity to API response format
 */
export class TaskResponseDto {
  id!: string;
  title!: string;
  description?: string;
  type!: string;
  status!: string;
  priority!: string;

  createdBy!: {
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

  dates!: {
    scheduledAt?: string;
    pickedUpAt?: string;
    completedAt?: string;
    createdAt: string;
    updatedAt: string;
  };

  notes?: string;
  completionNote?: string;
  proofImages!: string[];

  offline?: {
    localId?: string;
    isSynced: boolean;
    syncedAt?: string;
  };

  static fromEntity(task: any): TaskResponseDto {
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

/**
 * Task Detail Response DTO
 * Include statusHistory
 */
export class TaskDetailResponseDto extends TaskResponseDto {
  statusHistory: StatusHistoryResponseDto[] = [];

  static fromEntity(task: any): TaskDetailResponseDto {
    const dto = new TaskDetailResponseDto();
    const baseDto = TaskResponseDto.fromEntity(task);

    Object.assign(dto, baseDto);

    if (task.statusHistory && Array.isArray(task.statusHistory)) {
      dto.statusHistory = task.statusHistory.map((h: any) => StatusHistoryResponseDto.fromEntity(h));
    }

    return dto;
  }
}

/**
 * Status History Response DTO
 */
export class StatusHistoryResponseDto {
  id!: string;
  taskId!: string;
  fromStatus?: string;
  toStatus!: string;
  note?: string;
  changedBy?: {
    id: string;
    fullName?: string;
  };
  createdAt!: string;

  static fromEntity(history: any): StatusHistoryResponseDto {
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

/**
 * Paginated Tasks Response
 */
export class PaginatedTasksResponseDto {
  items!: TaskResponseDto[];
  pagination!: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };

  static from(tasks: any[], page: number, limit: number, total: number): PaginatedTasksResponseDto {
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
