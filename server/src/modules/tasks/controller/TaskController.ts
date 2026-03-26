import { Request, Response, NextFunction } from 'express';
import { HTTP_STATUS } from '../../../config/constants';
import { ResponseDto } from '../../../shared/dto';
import { ValidationException } from '../../../shared/exceptions/ValidationException';
import {
  createTaskSchema,
  updateTaskSchema,
  assignTaskSchema,
  pickUpTaskSchema,
  startTaskSchema,
  completeTaskSchema,
  cancelTaskSchema,
  queryTasksSchema,
  TaskResponseDto,
  PaginatedTasksResponseDto,
  TaskDetailResponseDto,
  StatusHistoryResponseDto,
} from '../dto';
import { ITaskService } from '../interfaces';
import { TaskError } from '../errors';

/**
 * Task Controller
 * Handles all HTTP requests for task operations
 */
export class TaskController {
  constructor(private readonly taskService: ITaskService) {}

  /**
   * POST /api/tasks
   * Create a new task
   */
  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validation = createTaskSchema.safeParse(req.body);
      if (!validation.success) {
        const errors = validation.error.errors.map(e => ({
          path: String(e.path.join('.')),
          message: e.message,
          field: String(e.path.join('.')),
        }));
        throw new ValidationException(errors as any);
      }

      // Add current user as creator
      const createdById = (req as any).userId || ''; // Assuming middleware sets userId
      if (!createdById) {
        throw new ValidationException([{ path: 'authorization', message: 'User not authenticated', field: 'authorization' }] as any);
      }

      const task = await this.taskService.createTask({
        ...validation.data,
        createdById,
      });

