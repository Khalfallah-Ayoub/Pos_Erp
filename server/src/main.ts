import { createApp } from './app';
import { env, validateEnv, logger, Database } from './config';

/**
 * Main Entry Point
 * Starts the server
 */
async function main(): Promise<void> {
  try {
    // Validate environment variables
    validateEnv();

    // Connect to database
    await Database.connect();

    // Create Express app
    const app = createApp();

    // Start server
    app.listen(env.port, () => {
      logger.info(`🚀 Server running on port ${env.port}`);
      logger.info(`📝 Environment: ${env.nodeEnv}`);
      logger.info(`🔗 Health check: http://localhost:${env.port}/health`);
    });

    // Graceful shutdown
    process.on('SIGTERM', async () => {
      logger.info('SIGTERM received. Shutting down gracefully...');
      await Database.disconnect();
      process.exit(0);
    });

    process.on('SIGINT', async () => {
      logger.info('SIGINT received. Shutting down gracefully...');
      await Database.disconnect();
      process.exit(0);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Run the application
main();
