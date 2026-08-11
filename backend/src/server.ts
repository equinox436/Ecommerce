/**
 * Server entry point.
 * Wires up infrastructure (database, Redis) then starts listening.
 * The Express application factory lives in app.ts and is imported by tests
 * without binding a port.
 *
 * Renamed from index.ts → server.ts to make the entry point semantic.
 */
import { config } from './config';
import { connectDatabase } from './config/database';
import { connectRedis } from './config/redis';
import { createApp } from './app';
import { logger } from './utils/logger';

async function bootstrap() {
  await connectDatabase();
  await connectRedis();

  const app = createApp();

  app.listen(config.port, () => {
    logger.info(`Backend running on http://localhost:${config.port}/api/v1`);
  });
}

bootstrap().catch((err) => {
  logger.error('Failed to start server', err);
  process.exit(1);
});
