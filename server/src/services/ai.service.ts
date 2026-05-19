import { GoogleGenerativeAI } from '@google/generative-ai';
import Groq from 'groq-sdk';
import { env } from '../config/env';

const geminiClient = new GoogleGenerativeAI(env.GEMINI_API_KEY);
const groqClient = env.GROQ_API_KEY ? new Groq({ apiKey: env.GROQ_API_KEY }) : null;

let geminiQuotaExhausted = false;
let geminiQuotaResetTime: number | null = null;

function checkGeminiQuota(): boolean {
  if (geminiQuotaResetTime && Date.now() > geminiQuotaResetTime) {
    geminiQuotaExhausted = false;
    geminiQuotaResetTime = null;
  }
  return !geminiQuotaExhausted;
}

export async function generateResponse(
  systemPrompt: string,
  userMessage: string,
  history: Array<{ role: 'user' | 'model'; parts: [{ text: string }] }> = []
): Promise<string> {
  if (checkGeminiQuota()) {
    try {
      const model = geminiClient.getGenerativeModel({
        model: 'gemini-2.0-flash-lite',
        systemInstruction: systemPrompt,
      });

      const chat = model.startChat({ history });
      const result = await chat.sendMessage(userMessage);
      return result.response.text();
    } catch (err: unknown) {
      const error = err as { status?: number; message?: string };
      if (error?.status === 429 || error?.message?.includes('quota')) {
        geminiQuotaExhausted = true;
        geminiQuotaResetTime = Date.now() + 60 * 60 * 1000;
        console.warn('Gemini quota exhausted, switching to Groq fallback');
      } else {
        console.error('Gemini error:', err);
        throw err;
      }
    }
  }

  if (!groqClient) {
    throw new Error('AI service unavailable: no fallback configured');
  }

  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: systemPrompt },
    ...history.map((h) => ({
      role: h.role === 'model' ? ('assistant' as const) : ('user' as const),
      content: h.parts[0].text,
    })),
    { role: 'user', content: userMessage },
  ];

  const completion = await groqClient.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages,
    max_tokens: 1024,
    temperature: 0.7,
  });

  return completion.choices[0]?.message?.content ?? '';
}

export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const url = `https://generativelanguage.googleapis.com/v1/models/gemini-embedding-001:embedContent?key=${env.GEMINI_API_KEY}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: { parts: [{ text }] } }),
    });
    if (!res.ok) throw new Error(`Embedding API ${res.status}: ${await res.text()}`);
    const data = await res.json() as { embedding: { values: number[] } };
    return data.embedding.values;
  } catch (err) {
    console.error('Embedding error:', err);
    return [];
  }
}

export async function* generateStreamResponse(
  systemPrompt: string,
  userMessage: string,
  history: Array<{ role: 'user' | 'model'; parts: [{ text: string }] }> = []
): AsyncGenerator<string> {
  if (checkGeminiQuota()) {
    try {
      const model = geminiClient.getGenerativeModel({
        model: 'gemini-2.0-flash-lite',
        systemInstruction: systemPrompt,
      });

      const chat = model.startChat({ history });
      const result = await chat.sendMessageStream(userMessage);

      for await (const chunk of result.stream) {
        const text = chunk.text();
        if (text) yield text;
      }
      return;
    } catch (err: unknown) {
      const error = err as { status?: number; message?: string };
      if (error?.status === 429 || error?.message?.includes('quota')) {
        geminiQuotaExhausted = true;
        geminiQuotaResetTime = Date.now() + 60 * 60 * 1000;
      } else {
        throw err;
      }
    }
  }

  if (!groqClient) throw new Error('AI service unavailable');

  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: systemPrompt },
    ...history.map((h) => ({
      role: h.role === 'model' ? ('assistant' as const) : ('user' as const),
      content: h.parts[0].text,
    })),
    { role: 'user', content: userMessage },
  ];

  const stream = await groqClient.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages,
    max_tokens: 1024,
    temperature: 0.7,
    stream: true,
  });

  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content;
    if (text) yield text;
  }
}
