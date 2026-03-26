"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PurchaseOrderController = void 0;
const dto_1 = require("../dto");
const dto_2 = require("../../../shared/dto");
const exceptions_1 = require("../../../shared/exceptions");
const constants_1 = require("../../../config/constants");
class PurchaseOrderController {
    service;
    constructor(service) {
        this.service = service;
    }
    // ============================================================
    // Create Purchase Order
    // ============================================================
    create = async (req, res, next) => {
        try {
            const validation = dto_1.createPurchaseOrderSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            // Add createdById from authenticated user
            const poData = {
                ...validation.data,
                createdById: req.user?.userId,
            };
            const po = await this.service.createPurchaseOrder(poData);
            const response = dto_1.PurchaseOrderResponseDto.fromEntity(po);
            res.status(constants_1.HTTP_STATUS.CREATED).json(dto_2.ResponseDto.success(response, 'Purchase order created successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    // ============================================================
    // Get All Purchase Orders
    // ============================================================
    getAll = async (req, res, next) => {
        try {
            const validation = dto_1.queryOptionsSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const result = await this.service.getAllPurchaseOrders(validation.data);
            const response = {
                data: dto_1.PurchaseOrderResponseDto.fromMany(result.orders),
                pagination: {
                    page: validation.data.page,
                    limit: validation.data.limit,
                    total: result.total,
                    totalPages: Math.ceil(result.total / validation.data.limit),
                },
            };
            res.json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            next(error);
        }
    };
    // ============================================================
    // Get By ID
    // ============================================================
    getById = async (req, res, next) => {
        try {
            const { id } = req.params;
            const po = await this.service.getPurchaseOrderWithDetails(id);
            const response = dto_1.PurchaseOrderResponseDto.fromEntity(po);
            res.json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            next(error);
        }
    };
    // ============================================================
    // Update Purchase Order
    // ============================================================
    update = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = dto_1.updatePurchaseOrderSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const po = await this.service.updatePurchaseOrder(id, validation.data);
            const response = dto_1.PurchaseOrderResponseDto.fromEntity(po);
            res.json(dto_2.ResponseDto.success(response, 'Purchase order updated successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    // ============================================================
    // Delete Purchase Order
    // ============================================================
    delete = async (req, res, next) => {
        try {
            const { id } = req.params;
            await this.service.deletePurchaseOrder(id);
            res.status(constants_1.HTTP_STATUS.OK).json(dto_2.ResponseDto.success(null, 'Purchase order deleted successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    // ============================================================
    // Restore Purchase Order
    // ============================================================
    restore = async (req, res, next) => {
        try {
            const { id } = req.params;
            const po = await this.service.restorePurchaseOrder(id);
            const response = dto_1.PurchaseOrderResponseDto.fromEntity(po);
            res.json(dto_2.ResponseDto.success(response, 'Purchase order restored successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    // ============================================================
    // Status Transitions
    // ============================================================
    order = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { approvedById } = req.body;
            const po = await this.service.orderPurchaseOrder(id, approvedById);
            const response = dto_1.PurchaseOrderResponseDto.fromEntity(po);
            res.json(dto_2.ResponseDto.success(response, 'Purchase order ordered successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    receive = async (req, res, next) => {
        try {
            const { id } = req.params;
            const po = await this.service.receivePurchaseOrder(id);
            const response = dto_1.PurchaseOrderResponseDto.fromEntity(po);
            res.json(dto_2.ResponseDto.success(response, 'Purchase order received successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    cancel = async (req, res, next) => {
        try {
            const { id } = req.params;
            const po = await this.service.cancelPurchaseOrder(id);
            const response = dto_1.PurchaseOrderResponseDto.fromEntity(po);
            res.json(dto_2.ResponseDto.success(response, 'Purchase order cancelled successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    approve = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { approvedById } = req.body;
            if (!approvedById) {
                throw new exceptions_1.ValidationException('approvedById is required');
            }
            const po = await this.service.approvePurchaseOrder(id, approvedById);
            const response = dto_1.PurchaseOrderResponseDto.fromEntity(po);
            res.json(dto_2.ResponseDto.success(response, 'Purchase order approved successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    // ============================================================
    // Items Management
    // ============================================================
    getItems = async (req, res, next) => {
        try {
            const { id } = req.params;
            const items = await this.service.getPurchaseOrderItems(id);
            const response = dto_1.PurchaseOrderItemResponseDto.fromMany(items);
            res.json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            next(error);
        }
    };
    addItem = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = dto_1.addItemSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const item = await this.service.addPurchaseOrderItem(id, validation.data);
            const response = dto_1.PurchaseOrderItemResponseDto.fromEntity(item);
            res.status(constants_1.HTTP_STATUS.CREATED).json(dto_2.ResponseDto.success(response, 'Item added successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    updateItem = async (req, res, next) => {
        try {
            const { id, itemId } = req.params;
            const validation = dto_1.updateItemSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const item = await this.service.updatePurchaseOrderItem(id, itemId, validation.data);
            const response = dto_1.PurchaseOrderItemResponseDto.fromEntity(item);
            res.json(dto_2.ResponseDto.success(response, 'Item updated successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    removeItem = async (req, res, next) => {
        try {
            const { id, itemId } = req.params;
            await this.service.removePurchaseOrderItem(id, itemId);
            res.json(dto_2.ResponseDto.success(null, 'Item removed successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    receiveItem = async (req, res, next) => {
        try {
            const { id, itemId } = req.params;
            const validation = dto_1.receiveItemsSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const item = await this.service.receiveItemQuantity(itemId, validation.data.receivedQuantity);
            const response = dto_1.PurchaseOrderItemResponseDto.fromEntity(item);
            res.json(dto_2.ResponseDto.success(response, 'Item received successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    // ============================================================
    // Payments Management
    // ============================================================
    getPayments = async (req, res, next) => {
        try {
            const { id } = req.params;
            const payments = await this.service.getPurchaseOrderPayments(id);
            const response = dto_1.PurchasePaymentResponseDto.fromMany(payments);
            res.json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            next(error);
        }
    };
    recordPayment = async (req, res, next) => {
        try {
            const { id } = req.params;
            const validation = dto_1.recordPaymentSchema.safeParse(req.body);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const payment = await this.service.recordPayment(id, validation.data);
            const response = dto_1.PurchasePaymentResponseDto.fromEntity(payment);
            res.status(constants_1.HTTP_STATUS.CREATED).json(dto_2.ResponseDto.success(response, 'Payment recorded successfully'));
        }
        catch (error) {
            next(error);
        }
    };
    // ============================================================
    // Filters
    // ============================================================
    getBySupplierId = async (req, res, next) => {
        try {
            const { supplierId } = req.params;
            const validation = dto_1.queryOptionsSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const result = await this.service.getPurchaseOrdersBySupplier(supplierId, validation.data);
            const response = {
                data: dto_1.PurchaseOrderResponseDto.fromMany(result.orders),
                pagination: {
                    page: validation.data.page,
                    limit: validation.data.limit,
                    total: result.total,
                    totalPages: Math.ceil(result.total / validation.data.limit),
                },
            };
            res.json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            next(error);
        }
    };
    getByStatus = async (req, res, next) => {
        try {
            const { status } = req.params;
            const validation = dto_1.queryOptionsSchema.safeParse(req.query);
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            const result = await this.service.getPurchaseOrdersByStatus(status, validation.data);
            const response = {
                data: dto_1.PurchaseOrderResponseDto.fromMany(result.orders),
                pagination: {
                    page: validation.data.page,
                    limit: validation.data.limit,
                    total: result.total,
                    totalPages: Math.ceil(result.total / validation.data.limit),
                },
            };
            res.json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            next(error);
        }
    };
    search = async (req, res, next) => {
        try {
            const { q } = req.query;
            const validation = dto_1.queryOptionsSchema.safeParse({
                ...req.query,
                page: req.query.page,
                limit: req.query.limit,
            });
            if (!validation.success) {
                throw new exceptions_1.ValidationException(validation.error.errors.map(e => ({
                    field: e.path.join('.'),
                    message: e.message,
                })));
            }
            if (!q || typeof q !== 'string') {
                throw new exceptions_1.ValidationException('Search query (q) is required');
            }
            const result = await this.service.searchPurchaseOrders(q, validation.data);
            const response = {
                data: dto_1.PurchaseOrderResponseDto.fromMany(result.orders),
                pagination: {
                    page: validation.data.page,
                    limit: validation.data.limit,
                    total: result.total,
                    totalPages: Math.ceil(result.total / validation.data.limit),
                },
            };
            res.json(dto_2.ResponseDto.success(response));
        }
        catch (error) {
            next(error);
        }
    };
    // ============================================================
    // Analytics
    // ============================================================
    getAnalytics = async (req, res, next) => {
        try {
            const { startDate, endDate } = req.query;
            const start = startDate ? new Date(startDate) : undefined;
            const end = endDate ? new Date(endDate) : undefined;
            const analytics = await this.service.getAnalytics(start, end);
            res.json(dto_2.ResponseDto.success(analytics));
        }
        catch (error) {
            next(error);
        }
    };
}
exports.PurchaseOrderController = PurchaseOrderController;
//# sourceMappingURL=PurchaseOrderController.js.map