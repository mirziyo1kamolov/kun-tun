'use client';
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/persistence/database';
import { useAppStore } from '@/shared/lib/store';
import { useTranslation } from '@/shared/hooks/useTranslation';
import { format } from 'date-fns';
import { Check, Plus, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { ReminderForm } from '@/reminder-domain/reminder-engine/form';
import { TaskForm } from '@/task-domain/task-engine/form';
import { DraggableTimeline } from '@/today-experience/daily-timeline/DraggableTimeline';

export default function TodayPage() {
  const { t } = useTranslation();
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const [now, setNow] = useState<Date | null>(null);
  const [showReminderForm, setShowReminderForm] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);

  useEffect(() => {
    setNow(new Date());
    const i = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(i);
  }, []);

  const todayStr = now ? format(now, 'yyyy-MM-dd') : '';

  const todayReminders = useLiveQuery(
    () => workspaceId && todayStr
      ? db.reminders.where('workspaceId').equals(workspaceId)
          .filter((r) => r.date === todayStr && r.status === 'scheduled').toArray()
      : [],
    [workspaceId, todayStr]
  ) ?? [];

  const todayTasks = useLiveQuery(
    () => workspaceId && todayStr
      ? db.tasks.where('workspaceId').equals(workspaceId).filter((tk) => {
          if (tk.status === 'completed' || tk.status === 'archived') return false;
          if (!tk.dueDate && !tk.plannedStart) return tk.status === 'inbox';
          const d = new Date(tk.dueDate ?? tk.plannedStart!);
          return format(d, 'yyyy-MM-dd') === todayStr;
        }).toArray()
      : [],
    [workspaceId, todayStr]
  ) ?? [];

  if (!now) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="h-8 w-40 rounded bg-[var(--border)] animate-pulse mb-4" />
        <div className="h-4 w-56 rounded bg-[var(--border)] animate-pulse" />
      </div>
    );
  }

  const timelineItems = [
    ...todayReminders.map((r) => ({
      id: r.id, kind: 'reminder' as const, title: r.title, time: r.time,
    })),
    ...todayTasks.filter((tk) => tk.plannedStart).map((tk) => ({
      id: tk.id, kind: 'task' as const, title: tk.title,
      time: format(new Date(tk.plannedStart!), 'HH:mm'),
    })),
  ];

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
        <div>
          <p className="text-xs sm:text-sm text-[var(--muted)]">{format(now, 'EEEE, d MMMM')}</p>
          <h1 className="font-heading text-2xl sm:text-3xl font-semibold mt-1">{t.nav.today}</h1>
        </div>
        <div className="font-mono-time text-xl sm:text-2xl font-semibold">{format(now, 'HH:mm')}</div>
      </div>

      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        <button onClick={() => setShowReminderForm(true)}
          className="flex items-center gap-1.5 shrink-0 rounded-full bg-carbon text-paper px-4 py-2 text-sm font-medium">
          <Plus size={16} /> Eslatma
        </button>
        <button onClick={() => setShowTaskForm(true)}
          className="flex items-center gap-1.5 shrink-0 rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium">
          <Plus size={16} /> Vazifa
        </button>
      </div>

      <DraggableTimeline items={timelineItems} date={todayStr} />

      {todayTasks.filter((tk) => !tk.plannedStart).length > 0 && (
        <div className="mt-8">
          <h2 className="font-heading font-semibold text-lg mb-3">Rejasiz vazifalar</h2>
          <div className="space-y-2">
            {todayTasks.filter((tk) => !tk.plannedStart).map((tk) => (
              <div key={tk.id}
                className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
                <button onClick={async () => {
                  await db.tasks.update(tk.id, { status: 'completed', completedAt: Date.now(), updatedAt: Date.now() });
                }}
                  className="w-5 h-5 rounded-full border-2 border-[var(--border)] hover:border-lime shrink-0" />
                <span className="flex-1 truncate text-sm">{tk.title}</span>
                <ChevronRight size={16} className="text-[var(--muted)] shrink-0" />
              </div>
            ))}
          </div>
        </div>
      )}

      {showReminderForm && <ReminderForm onClose={() => setShowReminderForm(false)} />}
      {showTaskForm && <TaskForm onClose={() => setShowTaskForm(false)} />}
    </div>
  );
}
