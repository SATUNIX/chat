import pino, { multistream } from 'pino';
import fs from 'fs';
import path from 'path';
import env from '../config/env.js';

const redactPaths = ['req.headers.authorization', 'openaiApiKey'];
const logDir = path.resolve('logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

const streams = [
  { stream: pino.destination({ dest: path.join(logDir, 'app.log'), append: true }) },
];

if (env.NODE_ENV === 'development') {
  streams.push({
    stream: pino.transport({
      target: 'pino-pretty',
      options: { colorize: true, translateTime: true },
    }) as any,
  });
}

const logger = pino(
  {
    level: env.LOG_LEVEL,
    redact: redactPaths,
  },
  multistream(streams)
);

export default logger;
