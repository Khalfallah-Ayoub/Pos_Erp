"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReturnController = void 0;
const constants_1 = require("../../../config/constants");
const dto_1 = require("../../../shared/dto");
const ValidationException_1 = require("../../../shared/exceptions/ValidationException");
const dto_2 = require("../dto");
const response_dto_1 = require("../dto/response.dto");
const service_1 = require("../service");
class ReturnController {
    service;
    constructor(service) {
        this.service = service;
    }
    // CRUD Endpoints
    /**
     * POST /api/returns
     * Create a new return
     */
    createReturn = async (req, res, next) => {
        try {
            const validation = dto_2.createReturnSchema.safeParse(req.body);
            if (!validation.success) {
                throw new ValidationException_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const saleReturn = await this.service.createReturn(validation.data);
            const response = response_dto_1.ReturnResponseDto.fromEntity(saleReturn);
            res
                .status(constants_1.HTTP_STATUS.CREATED)
                .json(dto_1.ResponseDto.success(response, 'Return created successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/returns/:id
     * Get a return by ID
     */
    getReturnById = async (req, res, next) => {
        try {
            const { id } = req.params;
            const saleReturn = await this.service.getReturnById(id);
            if (!saleReturn) {
                res
                    .status(constants_1.HTTP_STATUS.NOT_FOUND)
                    .json(dto_1.ResponseDto.error('NOT_FOUND', 'Return not found'));
                return;
            }
            const response = response_dto_1.ReturnResponseDto.fromEntity(saleReturn);
            res.json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/returns
     * Get all returns with pagination
     */
    getAllReturns = async (req, res, next) => {
        try {
            const validation = dto_2.returnQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new ValidationException_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join("."),
                    message: e.message,
                })));
            }
            const { returns, total } = await this.service.getAllReturns({
                ...validation.data,
                startDate: validation.data.startDate
                    ? new Date(validation.data.startDate)
                    : undefined,
                endDate: validation.data.endDate
                    ? new Date(validation.data.endDate)
                    : undefined,
            });
            const response = {
                data: response_dto_1.ReturnResponseDto.fromEntities(returns),
                pagination: {
                    page: validation.data.page,
                    limit: validation.data.limit,
                    total,
                    totalPages: Math.ceil(total / validation.data.limit),
                },
            };
            res.json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * PUT /api/returns/:id
     * Update a return (only PENDING returns)
     */
    updateReturn = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = dto_2.updateReturnSchema.safeParse(req.body);
            if (!validation.success) {
                throw new ValidationException_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join("."),
                    message: e.message,
                })));
            }
            const saleReturn = await this.service.updateReturn(id, validation.data);
            const response = response_dto_1.ReturnResponseDto.fromEntity(saleReturn);
            res.json(dto_1.ResponseDto.success(response, 'Return updated successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * DELETE /api/returns/:id
     * Delete (soft) a return
     */
    deleteReturn = async (req, res, next) => {
        try {
            const { id } = req.params;
            await this.service.deleteReturn(id);
            res.json(dto_1.ResponseDto.success(null, 'Return deleted successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    // Query Endpoints
    /**
     * GET /api/returns/by-customer/:customerId
     * Get returns for a specific customer
     */
    getReturnsByCustomer = async (req, res, next) => {
        try {
            const { customerId } = req.params;
            const validation = dto_2.returnQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new ValidationException_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join("."),
                    message: e.message,
                })));
            }
            const { returns, total } = await this.service.getReturnsByCustomer(customerId, {
                ...validation.data,
                startDate: validation.data.startDate
                    ? new Date(validation.data.startDate)
                    : undefined,
                endDate: validation.data.endDate
                    ? new Date(validation.data.endDate)
                    : undefined,
            });
            const response = {
                data: response_dto_1.ReturnResponseDto.fromEntities(returns),
                pagination: {
                    page: validation.data.page,
                    limit: validation.data.limit,
                    total,
                    totalPages: Math.ceil(total / validation.data.limit),
                },
            };
            res.json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/returns/by-status/:status
     * Get returns filtered by status
     */
    getReturnsByStatus = async (req, res, next) => {
        try {
            const { status } = req.params;
            const validation = dto_2.returnQuerySchema.safeParse(req.query);
            if (!validation.success) {
                throw new ValidationException_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join("."),
                    message: e.message,
                })));
            }
            const { returns, total } = await this.service.getReturnsByStatus(status, {
                ...validation.data,
                startDate: validation.data.startDate
                    ? new Date(validation.data.startDate)
                    : undefined,
                endDate: validation.data.endDate
                    ? new Date(validation.data.endDate)
                    : undefined,
            });
            const response = {
                data: response_dto_1.ReturnResponseDto.fromEntities(returns),
                pagination: {
                    page: validation.data.page,
                    limit: validation.data.limit,
                    total,
                    totalPages: Math.ceil(total / validation.data.limit),
                },
            };
            res.json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * GET /api/returns/by-sale/:saleId
     * Get all returns for a specific sale
     */
    getReturnsBySale = async (req, res, next) => {
        try {
            const { saleId } = req.params;
            const returns = await this.service.getReturnsBySale(saleId);
            const response = response_dto_1.ReturnResponseDto.fromEntities(returns);
            res.json(dto_1.ResponseDto.success(response));
        }
        catch (error) {
            next(error);
        }
    };
    // Processing Endpoints
    /**
     * POST /api/returns/:id/approve
     * Approve a return
     */
    approveReturn = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = dto_2.approveReturnSchema.safeParse(req.body);
            if (!validation.success) {
                throw new ValidationException_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join("."),
                    message: e.message,
                })));
            }
            const saleReturn = await this.service.approveReturn(id, validation.data);
            const response = response_dto_1.ReturnResponseDto.fromEntity(saleReturn);
            res.json(dto_1.ResponseDto.success(response, 'Return approved successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * POST /api/returns/:id/reject
     * Reject a return
     */
    rejectReturn = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = dto_2.rejectReturnSchema.safeParse(req.body);
            if (!validation.success) {
                throw new ValidationException_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join("."),
                    message: e.message,
                })));
            }
            const saleReturn = await this.service.rejectReturn(id, validation.data.reason);
            const response = response_dto_1.ReturnResponseDto.fromEntity(saleReturn);
            res.json(dto_1.ResponseDto.success(response, 'Return rejected successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    /**
     * POST /api/returns/:id/process-refund
     * Process refund for approved return
     */
    processRefund = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = dto_2.processRefundSchema.safeParse(req.body);
            if (!validation.success) {
                throw new ValidationException_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join("."),
                    message: e.message,
                })));
            }
            const saleReturn = await this.service.processRefund(id, validation.data.refundMethod);
            const response = response_dto_1.ReturnResponseDto.fromEntity(saleReturn);
            res.json(dto_1.ResponseDto.success(response, 'Refund processed successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    // Analytics Endpoint
    /**
     * GET /api/returns/statistics
     * Get return statistics
     */
    getStatistics = async (req, res, next) => {
        try {
            const statistics = await this.service.getReturnStatistics();
            res.json(dto_1.ResponseDto.success(statistics));
        }
        catch (error) {
            next(error);
        }
    };
    // Error Handler
    handleError(error, next) {
        if (error instanceof service_1.ReturnNotFoundError ||
            error instanceof service_1.SaleNotFoundError) {
            next({
                status: constants_1.HTTP_STATUS.NOT_FOUND,
                message: error.message,
            });
        }
        else if (error instanceof service_1.InvalidReturnStatusError ||
            error instanceof service_1.InvalidReturnQuantityError ||
            error instanceof service_1.InvalidRefundMethodError) {
            next({
                status: constants_1.HTTP_STATUS.BAD_REQUEST,
                message: error.message,
            });
        }
        else if (error instanceof service_1.ReturnAlreadyProcessedError) {
            next({
                status: constants_1.HTTP_STATUS.CONFLICT,
                message: error.message,
            });
        }
        else {
            next(error);
        }
    }
}
exports.ReturnController = ReturnController;
//# sourceMappingURL=ReturnController.js.map