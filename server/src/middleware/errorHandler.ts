import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger.js';

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  const status = err instanceof HttpError ? err.status : 500;
  const message = err instanceof Error ? err.message : 'Unexpected error';
  logger.error(
    {
      path: req.path,
      method: req.method,
      status,
      err,
    },
    'Request failed'
  );
  res.status(status).json({
    error: status >= 500 ? 'Internal server error' : message,
  });
};