      const response = TaskResponseDto.fromEntity(task);
      res.status(HTTP_STATUS.CREATED).json(ResponseDto.success(response, 'Task created successfully'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/tasks
   * Get all tasks with pagination and filtering
   */
  getAllTasks = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validation = queryTasksSchema.safeParse(req.query);
      if (!validation.success) {
        const errors = validation.error.errors.map(e => ({
          path: String(e.path.join('.')),
          message: e.message,
          field: String(e.path.join('.')),
        }));
        throw new ValidationException(errors as any);
      }

      const { tasks, total } = await this.taskService.getAllTasks(validation.data);
      const response = PaginatedTasksResponseDto.from(
        tasks,
        validation.data.page,
        validation.data.limit,
        total,
      );

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'Tasks retrieved successfully'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/tasks/:id
   * Get single task details
   */
  getTaskById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const task = await this.taskService.getTaskById(id);

      // Get status history
      const history = await this.taskService.getStatusHistory(id);

      const responseDto = new TaskDetailResponseDto();
      const baseDto = TaskResponseDto.fromEntity(task);
      Object.assign(responseDto, baseDto);
      responseDto.statusHistory = history.map(h => StatusHistoryResponseDto.fromEntity(h));

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(responseDto, 'Task retrieved successfully'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * PUT /api/tasks/:id
   * Update task
   */
  updateTask = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const validation = updateTaskSchema.safeParse(req.body);
      if (!validation.success) {
        const errors = this.parseValidationErrors(validation.error.errors);
        throw new ValidationException(errors);
      }

      const task = await this.taskService.updateTask(id, validation.data);
      const response = TaskResponseDto.fromEntity(task);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'Task updated successfully'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * DELETE /api/tasks/:id
   * Soft delete task
   */
  deleteTask = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      await this.taskService.deleteTask(id);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(null, 'Task deleted successfully'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/tasks/:id/assign
   * Assign task to user
   */
  assignTask = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const validation = assignTaskSchema.safeParse(req.body);
      if (!validation.success) {
        const errors = this.parseValidationErrors(validation.error.errors);
        throw new ValidationException(errors);
      }

      const task = await this.taskService.assignTask(id, validation.data.assignedToId, validation.data.note);
      const response = TaskResponseDto.fromEntity(task);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'Task assigned successfully'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/tasks/:id/pick-up
   * Pick up task (retrieve from store)
   */
  pickUpTask = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const validation = pickUpTaskSchema.safeParse(req.body);
      if (!validation.success) {
        const errors = this.parseValidationErrors(validation.error.errors);
        throw new ValidationException(errors);
      }

      const task = await this.taskService.pickUpTask(id, validation.data.note);
      const response = TaskResponseDto.fromEntity(task);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'Task picked up successfully'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/tasks/:id/start
   * Start task execution
   */
  startTask = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const validation = startTaskSchema.safeParse(req.body);
      if (!validation.success) {
        const errors = this.parseValidationErrors(validation.error.errors);
        throw new ValidationException(errors);
      }

      const location = validation.data.latitude && validation.data.longitude
        ? {
          latitude: validation.data.latitude,
          longitude: validation.data.longitude,
        }
        : undefined;

      const task = await this.taskService.startTask(id, validation.data.note, location);
      const response = TaskResponseDto.fromEntity(task);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'Task started successfully'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/tasks/:id/complete
   * Complete task with optional payment collection
   */
  completeTask = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const validation = completeTaskSchema.safeParse(req.body);
      if (!validation.success) {
        const errors = this.parseValidationErrors(validation.error.errors);
        throw new ValidationException(errors);
      }

      const task = await this.taskService.completeTask(id, validation.data);
      const response = TaskResponseDto.fromEntity(task);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'Task completed successfully'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * POST /api/tasks/:id/cancel
   * Cancel task
   */
  cancelTask = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      const task = await this.taskService.cancelTask(id, reason);
      const response = TaskResponseDto.fromEntity(task);

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'Task cancelled successfully'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/tasks/pending
   * Get pending tasks
   */
  getPendingTasks = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const tasks = await this.taskService.getPendingTasks(limit);
      const response = tasks.map(t => TaskResponseDto.fromEntity(t));

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(response, `${response.length} pending tasks retrieved successfully`),
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/tasks/assigned-to/:userId
   * Get tasks assigned to specific user
   */
  getTasksByAssignedUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { userId } = req.params;
      const page = req.query.page ? parseInt(req.query.page as string) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;

      const tasks = await this.taskService.getTasksByAssignedUser(userId, { page, limit });
      const response = tasks.map(t => TaskResponseDto.fromEntity(t));

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(response, `${response.length} tasks for user retrieved successfully`),
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/tasks/delivery
   * Get delivery tasks
   */
  getDeliveryTasks = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = req.query.page ? parseInt(req.query.page as string) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;

      const tasks = await this.taskService.getDeliveryTasks({ page, limit });
      const response = tasks.map(t => TaskResponseDto.fromEntity(t));

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(response, `${response.length} delivery tasks retrieved successfully`),
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/tasks/by-customer/:customerId
   * Get tasks by customer
   */
  getTasksByCustomer = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { customerId } = req.params;
      const tasks = await this.taskService.getTasksByCustomer(customerId);
      const response = tasks.map(t => TaskResponseDto.fromEntity(t));

      res.status(HTTP_STATUS.OK).json(
        ResponseDto.success(response, `${response.length} tasks for customer retrieved successfully`),
      );
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * GET /api/tasks/:id/status-history
   * Get task status history
   */
  getStatusHistory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const history = await this.taskService.getStatusHistory(id);

      const response = {
        taskId: id,
        history: history.map(h => StatusHistoryResponseDto.fromEntity(h)),
      };

      res.status(HTTP_STATUS.OK).json(ResponseDto.success(response, 'Status history retrieved successfully'));
    } catch (error) {
      this.handleError(error, next);
    }
  };

  /**
   * Convert Zod errors to ValidationException
   */
  private parseValidationErrors = (zodErrors: any[]): any => {
    return zodErrors.map(e => ({
      path: String(e.path.join('.')),
      message: e.message,
      field: String(e.path.join('.')),
    }));
  };

  /**
   * Error handler
   */
  private handleError = (error: any, next: NextFunction) => {
    if (error instanceof ValidationException) {
      return next(error);
    }

    if (error instanceof TaskError) {
      const customError = new Error(error.message);
      (customError as any).statusCode = error.statusCode;
      return next(customError);
    }

    next(error);
  };
}
