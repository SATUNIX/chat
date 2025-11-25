import { User, Role } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      user?: Pick<User, 'id' | 'username' | 'role'>;
    }
  }
}

export {};
