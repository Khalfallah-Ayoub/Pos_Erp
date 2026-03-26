import { Request, Response, NextFunction } from 'express';
import {
  IPurchaseOrderService,
} from '../interfaces';
import {
  createPurchaseOrderSchema,
  updatePurchaseOrderSchema,
  addItemSchema,
  updateItemSchema,
  recordPaymentSchema,
  receiveItemsSchema,
  queryOptionsSchema,
  PurchaseOrderResponseDto,
  PurchaseOrderItemResponseDto,
  PurchasePaymentResponseDto,
} from '../dto';
import { ResponseDto } from '../../../shared/dto';
import { ValidationException } from '../../../shared/exceptions';
import { HTTP_STATUS, ERROR_CODES } from '../../../config/constants';

export class PurchaseOrderController {
  constructor(private readonly service: IPurchaseOrderService) {}

  // ============================================================
  // Create Purchase Order
  // ============================================================

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validation = createPurchaseOrderSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      // Add createdById from authenticated user
      const poData = {
        ...validation.data,
        createdById: (req as any).user?.userId,
      };

      const po = await this.service.createPurchaseOrder(poData);
      const response = PurchaseOrderResponseDto.fromEntity(po);
      res.status(HTTP_STATUS.CREATED).json(ResponseDto.success(response, 'Purchase order created successfully'));
    } catch (error) {
      next(error);
    }
  };

  // ============================================================
  // Get All Purchase Orders
  // ============================================================

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const validation = queryOptionsSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const result = await this.service.getAllPurchaseOrders(validation.data);
      const response = {
        data: PurchaseOrderResponseDto.fromMany(result.orders),
        pagination: {
          page: validation.data.page,
          limit: validation.data.limit,
          total: result.total,
          totalPages: Math.ceil(result.total / validation.data.limit),
        },
      };
      res.json(ResponseDto.success(response));
    } catch (error) {
      next(error);
    }
  };

  // ============================================================
  // Get By ID
  // ============================================================

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const po = await this.service.getPurchaseOrderWithDetails(id);
      const response = PurchaseOrderResponseDto.fromEntity(po);
      res.json(ResponseDto.success(response));
    } catch (error) {
      next(error);
    }
  };

  // ============================================================
  // Update Purchase Order
  // ============================================================

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const validation = updatePurchaseOrderSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const po = await this.service.updatePurchaseOrder(id, validation.data);
      const response = PurchaseOrderResponseDto.fromEntity(po);
      res.json(ResponseDto.success(response, 'Purchase order updated successfully'));
    } catch (error) {
      next(error);
    }
  };

  // ============================================================
  // Delete Purchase Order
  // ============================================================

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      await this.service.deletePurchaseOrder(id);
      res.status(HTTP_STATUS.OK).json(ResponseDto.success(null, 'Purchase order deleted successfully'));
    } catch (error) {
      next(error);
    }
  };

  // ============================================================
  // Restore Purchase Order
  // ============================================================

  restore = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const po = await this.service.restorePurchaseOrder(id);
      const response =  PurchaseOrderResponseDto.fromEntity(po);
      res.json(ResponseDto.success(response, 'Purchase order restored successfully'));
    } catch (error) {
      next(error);
    }
  };

  // ============================================================
  // Status Transitions
  // ============================================================

  order = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { approvedById } = req.body;

      const po = await this.service.orderPurchaseOrder(id, approvedById);
      const response = PurchaseOrderResponseDto.fromEntity(po);
      res.json(ResponseDto.success(response, 'Purchase order ordered successfully'));
    } catch (error) {
      next(error);
    }
  };

  receive = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const po = await this.service.receivePurchaseOrder(id);
      const response = PurchaseOrderResponseDto.fromEntity(po);
      res.json(ResponseDto.success(response, 'Purchase order received successfully'));
    } catch (error) {
      next(error);
    }
  };

  cancel = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const po = await this.service.cancelPurchaseOrder(id);
      const response = PurchaseOrderResponseDto.fromEntity(po);
      res.json(ResponseDto.success(response, 'Purchase order cancelled successfully'));
    } catch (error) {
      next(error);
    }
  };

  approve = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { approvedById } = req.body;

      if (!approvedById) {
        throw new ValidationException('approvedById is required');
      }

      const po = await this.service.approvePurchaseOrder(id, approvedById);
      const response = PurchaseOrderResponseDto.fromEntity(po);
      res.json(ResponseDto.success(response, 'Purchase order approved successfully'));
    } catch (error) {
      next(error);
    }
  };

  // ============================================================
  // Items Management
  // ============================================================

  getItems = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const items = await this.service.getPurchaseOrderItems(id);
      const response = PurchaseOrderItemResponseDto.fromMany(items);
      res.json(ResponseDto.success(response));
    } catch (error) {
      next(error);
    }
  };

  addItem = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const validation = addItemSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const item = await this.service.addPurchaseOrderItem(id, validation.data);
      const response = PurchaseOrderItemResponseDto.fromEntity(item);
      res.status(HTTP_STATUS.CREATED).json(ResponseDto.success(response, 'Item added successfully'));
    } catch (error) {
      next(error);
    }
  };

  updateItem = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id, itemId } = req.params;
      const validation = updateItemSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const item = await this.service.updatePurchaseOrderItem(id, itemId, validation.data);
      const response = PurchaseOrderItemResponseDto.fromEntity(item);
      res.json(ResponseDto.success(response, 'Item updated successfully'));
    } catch (error) {
      next(error);
    }
  };

  removeItem = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id, itemId } = req.params;
      await this.service.removePurchaseOrderItem(id, itemId);
      res.json(ResponseDto.success(null, 'Item removed successfully'));
    } catch (error) {
      next(error);
    }
  };

  receiveItem = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id, itemId } = req.params;
      const validation = receiveItemsSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const item = await this.service.receiveItemQuantity(itemId, validation.data.receivedQuantity);
      const response = PurchaseOrderItemResponseDto.fromEntity(item);
      res.json(ResponseDto.success(response, 'Item received successfully'));
    } catch (error) {
      next(error);
    }
  };

  // ============================================================
  // Payments Management
  // ============================================================

  getPayments = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const payments = await this.service.getPurchaseOrderPayments(id);
      const response = PurchasePaymentResponseDto.fromMany(payments);
      res.json(ResponseDto.success(response));
    } catch (error) {
      next(error);
    }
  };

  recordPayment = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const validation = recordPaymentSchema.safeParse(req.body);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const payment = await this.service.recordPayment(id, validation.data);
      const response = PurchasePaymentResponseDto.fromEntity(payment);
      res.status(HTTP_STATUS.CREATED).json(ResponseDto.success(response, 'Payment recorded successfully'));
    } catch (error) {
      next(error);
    }
  };

  // ============================================================
  // Filters
  // ============================================================

  getBySupplierId = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { supplierId } = req.params;
      const validation = queryOptionsSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const result = await this.service.getPurchaseOrdersBySupplier(supplierId, validation.data);
      const response = {
        data: PurchaseOrderResponseDto.fromMany(result.orders),
        pagination: {
          page: validation.data.page,
          limit: validation.data.limit,
          total: result.total,
          totalPages: Math.ceil(result.total / validation.data.limit),
        },
      };
      res.json(ResponseDto.success(response));
    } catch (error) {
      next(error);
    }
  };

  getByStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { status } = req.params;
      const validation = queryOptionsSchema.safeParse(req.query);
      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      const result = await this.service.getPurchaseOrdersByStatus(status, validation.data);
      const response = {
        data: PurchaseOrderResponseDto.fromMany(result.orders),
        pagination: {
          page: validation.data.page,
          limit: validation.data.limit,
          total: result.total,
          totalPages: Math.ceil(result.total / validation.data.limit),
        },
      };
      res.json(ResponseDto.success(response));
    } catch (error) {
      next(error);
    }
  };

  search = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { q } = req.query;
      const validation = queryOptionsSchema.safeParse({
        ...req.query,
        page: req.query.page,
        limit: req.query.limit,
      });

      if (!validation.success) {
        throw new ValidationException(
          validation.error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          }))
        );
      }

      if (!q || typeof q !== 'string') {
        throw new ValidationException('Search query (q) is required');
      }

      const result = await this.service.searchPurchaseOrders(q, validation.data);
      const response = {
        data: PurchaseOrderResponseDto.fromMany(result.orders),
        pagination: {
          page: validation.data.page,
          limit: validation.data.limit,
          total: result.total,
          totalPages: Math.ceil(result.total / validation.data.limit),
        },
      };
      res.json(ResponseDto.success(response));
    } catch (error) {
      next(error);
    }
  };

  // ============================================================
  // Analytics
  // ============================================================

  getAnalytics = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { startDate, endDate } = req.query;
      const start = startDate ? new Date(startDate as string) : undefined;
      const end = endDate ? new Date(endDate as string) : undefined;

      const analytics = await this.service.getAnalytics(start, end);
      res.json(ResponseDto.success(analytics));
    } catch (error) {
      next(error);
    }
  };
}
