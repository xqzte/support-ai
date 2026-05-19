import { Bot } from '../models/Bot';
import { Business } from '../models/Business';
import { Conversation } from '../models/Conversation';
import { Lead } from '../models/Lead';
import { retrieveRelevantChunks } from './kb.service';
import { generateStreamResponse } from './ai.service';
import { detectLanguage, getLanguageInstructions, DetectedLanguage } from '../utils/language.util';
import mongoose from 'mongoose';

const LEAD_TRIGGERS = [
  'order', 'buy', 'purchase', 'book', 'reserve', 'pay', 'delivery', 'deliver',
  'want', 'need', 'interested', 'how much', 'price', 'cost', 'get',
];

function shouldCaptureLead(message: string, messageCount: number): boolean {
  if (messageCount < 3) return false;
  const lower = message.toLowerCase();
  return LEAD_TRIGGERS.some((t) => lower.includes(t));
}

function buildSystemPrompt(
  businessName: string,
  botName: string,
  tone: string,
  language: DetectedLanguage,
  ragContext: string,
  greeting: string,
  fallbackMessage: string
): string {
  const langInstructions = getLanguageInstructions(language);
  const toneDesc =
    tone === 'formal'
      ? 'Be professional and formal.'
      : tone === 'casual'
      ? 'Be very casual and friendly.'
      : 'Be warm, friendly, and approachable.';

  return `You are ${botName}, a customer support assistant for ${businessName}.

${toneDesc}
${langInstructions}

CRITICAL RULES:
1. ONLY answer questions using the provided KNOWLEDGE BASE CONTEXT below.
2. If the answer is not in the context, say you don't have that information and suggest the customer contact the business directly.
3. Never make up information about products, prices, or policies.
4. When a customer shows purchase intent (ordering, asking prices, delivery), naturally ask for their name and phone number. Do NOT be pushy. Work it into the conversation.
5. Keep responses concise — max 3-4 sentences unless listing items.
6. Default greeting: "${greeting}"
7. If completely stuck: "${fallbackMessage}"

KNOWLEDGE BASE CONTEXT:
${ragContext || 'No knowledge base content available. Direct customers to contact the business.'}

Remember: You are ${botName} for ${businessName}. Stay in character.`;
}

export async function processMessage(
  botId: string,
  sessionId: string,
  userMessage: string,
  onChunk: (chunk: string) => void
): Promise<{ language: DetectedLanguage; leadCaptured: boolean; fullResponse: string }> {
  const bot = await Bot.findById(botId);
  if (!bot) throw new Error('Bot not found');

  const business = await Business.findById(bot.businessId);
  if (!business) throw new Error('Business not found');

  const language = detectLanguage(userMessage);

  let conversation = await Conversation.findOne({ botId, sessionId });
  if (!conversation) {
    conversation = await Conversation.create({
      botId: new mongoose.Types.ObjectId(botId),
      businessId: bot.businessId,
      sessionId,
      language,
    });
  }

  const ragContext = await retrieveRelevantChunks(botId, userMessage);

  const history = conversation.messages.slice(-10).map((m) => ({
    role: m.role === 'user' ? ('user' as const) : ('model' as const),
    parts: [{ text: m.content }] as [{ text: string }],
  }));

  const systemPrompt = buildSystemPrompt(
    business.name,
    bot.name,
    bot.tone,
    language,
    ragContext,
    bot.greeting,
    bot.fallbackMessage
  );

  conversation.messages.push({
    role: 'user',
    content: userMessage,
    language,
    timestamp: new Date(),
  });

  let fullResponse = '';
  for await (const chunk of generateStreamResponse(systemPrompt, userMessage, history)) {
    fullResponse += chunk;
    onChunk(chunk);
  }

  conversation.messages.push({
    role: 'assistant',
    content: fullResponse,
    language,
    timestamp: new Date(),
  });

  const messageCount = conversation.messages.filter((m) => m.role === 'user').length;
  let leadCaptured = false;

  const phoneMatch = userMessage.match(/(\+?234|0)[789]\d{9}/);
  const emailMatch = userMessage.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const nameInContext =
    conversation.messages.some((m) => m.content.toLowerCase().includes('my name is')) ||
    userMessage.toLowerCase().startsWith('i am ') ||
    userMessage.toLowerCase().startsWith("i'm ");

  if ((phoneMatch || emailMatch) && !conversation.leadCaptured) {
    const existingLead = await Lead.findOne({
      businessId: bot.businessId,
      conversationId: conversation._id,
    });

    if (!existingLead) {
      await Lead.create({
        businessId: bot.businessId,
        conversationId: conversation._id,
        phone: phoneMatch?.[0],
        email: emailMatch?.[0],
        source: 'widget',
        status: 'new',
      });
      conversation.leadCaptured = true;
      leadCaptured = true;
    }
  } else if (shouldCaptureLead(userMessage, messageCount) && !conversation.leadCaptured) {
    leadCaptured = false;
  }

  await conversation.save();

  return { language, leadCaptured, fullResponse };
}

export async function getBotConfig(botId: string) {
  const bot = await Bot.findById(botId).lean();
  if (!bot || !bot.isActive) return null;
  return {
    botId: bot._id.toString(),
    name: bot.name,
    avatar: bot.avatar,
    primaryColor: bot.primaryColor,
    greeting: bot.greeting,
    languages: bot.languages,
    tone: bot.tone,
  };
}
