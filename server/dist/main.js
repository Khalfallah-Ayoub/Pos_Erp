"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const config_1 = require("./config");
/**
 * Main Entry Point
 * Starts the server
 */
async function main() {
    try {
        // Validate environment variables
        (0, config_1.validateEnv)();
        // Connect to database
        await config_1.Database.connect();
        // Create Express app
        const app = (0, app_1.createApp)();
        // Start server
        app.listen(config_1.env.port, () => {
            config_1.logger.info(`🚀 Server running on port ${config_1.env.port}`);
            config_1.logger.info(`📝 Environment: ${config_1.env.nodeEnv}`);
            config_1.logger.info(`🔗 Health check: http://localhost:${config_1.env.port}/health`);
        });
        // Graceful shutdown
        process.on('SIGTERM', async () => {
            config_1.logger.info('SIGTERM received. Shutting down gracefully...');
            await config_1.Database.disconnect();
            process.exit(0);
        });
        process.on('SIGINT', async () => {
            config_1.logger.info('SIGINT received. Shutting down gracefully...');
            await config_1.Database.disconnect();
            process.exit(0);
        });
    }
    catch (error) {
        config_1.logger.error('Failed to start server:', error);
        process.exit(1);
    }
}
// Run the application
main();
//# sourceMappingURL=main.js.map