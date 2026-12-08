const Server = require('./utils/server');
const { sequelize } = require('./config/database');
const logger = require('./utils/logger');

const SHUTDOWN_TIMEOUT_MS = 10000;

const server = new Server();
server.start().then((httpServer) => {
  let closing = false;
  const shutdown = (signal) => {
    if (closing) return;
    closing = true;
    logger.info(`[Server] ${signal} received, closing connections`);
    setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref();
    httpServer.close(async () => {
      await sequelize.close().catch(() => undefined);
      process.exit(0);
    });
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}).catch((error) => {
  console.error('[Fatal] Server failed to start:', error);
  process.exit(1);
});
