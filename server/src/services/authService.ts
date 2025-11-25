import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Role, User } from '@prisma/client';
import prisma from '../utils/prisma.js';
import env from '../config/env.js';
import logger from '../utils/logger.js';

const SALT_ROUNDS = 10;

export const hashPassword = (password: string) =>
  bcrypt.hash(password, SALT_ROUNDS);

export const verifyPassword = (password: string, hash: string) =>
  bcrypt.compare(password, hash);

export const generateToken = (user: Pick<User, 'id' | 'username' | 'role'>) =>
  jwt.sign({ sub: user.id, username: user.username, role: user.role }, env.JWT_SECRET, {
    expiresIn: '12h',
  });

export const createUser = async (
  username: string,
  password: string,
  role: Role = Role.USER
) => {
  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { username, password: passwordHash, role },
    select: { id: true, username: true, role: true },
  });
  logger.info({ username: user.username }, 'User created');
  return user;
};

export const ensureAdminUser = async () => {
  const existing = await prisma.user.findFirst({ where: { role: Role.ADMIN } });
  if (existing) {
    return existing;
  }
  logger.warn('No admin user found. Creating default admin user');
  return prisma.user.create({
    data: {
      username: env.ADMIN_USERNAME,
      password: await hashPassword(env.ADMIN_PASSWORD),
      role: Role.ADMIN,
    },
  });
};
