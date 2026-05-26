export interface BotConfig {
    botId: string;
    name: string;
    avatar?: string;
    primaryColor: string;
    greeting: string;
    languages: string[];
    tone: string;
}
export interface ChatMessage {
    role: 'user' | 'bot';
    content: string;
    timestamp: Date;
}
export interface WidgetOptions {
    botId: string;
    serverUrl?: string;
}
