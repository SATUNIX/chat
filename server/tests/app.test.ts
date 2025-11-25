import request from 'supertest';
import type { Express } from 'express';
import prisma from '../src/utils/prisma.js';
import { vi, beforeAll, afterAll, beforeEach, describe, it, expect } from 'vitest';

vi.mock('../src/services/openaiService.js', () => ({
  chatCompletion: vi.fn(async () => ({
    content: 'mock reply',
    model: 'mock-model',
  })),
}));

let app: Express;

beforeAll(async () => {
  process.env.DATABASE_URL =
    process.env.DATABASE_URL || 'postgresql://app:app@localhost:5432/hfchat?schema=public';
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
  process.env.OPENAI_API_KEY = process.env.OPENAI_API_KEY || 'dummy-key';
  process.env.OPENAI_API_BASE = process.env.OPENAI_API_BASE || 'http://localhost:9999/v1';
  process.env.OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-test';

  await prisma.$connect();
  app = (await import('../src/app.js')).default;
});

beforeEach(async () => {
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('health', () => {
  it('responds with ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('auth and conversations', () => {
  const username = `user-${Date.now()}`;
  const password = 'password123';

  it('registers, logs in, and creates a conversation with a reply', async () => {
    const registerRes = await request(app).post('/api/auth/register').send({ username, password });
    expect(registerRes.status).toBe(200);
    expect(registerRes.body.token).toBeDefined();

    const loginRes = await request(app).post('/api/auth/login').send({ username, password });
    expect(loginRes.status).toBe(200);
    const token = loginRes.body.token as string;
    expect(token).toBeTruthy();

    const convoRes = await request(app)
      .post('/api/conversations')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Test chat' });
    expect(convoRes.status).toBe(201);
    const conversationId = convoRes.body.conversation.id as string;
    expect(conversationId).toBeTruthy();

    const messageRes = await request(app)
      .post(`/api/conversations/${conversationId}/messages`)
      .set('Authorization', `Bearer ${token}`)
      .send({ content: 'Hello model' });
    expect(messageRes.status).toBe(200);
    const { messages } = messageRes.body;
    expect(Array.isArray(messages)).toBe(true);
    expect(messages).toHaveLength(2);
    expect(messages[1].content).toBe('mock reply');
  });
});

describe('admin protection', () => {
  it('blocks admin endpoints without auth', async () => {
    const res = await request(app).get('/api/admin/users');
    expect(res.status).toBe(401);
  });
});
