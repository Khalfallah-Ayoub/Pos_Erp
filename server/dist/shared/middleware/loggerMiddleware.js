"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loggerMiddleware = void 0;
const config_1 = require("../../config");
/**
 * Logger Middleware
 * Logs all incoming requests
 */
const loggerMiddleware = (req, res, next) => {
    const start = Date.now();
    // Log request
    config_1.logger.info(`→ ${req.method} ${req.path}`, {
        ip: req.ip,
        userAgent: req.get('user-agent'),
        userId: req.user?.userId,
    });
    // Log response when finished
    res.on('finish', () => {
        const duration = Date.now() - start;
        const level = res.statusCode >= 400 ? 'warn' : 'info';
        config_1.logger[level](`← ${req.method} ${req.path} ${res.statusCode} (${duration}ms)`, {
            statusCode: res.statusCode,
            duration,
            userId: req.user?.userId,
        });
    });
    next();
};
exports.loggerMiddleware = loggerMiddleware;
//# sourceMappingURL=loggerMiddleware.js.map