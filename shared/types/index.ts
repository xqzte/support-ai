export type Plan = 'free' | 'pro' | 'enterprise';
export type Tone = 'formal' | 'friendly' | 'casual';
export type Language = 'english' | 'pidgin' | 'yoruba' | 'hausa';
export type LeadStatus = 'new' | 'contacted' | 'converted';
export type LeadSource = 'widget' | 'api';
export type UserRole = 'owner' | 'admin';
export type MessageRole = 'user' | 'assistant' | 'system';

export interface IUser {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  businessId?: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface IBusiness {
  _id: string;
  ownerId: string;
  name: string;
  logo?: string;
  industry: string;
  email: string;
  phone: string;
  website?: string;
  address?: string;
  plan: Plan;
  createdAt: string;
  updatedAt: string;
}

export interface IBot {
  _id: string;
  businessId: string;
  name: string;
  avatar?: string;
  primaryColor: string;
  languages: Language[];
  tone: Tone;
  greeting: string;
  fallbackMessage: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IKBChunk {
  _id?: string;
  text: string;
  embedding: number[];
  source?: string;
}

export interface IKnowledgeBase {
  _id: string;
  botId: string;
  businessId: string;
  chunks: IKBChunk[];
  lastUpdated: string;
}

export interface IMessage {
  role: MessageRole;
  content: string;
  language?: Language;
  timestamp: string;
}

export interface IConversation {
  _id: string;
  botId: string;
  businessId: string;
  sessionId: string;
  messages: IMessage[];
  language?: Language;
  resolved: boolean;
  rating?: number;
  leadCaptured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ILead {
  _id: string;
  businessId: string;
  conversationId?: string;
  name?: string;
  phone?: string;
  email?: string;
  source: LeadSource;
  status: LeadStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  botId: string;
  sessionId: string;
  message: string;
}

export interface BotConfig {
  botId: string;
  name: string;
  avatar?: string;
  primaryColor: string;
  greeting: string;
  languages: Language[];
  tone: Tone;
}

export interface AnalyticsOverview {
  totalConversations: number;
  totalLeads: number;
  activeToday: number;
  avgResponseTime: number;
  resolvedRate: number;
  leadsToday: number;
}

export interface AuthResponse {
  user: IUser;
  accessToken: string;
  refreshToken: string;
}
