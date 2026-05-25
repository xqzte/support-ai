import { io, Socket } from 'socket.io-client';
import { getStyles } from './styles';
import type { BotConfig, ChatMessage } from './types';

function generateSessionId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function timeStr(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const BOT_SVG = `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 2a2 2 0 012 2 2 2 0 01-2 2 2 2 0 01-2-2 2 2 0 012-2m0 4c3.31 0 6 2.69 6 6v3H6v-3c0-3.31 2.69-6 6-6m-4 9h8v1a1 1 0 01-1 1H9a1 1 0 01-1-1v-1z"/></svg>`;
const CHAT_SVG = `<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>`;
const CLOSE_SVG = `<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`;
const SEND_SVG = `<svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>`;

class SupportAIWidget {
  private botId: string;
  private serverUrl: string;
  private sessionId: string;
  private socket: Socket | null = null;
  private config: BotConfig | null = null;
  private messages: ChatMessage[] = [];
  private isOpen = false;
  private isTyping = false;
  private leadCaptured = false;
  private showLeadForm = false;
  private messageCount = 0;

  private container: HTMLDivElement | null = null;
  private chatWindow: HTMLDivElement | null = null;
  private messagesEl: HTMLDivElement | null = null;
  private inputEl: HTMLTextAreaElement | null = null;
  private sendBtn: HTMLButtonElement | null = null;
  private typingEl: HTMLDivElement | null = null;
  private currentBotMsgEl: HTMLDivElement | null = null;

  constructor(botId: string, serverUrl: string) {
    this.botId = botId;
    this.serverUrl = serverUrl;
    this.sessionId = this.getOrCreateSession();
  }

  private getOrCreateSession(): string {
    const key = `sai_session_${this.botId}`;
    let id = sessionStorage.getItem(key);
    if (!id) {
      id = generateSessionId();
      sessionStorage.setItem(key, id);
    }
    return id;
  }

  async init(): Promise<void> {
    try {
      const res = await fetch(`${this.serverUrl}/api/chat/config/${this.botId}`);
      const data = await res.json();
      if (!data.success) return;
      this.config = data.data;
      this.render();
      this.connectSocket();
      this.showGreeting();
    } catch (err) {
      console.error('[SupportAI] Init failed:', err);
    }
  }

  private connectSocket(): void {
    this.socket = io(this.serverUrl, { transports: ['websocket', 'polling'] });

    this.socket.on('connect', () => {
      this.socket!.emit('join', { botId: this.botId, sessionId: this.sessionId });
    });

    this.socket.on('chat:chunk', ({ chunk }: { chunk: string }) => {
      if (!this.currentBotMsgEl) {
        this.hideTying();
        this.currentBotMsgEl = this.createBotMsgEl();
      }
      const bubble = this.currentBotMsgEl.querySelector('.sai-bubble') as HTMLElement;
      if (bubble) bubble.textContent += chunk;
      this.scrollToBottom();
    });

    this.socket.on('chat:done', () => {
      if (this.currentBotMsgEl) {
        const bubble = this.currentBotMsgEl.querySelector('.sai-bubble') as HTMLElement;
        const full = bubble?.textContent ?? '';
        this.messages.push({ role: 'bot', content: full, timestamp: new Date() });
        this.currentBotMsgEl = null;
      }
      this.setTyping(false);
      this.enableInput();
      this.messageCount++;

      if (!this.leadCaptured && this.messageCount >= 3) {
        const TRIGGERS = ['order', 'buy', 'delivery', 'price', 'cost', 'want', 'need'];
        const lastUserMsg = this.messages.filter((m) => m.role === 'user').pop();
        if (lastUserMsg && TRIGGERS.some((t) => lastUserMsg.content.toLowerCase().includes(t))) {
          this.showLeadFormUI();
        }
      }
    });

    this.socket.on('chat:error', () => {
      this.hideTying();
      this.addMessage('bot', 'Sorry, I encountered an error. Please try again.');
      this.enableInput();
    });
  }

  private render(): void {
    const config = this.config!;
    const style = document.createElement('style');
    style.textContent = getStyles(config.primaryColor);
    document.head.appendChild(style);

    this.container = document.createElement('div');
    this.container.className = 'sai-widget';

    this.container.innerHTML = `
      <div class="sai-window" id="sai-window">
        <div class="sai-header">
          <div class="sai-avatar">🤖</div>
          <div class="sai-header-info">
            <div class="sai-header-name">${config.name}</div>
            <div class="sai-header-status">
              <div class="sai-dot"></div>
              Online · Usually replies instantly
            </div>
          </div>
          <button class="sai-close" id="sai-close">${CLOSE_SVG}</button>
        </div>

        <div class="sai-messages" id="sai-messages"></div>

        <div class="sai-lead-form" id="sai-lead-form" style="display:none">
          <div class="sai-lead-title">📞 Get a quick response</div>
          <input class="sai-lead-input" id="sai-lead-name" placeholder="Your name" type="text" />
          <input class="sai-lead-input" id="sai-lead-phone" placeholder="Phone number (e.g. 0812-345-6789)" type="tel" />
          <button class="sai-lead-submit" id="sai-lead-submit">Share Contact</button>
          <span class="sai-lead-skip" id="sai-lead-skip">Skip for now</span>
        </div>

        <div class="sai-input-area">
          <textarea class="sai-input" id="sai-input" placeholder="Type a message..." rows="1"></textarea>
          <button class="sai-send" id="sai-send">${SEND_SVG}</button>
        </div>

        <div class="sai-footer">
          <a href="https://supportai.app" target="_blank">Powered by SupportAI</a>
        </div>
      </div>

      <button class="sai-btn" id="sai-toggle">
        <div class="sai-badge" id="sai-badge"></div>
        ${CHAT_SVG}
      </button>
    `;

    document.body.appendChild(this.container);

    this.chatWindow = document.getElementById('sai-window') as HTMLDivElement;
    this.messagesEl = document.getElementById('sai-messages') as HTMLDivElement;
    this.inputEl = document.getElementById('sai-input') as HTMLTextAreaElement;
    this.sendBtn = document.getElementById('sai-send') as HTMLButtonElement;

    document.getElementById('sai-toggle')!.addEventListener('click', () => this.toggle());
    document.getElementById('sai-close')!.addEventListener('click', () => this.close());
    this.sendBtn!.addEventListener('click', () => this.sendMessage());
    this.inputEl!.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });
    this.inputEl!.addEventListener('input', () => {
      this.inputEl!.style.height = 'auto';
      this.inputEl!.style.height = Math.min(this.inputEl!.scrollHeight, 100) + 'px';
    });

    document.getElementById('sai-lead-submit')!.addEventListener('click', () => this.submitLead());
    document.getElementById('sai-lead-skip')!.addEventListener('click', () => this.hideLeadForm());
  }

  private showGreeting(): void {
    if (this.config?.greeting) {
      setTimeout(() => {
        this.addMessage('bot', this.config!.greeting);
      }, 500);
    }
  }

  private toggle(): void {
    this.isOpen ? this.close() : this.open();
  }

  private open(): void {
    this.isOpen = true;
    this.chatWindow?.classList.add('open');
    const badge = document.getElementById('sai-badge');
    if (badge) badge.classList.remove('show');
    setTimeout(() => this.inputEl?.focus(), 300);
  }

  private close(): void {
    this.isOpen = false;
    this.chatWindow?.classList.remove('open');
  }

  private createBotMsgEl(): HTMLDivElement {
    const msgEl = document.createElement('div');
    msgEl.className = 'sai-msg bot';
    msgEl.innerHTML = `
      <div class="sai-avatar-sm">${BOT_SVG}</div>
      <div>
        <div class="sai-bubble"></div>
        <div class="sai-time">${timeStr(new Date())}</div>
      </div>
    `;
    this.messagesEl?.appendChild(msgEl);
    this.scrollToBottom();
    return msgEl;
  }

  private addMessage(role: 'user' | 'bot', content: string): void {
    const msg: ChatMessage = { role, content, timestamp: new Date() };
    this.messages.push(msg);

    const msgEl = document.createElement('div');
    msgEl.className = `sai-msg ${role}`;

    if (role === 'bot') {
      msgEl.innerHTML = `
        <div class="sai-avatar-sm">${BOT_SVG}</div>
        <div>
          <div class="sai-bubble">${this.escHtml(content)}</div>
          <div class="sai-time">${timeStr(msg.timestamp)}</div>
        </div>
      `;
    } else {
      msgEl.innerHTML = `
        <div>
          <div class="sai-bubble">${this.escHtml(content)}</div>
          <div class="sai-time">${timeStr(msg.timestamp)}</div>
        </div>
      `;
    }

    this.messagesEl?.appendChild(msgEl);
    this.scrollToBottom();

    if (!this.isOpen) {
      const badge = document.getElementById('sai-badge');
      if (badge) badge.classList.add('show');
    }
  }

  private setTyping(show: boolean): void {
    this.isTyping = show;
    if (show) {
      if (!this.typingEl) {
        this.typingEl = document.createElement('div');
        this.typingEl.className = 'sai-msg bot';
        this.typingEl.innerHTML = `
          <div class="sai-avatar-sm">${BOT_SVG}</div>
          <div class="sai-typing"><span></span><span></span><span></span></div>
        `;
        this.messagesEl?.appendChild(this.typingEl);
        this.scrollToBottom();
      }
    } else {
      this.hideTying();
    }
  }

  private hideTying(): void {
    if (this.typingEl) {
      this.typingEl.remove();
      this.typingEl = null;
    }
  }

  private sendMessage(): void {
    const msg = this.inputEl?.value.trim();
    if (!msg || this.isTyping) return;

    this.addMessage('user', msg);
    this.inputEl!.value = '';
    this.inputEl!.style.height = 'auto';
    this.disableInput();
    this.setTyping(true);

    this.socket?.emit('chat:message', {
      botId: this.botId,
      sessionId: this.sessionId,
      message: msg,
    });
  }

  private disableInput(): void {
    if (this.inputEl) this.inputEl.disabled = true;
    if (this.sendBtn) this.sendBtn.disabled = true;
  }

  private enableInput(): void {
    if (this.inputEl) { this.inputEl.disabled = false; this.inputEl.focus(); }
    if (this.sendBtn) this.sendBtn.disabled = false;
  }

  private showLeadFormUI(): void {
    const form = document.getElementById('sai-lead-form');
    if (form) form.style.display = 'block';
  }

  private hideLeadForm(): void {
    const form = document.getElementById('sai-lead-form');
    if (form) form.style.display = 'none';
  }

  private submitLead(): void {
    const name = (document.getElementById('sai-lead-name') as HTMLInputElement)?.value.trim();
    const phone = (document.getElementById('sai-lead-phone') as HTMLInputElement)?.value.trim();

    if (!name && !phone) return;

    this.hideLeadForm();
    this.leadCaptured = true;

    const msg = name ? `My name is ${name}${phone ? ` and my number is ${phone}` : ''}` : `My phone number is ${phone}`;
    this.inputEl!.value = msg;
    this.sendMessage();
  }

  private scrollToBottom(): void {
    if (this.messagesEl) {
      this.messagesEl.scrollTop = this.messagesEl.scrollHeight;
    }
  }

  private escHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/\n/g, '<br>');
  }
}

function init(): void {
  // Primary: data-bot-id attribute on the script tag
  const scriptByAttr = document.querySelector<HTMLScriptElement>('script[data-bot-id]');
  if (scriptByAttr) {
    const botId = scriptByAttr.getAttribute('data-bot-id');
    if (!botId) return;
    const src = scriptByAttr.src;
    const serverUrl = src.replace(/\/widget(\.js|\/[^/]+\.js).*/, '');
    const widget = new SupportAIWidget(botId, serverUrl);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => widget.init());
    } else {
      widget.init();
    }
    return;
  }

  // Fallback: extract botId from URL path /widget/BOT_ID.js
  const scripts = document.querySelectorAll<HTMLScriptElement>('script[src*="/widget/"]');
  const src = scripts[scripts.length - 1]?.src;
  if (!src) return;

  const match = src.match(/\/widget\/([^.]+)\.js/);
  const botId = match?.[1];
  if (!botId) return;

  const serverUrl = src.replace(/\/widget\/.*/, '');
  const widget = new SupportAIWidget(botId, serverUrl);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => widget.init());
  } else {
    widget.init();
  }
}

init();
