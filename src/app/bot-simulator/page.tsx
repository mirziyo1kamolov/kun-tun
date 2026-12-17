'use client';
import { useState, useEffect, useRef } from 'react';
import { db } from '@/persistence/database';
import { useAppStore } from '@/shared/lib/store';
import { parseIntent } from '@/remi-assistant/intent-parser';
import { parseQuickCapture } from '@/reminder-domain/quick-capture/parser';
import { format } from 'date-fns';
import { Send } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

interface Message {
  id: string;
  role: 'user' | 'bot';
  text: string;
  time: number;
}

export default function BotSimulatorPage() {
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const [messages, setMessages] = useState<Message[]>([
    { id: 'welcome', role: 'bot', text: 'Salom! Men Remi — sizning yordamchingizman. /help buyrug‘ini sinab ko‘ring.', time: Date.now() },
  ]);
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend() {
    const text = input.trim();
    if (!text) return;
    setInput('');

    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', text, time: Date.now() };
    setMessages((m) => [...m, userMsg]);

    const intent = parseIntent(text);
    let reply = '';

    if (intent.type === 'help') {
      reply = `Buyruqlar:\n/add <matn> — eslatma yaratish\n/today — bugungi reja\n/habits — odatlar\n/stats — statistika\nYoki erkin yozing: "Ertaga soat 09:00 da dars"`;
    } else if (intent.type === 'today') {
      const today = format(new Date(), 'yyyy-MM-dd');
      const reminders = workspaceId
        ? await db.reminders.where('workspaceId').equals(workspaceId).filter((r) => r.date === today).toArray()
        : [];
      reply = reminders.length === 0
        ? 'Bugun hech qanday eslatma yo‘q.'
        : `Bugungi eslatmalar (${reminders.length}):\n` + reminders.map((r) => `• ${r.time ?? ''} ${r.title}`).join('\n');
    } else if (intent.type === 'add' || intent.type === 'remind') {
      if (!workspaceId) { reply = 'Workspace topilmadi.'; }
      else {
        const parsed = parseQuickCapture(intent.payload ?? text);
        if (parsed.ambiguous) {
          reply = `Aniq emas: "${parsed.title}". Iltimos, sana yoki vaqt qo‘shing. Masalan: "Ertaga soat 09:00 da ${parsed.title}"`;
        } else {
          await db.reminders.add({
            id: crypto.randomUUID(),
            workspaceId,
            title: parsed.title,
            date: parsed.date ?? format(new Date(), 'yyyy-MM-dd'),
            time: parsed.time,
            timezone: 'Asia/Tashkent',
            allDay: !parsed.time,
            priority: parsed.priority ?? null,
            rrule: parsed.rrule,
            notificationOffsets: [0],
            status: 'scheduled',
            createdAt: Date.now(),
            updatedAt: Date.now(),
          });
          reply = `✅ Eslatma yaratildi:\n📌 ${parsed.title}\n📅 ${parsed.date ?? 'bugun'}${parsed.time ? ' ⏰ ' + parsed.time : ''}${parsed.rrule ? ' 🔁 ' + parsed.rrule : ''}`;
        }
      }
    } else if (intent.type === 'habits') {
      const habits = workspaceId
        ? await db.habits.where('workspaceId').equals(workspaceId).filter((h) => h.active).toArray()
        : [];
      reply = habits.length === 0
        ? 'Hali odatlar yo‘q.'
        : `Odatlaringiz (${habits.length}):\n` + habits.map((h) => `• ${h.name}`).join('\n');
    } else if (intent.type === 'stats') {
      const [remCount, taskCount, habitCount, focusCount] = await Promise.all([
        db.reminders.count(),
        db.tasks.count(),
        db.habits.count(),
        db.focusSessions.count(),
      ]);
      reply = `📊 Statistika:\n• Eslatmalar: ${remCount}\n• Vazifalar: ${taskCount}\n• Odatlar: ${habitCount}\n• Fokus sessiyalari: ${focusCount}`;
    } else {
      reply = 'Tushunmadim. /help ni sinab ko‘ring yoki "Ertaga soat 09:00 da uchrashuv" deb yozing.';
    }

    const botMsg: Message = { id: crypto.randomUUID(), role: 'bot', text: reply, time: Date.now() + 1 };
    setMessages((m) => [...m, botMsg]);
  }

  return (
    <div className="max-w-md mx-auto h-[calc(100vh-4rem)] flex flex-col border-x border-[var(--border)]">
      {/* Header */}
      <div className="p-4 border-b border-[var(--border)] flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-lime flex items-center justify-center text-carbon font-heading font-bold">
          R
        </div>
        <div>
          <div className="font-medium">Remi</div>
          <div className="text-xs text-[var(--muted)]">Lokal yordamchi</div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.map((m) => (
          <div key={m.id}
            className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
            <div className={cn(
              'max-w-[80%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap',
              m.role === 'user'
                ? 'bg-carbon text-paper rounded-br-sm'
                : 'bg-[var(--surface)] border border-[var(--border)] rounded-bl-sm'
            )}>
              {m.text}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-[var(--border)] flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Xabar yozing..."
          className="flex-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-lime"
        />
        <button onClick={handleSend}
          className="w-10 h-10 rounded-full bg-carbon text-paper flex items-center justify-center">
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
