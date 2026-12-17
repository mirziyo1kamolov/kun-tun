'use client';
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/persistence/database';
import { useAppStore } from '@/shared/lib/store';
import { startOfWeek, endOfWeek, format } from 'date-fns';

export default function WeeklyReviewPage() {
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const [range, setRange] = useState<{ ws: number; we: number; label: string } | null>(null);

  useEffect(() => {
    const ws = startOfWeek(new Date(), { weekStartsOn: 1 });
    const we = endOfWeek(new Date(), { weekStartsOn: 1 });
    setRange({
      ws: ws.getTime(),
      we: we.getTime(),
      label: `${format(ws, 'd MMM')} — ${format(we, 'd MMM yyyy')}`,
    });
  }, []);

  const stats = useLiveQuery(async () => {
    if (!workspaceId || !range) return null;
    const [tasks, reminders, focus] = await Promise.all([
      db.tasks.where('workspaceId').equals(workspaceId).toArray(),
      db.reminders.where('workspaceId').equals(workspaceId).toArray(),
      db.focusSessions.where('workspaceId').equals(workspaceId).toArray(),
    ]);
    return {
      tasksCompleted: tasks.filter((t) => t.completedAt && t.completedAt >= range.ws && t.completedAt <= range.we).length,
      tasksCreated: tasks.filter((t) => t.createdAt >= range.ws && t.createdAt <= range.we).length,
      remindersDue: reminders.filter((r) => {
        const d = new Date(r.date).getTime();
        return d >= range.ws && d <= range.we;
      }).length,
      focusMinutes: Math.round(
        focus.filter((f) => f.state === 'completed' && f.completedAt && f.completedAt >= range.ws && f.completedAt <= range.we)
          .reduce((a, f) => a + (f.actualElapsed || 0), 0) / 60000
      ),
    };
  }, [workspaceId, range]);

  if (!range || !stats) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="h-8 w-48 rounded bg-[var(--border)] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6">
      <h1 className="font-heading text-xl sm:text-2xl font-semibold mb-1">Haftalik hisobot</h1>
      <p className="text-xs sm:text-sm text-[var(--muted)] mb-6">{range.label}</p>
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {[
          { v: stats.tasksCompleted, l: 'Bajarilgan vazifalar' },
          { v: stats.tasksCreated, l: 'Yaratilgan vazifalar' },
          { v: stats.remindersDue, l: 'Eslatmalar' },
          { v: stats.focusMinutes, l: 'Fokus daqiqalari' },
        ].map(({ v, l }) => (
          <div key={l} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="text-2xl sm:text-3xl font-heading font-semibold">{v}</div>
            <div className="text-xs text-[var(--muted)] mt-1">{l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
