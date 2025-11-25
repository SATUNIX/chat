import fetch from 'node-fetch';
import env from '../config/env.js';
import logger from '../utils/logger.js';

type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string };

export const chatCompletion = async (
  messages: ChatMessage[],
  modelOverride?: string,
  signal?: AbortSignal
) => {
  const model = modelOverride || env.OPENAI_MODEL;
  const url = `${env.OPENAI_API_BASE}/chat/completions`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.2,
      }),
      signal,
    });

    if (!res.ok) {
      const text = await res.text();
      logger.error(
        { status: res.status, body: text, openaiApiKey: 'redacted' },
        'Upstream OpenAI-compatible API error'
      );
      throw new Error('Model API request failed');
    }
    const data = (await res.json()) as {
      choices: { message: { content: string; role: 'assistant' } }[];
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('Model did not return a response');
    }
    return { content, model };
  } catch (err) {
    logger.error({ err }, 'chatCompletion error');
    throw err;
  }
};

export type { ChatMessage };
