import { PrismaClient } from '@prisma/client';
import logger from './logger.js';

const prisma = new PrismaClient({
  log: ['error', 'warn'],
});

prisma.$on('error', (event) => {
  logger.error({ event }, 'Prisma error');
});

export default prisma;
