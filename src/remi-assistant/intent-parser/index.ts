import { parseQuickCapture } from '@/reminder-domain/quick-capture/parser';

export interface BotIntent {
  type: 'help' | 'today' | 'add' | 'remind' | 'habits' | 'stats' | 'unknown';
  payload?: string;
}

export function parseIntent(text: string): BotIntent {
  const lower = text.trim().toLowerCase();
  if (lower === '/start' || lower === '/help') return { type: 'help' };
  if (lower === '/today') return { type: 'today' };
  if (lower === '/habits') return { type: 'habits' };
  if (lower === '/stats') return { type: 'stats' };
  if (lower.startsWith('/add ')) return { type: 'add', payload: text.slice(5) };
  if (lower.startsWith('/remind ')) return { type: 'remind', payload: text.slice(8) };
  // Free-form: try quick capture
  const parsed = parseQuickCapture(text);
  if (parsed.date || parsed.time || parsed.rrule) {
    return { type: 'add', payload: text };
  }
  return { type: 'unknown' };
}
