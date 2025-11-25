import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { Request, Response, NextFunction } from 'express';
import env from '../config/env.js';
import logger from '../utils/logger.js';

type TokenPayload = {
  sub: string;
  username: string;
  role: Role;
};

export const authenticate =
  () => (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const [, token] = header.split(' ');
    try {
      const payload = jwt.verify(token, env.JWT_SECRET) as TokenPayload;
      req.user = { id: payload.sub, username: payload.username, role: payload.role };
      return next();
    } catch (err) {
      logger.warn({ err }, 'JWT verification failed');
      return res.status(401).json({ error: 'Unauthorized' });
    }
  };

export const requireRole =
  (role: Role) => (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    if (req.user.role !== role) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    return next();
  };
