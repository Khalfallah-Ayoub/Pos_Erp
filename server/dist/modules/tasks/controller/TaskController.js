"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskController = void 0;
const constants_1 = require("../../../config/constants");
const dto_1 = require("../../../shared/dto");
const ValidationException_1 = require("../../../shared/exceptions/ValidationException");
const dto_2 = require("../dto");
const errors_1 = require("../errors");
/**
 * Task Controller
 * Handles all HTTP requests for task operations
 */
class TaskController {
    taskService;
    constructor(taskService) {
        this.taskService = taskService;
    }
    /**
     * POST /api/tasks
     * Create a new task
     */
    create = async (req, res, next) => {
        try {
            const validation = dto_2.createTaskSchema.safeParse(req.body);
            if (!validation.success) {
                const errors = validation.error.errors.map(e => ({
                    path: String(e.path.join('.')),
                    message: e.message,
                    field: String(e.path.join('.')),
                }));
                throw new ValidationException_1.ValidationException(errors);
            }
            // Add current user as creator
            const createdById = req.userId || ''; // Assuming middleware sets userId
            if (!createdById) {
                throw new ValidationException_1.ValidationException([{ path: 'authorization', message: 'User not authenticated', field: 'authorization' }]);
            }
            const task = await this.taskService.createTask({
                ...validation.data,
                createdById,
            });
            const response = dto_2.TaskResponseDto.fromEntity(task);
            res.status(constants_1.HTTP_STATUS.CREATED).json(dto_1.ResponseDto.success(response, 'Task created successfully'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/tasks
     * Get all tasks with pagination and filtering
     */
    getAllTasks = async (req, res, next) => {
        try {
            const validation = dto_2.queryTasksSchema.safeParse(req.query);
            if (!validation.success) {
                const errors = validation.error.errors.map(e => ({
                    path: String(e.path.join('.')),
                    message: e.message,
                    field: String(e.path.join('.')),
                }));
                throw new ValidationException_1.ValidationException(errors);
            }
            const { tasks, total } = await this.taskService.getAllTasks(validation.data);
            const response = dto_2.PaginatedTasksResponseDto.from(tasks, validation.data.page, validation.data.limit, total);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'Tasks retrieved successfully'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/tasks/:id
     * Get single task details
     */
    getTaskById = async (req, res, next) => {
        try {
            const { id } = req.params;
            const task = await this.taskService.getTaskById(id);
            // Get status history
            const history = await this.taskService.getStatusHistory(id);
            const responseDto = new dto_2.TaskDetailResponseDto();
            const baseDto = dto_2.TaskResponseDto.fromEntity(task);
            Object.assign(responseDto, baseDto);
            responseDto.statusHistory = history.map(h => dto_2.StatusHistoryResponseDto.fromEntity(h));
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(responseDto, 'Task retrieved successfully'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * PUT /api/tasks/:id
     * Update task
     */
    updateTask = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = dto_2.updateTaskSchema.safeParse(req.body);
            if (!validation.success) {
                const errors = this.parseValidationErrors(validation.error.errors);
                throw new ValidationException_1.ValidationException(errors);
            }
            const task = await this.taskService.updateTask(id, validation.data);
            const response = dto_2.TaskResponseDto.fromEntity(task);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'Task updated successfully'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * DELETE /api/tasks/:id
     * Soft delete task
     */
    deleteTask = async (req, res, next) => {
        try {
            const { id } = req.params;
            await this.taskService.deleteTask(id);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(null, 'Task deleted successfully'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/tasks/:id/assign
     * Assign task to user
     */
    assignTask = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = dto_2.assignTaskSchema.safeParse(req.body);
            if (!validation.success) {
                const errors = this.parseValidationErrors(validation.error.errors);
                throw new ValidationException_1.ValidationException(errors);
            }
            const task = await this.taskService.assignTask(id, validation.data.assignedToId, validation.data.note);
            const response = dto_2.TaskResponseDto.fromEntity(task);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'Task assigned successfully'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/tasks/:id/pick-up
     * Pick up task (retrieve from store)
     */
    pickUpTask = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = dto_2.pickUpTaskSchema.safeParse(req.body);
            if (!validation.success) {
                const errors = this.parseValidationErrors(validation.error.errors);
                throw new ValidationException_1.ValidationException(errors);
            }
            const task = await this.taskService.pickUpTask(id, validation.data.note);
            const response = dto_2.TaskResponseDto.fromEntity(task);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'Task picked up successfully'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/tasks/:id/start
     * Start task execution
     */
    startTask = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = dto_2.startTaskSchema.safeParse(req.body);
            if (!validation.success) {
                const errors = this.parseValidationErrors(validation.error.errors);
                throw new ValidationException_1.ValidationException(errors);
            }
            const location = validation.data.latitude && validation.data.longitude
                ? {
                    latitude: validation.data.latitude,
                    longitude: validation.data.longitude,
                }
                : undefined;
            const task = await this.taskService.startTask(id, validation.data.note, location);
            const response = dto_2.TaskResponseDto.fromEntity(task);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'Task started successfully'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/tasks/:id/complete
     * Complete task with optional payment collection
     */
    completeTask = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = dto_2.completeTaskSchema.safeParse(req.body);
            if (!validation.success) {
                const errors = this.parseValidationErrors(validation.error.errors);
                throw new ValidationException_1.ValidationException(errors);
            }
            const task = await this.taskService.completeTask(id, validation.data);
            const response = dto_2.TaskResponseDto.fromEntity(task);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'Task completed successfully'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * POST /api/tasks/:id/cancel
     * Cancel task
     */
    cancelTask = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { reason } = req.body;
            const task = await this.taskService.cancelTask(id, reason);
            const response = dto_2.TaskResponseDto.fromEntity(task);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'Task cancelled successfully'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/tasks/pending
     * Get pending tasks
     */
    getPendingTasks = async (req, res, next) => {
        try {
            const limit = req.query.limit ? parseInt(req.query.limit) : 20;
            const tasks = await this.taskService.getPendingTasks(limit);
            const response = tasks.map(t => dto_2.TaskResponseDto.fromEntity(t));
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, `${response.length} pending tasks retrieved successfully`));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/tasks/assigned-to/:userId
     * Get tasks assigned to specific user
     */
    getTasksByAssignedUser = async (req, res, next) => {
        try {
            const { userId } = req.params;
            const page = req.query.page ? parseInt(req.query.page) : 1;
            const limit = req.query.limit ? parseInt(req.query.limit) : 10;
            const tasks = await this.taskService.getTasksByAssignedUser(userId, { page, limit });
            const response = tasks.map(t => dto_2.TaskResponseDto.fromEntity(t));
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, `${response.length} tasks for user retrieved successfully`));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/tasks/delivery
     * Get delivery tasks
     */
    getDeliveryTasks = async (req, res, next) => {
        try {
            const page = req.query.page ? parseInt(req.query.page) : 1;
            const limit = req.query.limit ? parseInt(req.query.limit) : 10;
            const tasks = await this.taskService.getDeliveryTasks({ page, limit });
            const response = tasks.map(t => dto_2.TaskResponseDto.fromEntity(t));
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, `${response.length} delivery tasks retrieved successfully`));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/tasks/by-customer/:customerId
     * Get tasks by customer
     */
    getTasksByCustomer = async (req, res, next) => {
        try {
            const { customerId } = req.params;
            const tasks = await this.taskService.getTasksByCustomer(customerId);
            const response = tasks.map(t => dto_2.TaskResponseDto.fromEntity(t));
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, `${response.length} tasks for customer retrieved successfully`));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * GET /api/tasks/:id/status-history
     * Get task status history
     */
    getStatusHistory = async (req, res, next) => {
        try {
            const { id } = req.params;
            const history = await this.taskService.getStatusHistory(id);
            const response = {
                taskId: id,
                history: history.map(h => dto_2.StatusHistoryResponseDto.fromEntity(h)),
            };
            res.status(constants_1.HTTP_STATUS.OK).json(dto_1.ResponseDto.success(response, 'Status history retrieved successfully'));
        }
        catch (error) {
            this.handleError(error, next);
        }
    };
    /**
     * Convert Zod errors to ValidationException
     */
    parseValidationErrors = (zodErrors) => {
        return zodErrors.map(e => ({
            path: String(e.path.join('.')),
            message: e.message,
            field: String(e.path.join('.')),
        }));
    };
    /**
     * Error handler
     */
    handleError = (error, next) => {
        if (error instanceof ValidationException_1.ValidationException) {
            return next(error);
        }
        if (error instanceof errors_1.TaskError) {
            const customError = new Error(error.message);
            customError.statusCode = error.statusCode;
            return next(customError);
        }
        next(error);
    };
}
exports.TaskController = TaskController;
//# sourceMappingURL=TaskController.js.map