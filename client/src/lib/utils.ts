import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

export function formatDateTime(date: string | Date): string {
  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function formatRelativeTime(date: string | Date): string {
  const now = Date.now();
  const then = new Date(date).getTime();
  const diff = now - then;

  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
  return formatDate(date);
}

export function generateSessionId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function truncate(str: string, maxLen: number): string {
  return str.length > maxLen ? str.slice(0, maxLen) + '...' : str;
}

export function getLanguageLabel(lang: string): string {
  const map: Record<string, string> = {
    english: 'English',
    pidgin: 'Pidgin',
    yoruba: 'Yoruba',
    hausa: 'Hausa',
  };
  return map[lang] ?? lang;
}

export function getLanguageFlag(lang: string): string {
  const map: Record<string, string> = {
    english: '🇬🇧',
    pidgin: '🇳🇬',
    yoruba: '🟢',
    hausa: '🟡',
  };
  return map[lang] ?? '🌐';
}

export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    new: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    contacted: 'bg-gold-100 text-gold-700 dark:bg-gold-900/30 dark:text-gold-400',
    converted: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400',
    free: 'bg-slate-100 text-slate-600',
    pro: 'bg-primary-100 text-primary-700',
    enterprise: 'bg-gold-100 text-gold-700',
  };
  return map[status] ?? 'bg-slate-100 text-slate-600';
}
