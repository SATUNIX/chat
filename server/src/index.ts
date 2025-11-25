import env from './config/env.js';
import app from './app.js';
import logger from './utils/logger.js';
import prisma from './utils/prisma.js';
import { ensureAdminUser } from './services/authService.js';

const start = async () => {
  try {
    await prisma.$connect();
    await ensureAdminUser();
    app.listen(env.PORT, () => {
      logger.info(`Server listening on port ${env.PORT}`);
    });
  } catch (err) {
    logger.error({ err }, 'Failed to start server');
    process.exit(1);
  }
};

start();
