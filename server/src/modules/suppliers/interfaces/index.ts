// Entity Interfaces
export {
  ISupplier,
  ISupplierWithRelations,
  IPurchaseOrderSummary,
  ICreateSupplierData,
  IUpdateSupplierData,
  ISupplierQueryOptions,
  ISupplierStatistics,
} from './ISupplier';

// Repository Interface
export { ISupplierRepository } from './ISupplierRepository';

// Service Interface
export {
  ISupplierService,
  ICreateSupplierDto,
  IUpdateSupplierDto,
  ISupplierQueryDto,
  IPaginationInfo,
} from './ISupplierService';
