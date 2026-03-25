"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createStockRoutes = exports.AlertRepository = exports.MovementRepository = exports.StockRepository = exports.InvalidQuantityError = exports.InsufficientStockError = exports.ProductNotFoundError = exports.StockService = exports.StockController = void 0;
// Stock Management Module - Barrel Export
var controller_1 = require("./controller");
Object.defineProperty(exports, "StockController", { enumerable: true, get: function () { return controller_1.StockController; } });
var service_1 = require("./service");
Object.defineProperty(exports, "StockService", { enumerable: true, get: function () { return service_1.StockService; } });
Object.defineProperty(exports, "ProductNotFoundError", { enumerable: true, get: function () { return service_1.ProductNotFoundError; } });
Object.defineProperty(exports, "InsufficientStockError", { enumerable: true, get: function () { return service_1.InsufficientStockError; } });
Object.defineProperty(exports, "InvalidQuantityError", { enumerable: true, get: function () { return service_1.InvalidQuantityError; } });
var repository_1 = require("./repository");
Object.defineProperty(exports, "StockRepository", { enumerable: true, get: function () { return repository_1.StockRepository; } });
Object.defineProperty(exports, "MovementRepository", { enumerable: true, get: function () { return repository_1.MovementRepository; } });
Object.defineProperty(exports, "AlertRepository", { enumerable: true, get: function () { return repository_1.AlertRepository; } });
__exportStar(require("./interfaces"), exports);
__exportStar(require("./dto"), exports);
var routes_1 = require("./routes");
Object.defineProperty(exports, "createStockRoutes", { enumerable: true, get: function () { return routes_1.createStockRoutes; } });
//# sourceMappingURL=index.js.map