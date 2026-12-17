'use client';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/persistence/database';
import { useAppStore } from '@/shared/lib/store';
import { useTranslation } from '@/shared/hooks/useTranslation';

export default function InsightsPage() {
  const { t } = useTranslation();
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);

  const data = useLiveQuery(async () => {
    if (!workspaceId) return null;
    const [reminders, tasks, habits, checkins, focus] = await Promise.all([
      db.reminders.where('workspaceId').equals(workspaceId).toArray(),
      db.tasks.where('workspaceId').equals(workspaceId).toArray(),
      db.habits.where('workspaceId').equals(workspaceId).toArray(),
      db.habitCheckins.toArray(),
      db.focusSessions.where('workspaceId').equals(workspaceId).toArray(),
    ]);
    const totalFocusMs = focus.filter((f) => f.state === 'completed').reduce((a, f) => a + (f.actualElapsed || 0), 0);
    const completedTasks = tasks.filter((tk) => tk.status === 'completed').length;
    return {
      reminders: reminders.length,
      tasks: tasks.length,
      completedTasks,
      habits: habits.length,
      checkins: checkins.length,
      focusSessions: focus.length,
      totalFocusMinutes: Math.round(totalFocusMs / 60000),
    };
  }, [workspaceId]);

  if (!data) return <div className="p-6">Yuklanmoqda...</div>;

  const stats = [
    { label: 'Eslatmalar', value: data.reminders },
    { label: 'Vazifalar', value: `${data.completedTasks} / ${data.tasks}` },
    { label: 'Odatlar', value: data.habits },
    { label: 'Check-inlar', value: data.checkins },
    { label: 'Fokus sessiyalari', value: data.focusSessions },
    { label: 'Fokus daqiqalari', value: data.totalFocusMinutes },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-6">
      <h1 className="font-heading text-2xl font-semibold mb-6">{t.nav.insights}</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="text-3xl font-heading font-semibold">{s.value}</div>
            <div className="text-xs text-[var(--muted)] mt-1">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
