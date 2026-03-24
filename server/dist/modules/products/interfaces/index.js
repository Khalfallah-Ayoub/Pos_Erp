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
// Entity Interfaces
__exportStar(require("./IProduct"), exports);
__exportStar(require("./ICategory"), exports);
__exportStar(require("./IStockMovement"), exports);
// Repository Interfaces
__exportStar(require("./IProductRepository"), exports);
__exportStar(require("./ICategoryRepository"), exports);
__exportStar(require("./IInventoryRepository"), exports);
// Service Interfaces
__exportStar(require("./IProductService"), exports);
__exportStar(require("./ICategoryService"), exports);
__exportStar(require("./IInventoryService"), exports);
//# sourceMappingURL=index.js.map