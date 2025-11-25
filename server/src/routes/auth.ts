import { Router } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma.js';
import { createUser, generateToken, verifyPassword } from '../services/authService.js';
import logger from '../utils/logger.js';

const router = Router();

const credentialsSchema = z.object({
  username: z.string().min(3).max(32),
  password: z.string().min(6).max(128),
});

router.post('/register', async (req, res, next) => {
  try {
    const { username, password } = credentialsSchema.parse(req.body);
    const exists = await prisma.user.findUnique({ where: { username } });
    if (exists) {
      return res.status(400).json({ error: 'Username already taken' });
    }
    const user = await createUser(username, password);
    const token = generateToken(user);
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = credentialsSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) {
      logger.warn({ username }, 'Invalid login attempt');
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const valid = await verifyPassword(password, user.password);
    if (!valid) {
      logger.warn({ username }, 'Invalid login attempt');
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = generateToken({
      id: user.id,
      username: user.username,
      role: user.role,
    });
    res.json({
      token,
      user: { id: user.id, username: user.username, role: user.role },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
