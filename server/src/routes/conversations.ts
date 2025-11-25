import { Router } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma.js';
import { authenticate } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import { chatCompletion } from '../services/openaiService.js';
import logger from '../utils/logger.js';
import env from '../config/env.js';

const router = Router();

const createConversationSchema = z.object({
  title: z.string().min(1).max(64).default('New Chat'),
  model: z.string().optional(),
});

const updateConversationSchema = z.object({
  title: z.string().min(1).max(64).optional(),
  archived: z.boolean().optional(),
  model: z.string().min(2).max(128).optional(),
});

const messageSchema = z.object({
  content: z.string().min(1).max(4000),
  model: z.string().optional(),
});

router.use(authenticate());

router.get('/', async (req, res, next) => {
  try {
    const conversations = await prisma.conversation.findMany({
      where: { userId: req.user!.id },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        title: true,
        archived: true,
        model: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    res.json({ conversations });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, model } = createConversationSchema.parse(req.body);
    const conversation = await prisma.conversation.create({
      data: {
        title,
        model: model || env.OPENAI_MODEL,
        userId: req.user!.id,
      },
    });
    res.status(201).json({ conversation });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = updateConversationSchema.parse(req.body);
    const convo = await prisma.conversation.findFirst({
      where: { id, userId: req.user!.id },
    });
    if (!convo) {
      throw new HttpError(404, 'Conversation not found');
    }
    const conversation = await prisma.conversation.update({
      where: { id },
      data: { ...updates },
      select: {
        id: true,
        title: true,
        archived: true,
        model: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    res.json({ conversation });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const convo = await prisma.conversation.findFirst({
      where: { id, userId: req.user!.id },
    });
    if (!convo) {
      throw new HttpError(404, 'Conversation not found');
    }
    await prisma.message.deleteMany({ where: { conversationId: id } });
    await prisma.conversation.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

router.get('/:id/messages', async (req, res, next) => {
  try {
    const { id } = req.params;
    const convo = await prisma.conversation.findFirst({
      where: { id, userId: req.user!.id },
    });
    if (!convo) {
      throw new HttpError(404, 'Conversation not found');
    }
    const messages = await prisma.message.findMany({
      where: { conversationId: id },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        role: true,
        content: true,
        model: true,
        createdAt: true,
      },
    });
    res.json({ messages });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/messages', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content, model } = messageSchema.parse(req.body);
    const conversation = await prisma.conversation.findFirst({
      where: { id, userId: req.user!.id, archived: false },
    });
    if (!conversation) {
      throw new HttpError(404, 'Conversation not found or archived');
    }

    const userMessage = await prisma.message.create({
      data: {
        role: 'user',
        content,
        model: model || conversation.model,
        conversationId: id,
      },
    });

    const history = await prisma.message.findMany({
      where: { conversationId: id },
      orderBy: { createdAt: 'asc' },
      select: { role: true, content: true },
    });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);
    try {
      const { content: reply, model: usedModel } = await chatCompletion(
        history as any,
        model || conversation.model,
        controller.signal
      );
      const assistantMessage = await prisma.message.create({
        data: {
          role: 'assistant',
          content: reply,
          model: usedModel,
          conversationId: id,
        },
      });
      await prisma.conversation.update({
        where: { id },
        data: { updatedAt: new Date(), model: usedModel },
      });
      res.json({ messages: [userMessage, assistantMessage] });
    } finally {
      clearTimeout(timeout);
    }
  } catch (err) {
    logger.error({ err }, 'Failed to send message');
    next(err);
  }
});

export default router;
