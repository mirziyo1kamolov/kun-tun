'use client';
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/persistence/database';
import { useAppStore } from '@/shared/lib/store';
import { useTranslation } from '@/shared/hooks/useTranslation';
import { format, subDays } from 'date-fns';
import { Plus, Check, Trash2 } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { toast } from 'sonner';

export default function HabitsPage() {
  const { t } = useTranslation();
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [today, setToday] = useState<string | null>(null);
  const [last7Days, setLast7Days] = useState<string[]>([]);

  useEffect(() => {
    const d = new Date();
    setToday(format(d, 'yyyy-MM-dd'));
    setLast7Days(Array.from({ length: 7 }, (_, i) => format(subDays(d, 6 - i), 'yyyy-MM-dd')));
  }, []);

  const habits = useLiveQuery(
    () => workspaceId
      ? db.habits.where('workspaceId').equals(workspaceId).filter((h) => h.active).toArray()
      : [],
    [workspaceId]
  ) ?? [];

  const checkins = useLiveQuery(() => db.habitCheckins.toArray(), []) ?? [];

  if (!today) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="h-8 w-40 rounded bg-[var(--border)] animate-pulse" />
      </div>
    );
  }

  async function handleCreate() {
    if (!workspaceId || !newName.trim() || !today) return;
    await db.habits.add({
      id: crypto.randomUUID(),
      workspaceId,
      name: newName.trim(),
      icon: 'circle',
      color: '#C8F560',
      startDate: today,
      frequency: 'daily',
      frequencyConfig: {},
      targetType: 'yes_no',
      active: true,
      createdAt: Date.now(),
    });
    setNewName(''); setCreating(false);
    toast.success('Odat yaratildi');
  }

  async function toggleCheckin(habitId: string, date: string) {
    const existing = checkins.find((c) => c.habitId === habitId && c.date === date);
    if (existing) await db.habitCheckins.delete(existing.id);
    else await db.habitCheckins.add({
      id: crypto.randomUUID(), habitId, date, value: 1, skipped: false, createdAt: Date.now(),
    });
  }

  async function deleteHabit(id: string) {
    if (!confirm('Odat o‘chirilsinmi?')) return;
    await db.habits.delete(id);
    toast.success('O‘chirildi');
  }

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-xl sm:text-2xl font-semibold">{t.habits.title}</h1>
        <button onClick={() => setCreating(!creating)}
          className="flex items-center gap-1.5 rounded-full bg-carbon text-paper px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium">
          <Plus size={16} /> <span className="hidden sm:inline">{t.habits.newHabit}</span>
        </button>
      </div>

      {creating && (
        <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <input value={newName} onChange={(e) => setNewName(e.target.value)}
            placeholder="Odat nomi"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-lime"
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()} />
          <div className="mt-3 flex gap-2">
            <button onClick={handleCreate} className="rounded-lg bg-lime text-carbon px-4 py-2 text-sm font-medium">Yaratish</button>
            <button onClick={() => { setCreating(false); setNewName(''); }}
              className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm">Bekor</button>
          </div>
        </div>
      )}

      {habits.length === 0 ? (
        <div className="text-center py-12 rounded-2xl border border-dashed border-[var(--border)]">
          <p className="text-[var(--muted)] text-sm sm:text-base">Hali odatlar yo‘q.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {habits.map((h) => {
            const habitCheckins = checkins.filter((c) => c.habitId === h.id);
            const todayDone = habitCheckins.some((c) => c.date === today);
            const streak = (() => {
              let s = 0;
              for (let i = 0; i < 30; i++) {
                const d = format(subDays(new Date(), i), 'yyyy-MM-dd');
                if (habitCheckins.some((c) => c.date === d)) s++;
                else if (i > 0) break;
              }
              return s;
            })();

            return (
              <div key={h.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="min-w-0">
                    <h3 className="font-medium truncate">{h.name}</h3>
                    <p className="text-xs text-[var(--muted)]">{t.habits.streak}: {streak} kun</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => toggleCheckin(h.id, today)}
                      className={cn('w-10 h-10 rounded-full flex items-center justify-center transition',
                        todayDone ? 'bg-lime text-carbon' : 'border-2 border-[var(--border)] hover:border-lime')}>
                      {todayDone ? <Check size={18} /> : <Plus size={18} />}
                    </button>
                    <button onClick={() => deleteHabit(h.id)}
                      className="p-1.5 rounded hover:bg-[var(--border)] text-red-500">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="flex gap-1">
                  {last7Days.map((d) => {
                    const done = habitCheckins.some((c) => c.date === d);
                    return (
                      <button key={d} onClick={() => toggleCheckin(h.id, d)}
                        className={cn('flex-1 h-7 rounded text-[10px] font-mono-time transition',
                          done ? 'bg-lime text-carbon' : 'bg-[var(--bg)] text-[var(--muted)] hover:bg-[var(--border)]')}>
                        {d.slice(8)}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
