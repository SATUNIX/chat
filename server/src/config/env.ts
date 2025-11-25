import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default('4000'),
  DATABASE_URL: z.string(),
  JWT_SECRET: z.string(),
  OPENAI_API_BASE: z.string(),
  OPENAI_API_KEY: z.string(),
  OPENAI_MODEL: z.string().default('gpt-3.5-turbo'),
  LOG_LEVEL: z.string().default('info'),
  NODE_ENV: z.string().default('development'),
  ADMIN_USERNAME: z.string().default('admin'),
  ADMIN_PASSWORD: z.string().default('admin123'),
});

const env = envSchema.parse(process.env);

export default env;
