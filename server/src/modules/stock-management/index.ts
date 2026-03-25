// Stock Management Module - Barrel Export
export { StockController } from './controller';
export { StockService, ProductNotFoundError, InsufficientStockError, InvalidQuantityError } from './service';
export { StockRepository, MovementRepository, AlertRepository } from './repository';
export * from './interfaces';
export * from './dto';
export { createStockRoutes } from './routes';
