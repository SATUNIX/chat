import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { Role } from '@prisma/client';
import { authenticate, requireRole } from '../middleware/auth.js';
import prisma from '../utils/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';

const router = Router();
const LOG_PATH = path.resolve('logs/app.log');

router.use(authenticate(), requireRole(Role.ADMIN));

router.get('/users', async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, username: true, role: true, createdAt: true },
    });
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

router.get('/logs', async (_req, res, next) => {
  try {
    if (!fs.existsSync(LOG_PATH)) {
      throw new HttpError(404, 'Log file not found');
    }
    const content = fs.readFileSync(LOG_PATH, 'utf-8').trim().split('\n');
    const last = content.slice(-200).join('\n');
    res.type('text/plain').send(last);
  } catch (err) {
    next(err);
  }
});

export default router;
