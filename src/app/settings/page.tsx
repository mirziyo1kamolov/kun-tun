'use client';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { useAppStore, type Language } from '@/shared/lib/store';
import { useTranslation } from '@/shared/hooks/useTranslation';
import { db } from '@/persistence/database';
import { seedDemo } from '@/persistence/database/demo';
import { toast } from 'sonner';
import { Download, Trash2, Sun, Moon, Monitor, Sparkles } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

export default function SettingsPage() {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const timeFormat = useAppStore((s) => s.timeFormat);
  const setTimeFormat = useAppStore((s) => s.setTimeFormat);
  const weekStart = useAppStore((s) => s.weekStart);
  const setWeekStart = useAppStore((s) => s.setWeekStart);
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  async function handleExport() {
    const data = {
      exportedAt: new Date().toISOString(),
      workspaces: await db.workspaces.toArray(),
      tasks: await db.tasks.toArray(),
      reminders: await db.reminders.toArray(),
      projects: await db.projects.toArray(),
      categories: await db.categories.toArray(),
      habits: await db.habits.toArray(),
      habitCheckins: await db.habitCheckins.toArray(),
      focusSessions: await db.focusSessions.toArray(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reminderbot-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Zaxira nusxa yuklab olindi');
  }

  async function handleSeedDemo() {
    if (!workspaceId) return;
    if (!confirm('Demo ma’lumotlar qo‘shiladi. Davom etasizmi?')) return;
    await seedDemo(workspaceId);
    toast.success('Demo ma’lumotlar qo‘shildi');
  }

  async function handleClearAll() {
    if (!confirm('Barcha ma’lumotlar o‘chiriladi. Davom etasizmi?')) return;
    await Promise.all([
      db.workspaces.clear(), db.tasks.clear(), db.reminders.clear(),
      db.projects.clear(), db.categories.clear(), db.habits.clear(),
      db.habitCheckins.clear(), db.focusSessions.clear(),
      db.notifications.clear(), db.dailyPlans.clear(),
    ]);
    toast.success('Barcha ma’lumotlar o‘chirildi');
    location.reload();
  }

  if (!mounted) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-6 py-6 space-y-4 sm:space-y-6">
      <h1 className="font-heading text-xl sm:text-2xl font-semibold">{t.nav.settings}</h1>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h2 className="font-medium mb-3 text-sm sm:text-base">{t.settings.language}</h2>
        <div className="flex flex-wrap gap-2">
          {([['uz', "O‘zbekcha"], ['ru', 'Русский'], ['en', 'English']] as [Language, string][]).map(([code, label]) => (
            <button key={code} onClick={() => setLanguage(code)}
              className={cn('px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm border',
                language === code ? 'bg-lime text-carbon border-lime font-medium' : 'border-[var(--border)]')}>
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h2 className="font-medium mb-3 text-sm sm:text-base">{t.settings.theme}</h2>
        <div className="flex flex-wrap gap-2">
          {([
            ['light', t.settings.light, Sun],
            ['dark', t.settings.dark, Moon],
            ['system', t.settings.system, Monitor],
          ] as const).map(([val, label, Icon]) => (
            <button key={val} onClick={() => setTheme(val)}
              className={cn('flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm border',
                theme === val ? 'bg-lime text-carbon border-lime font-medium' : 'border-[var(--border)]')}>
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h2 className="font-medium mb-3 text-sm sm:text-base">Vaqt formati</h2>
        <div className="flex gap-2">
          {(['12h', '24h'] as const).map((f) => (
            <button key={f} onClick={() => setTimeFormat(f)}
              className={cn('px-4 py-2 rounded-lg text-xs sm:text-sm border',
                timeFormat === f ? 'bg-lime text-carbon border-lime font-medium' : 'border-[var(--border)]')}>
              {f}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h2 className="font-medium mb-3 text-sm sm:text-base">Hafta boshi</h2>
        <div className="flex gap-2">
          {([[1, 'Dushanba'], [0, 'Yakshanba']] as [0 | 1, string][]).map(([v, label]) => (
            <button key={v} onClick={() => setWeekStart(v)}
              className={cn('px-4 py-2 rounded-lg text-xs sm:text-sm border',
                weekStart === v ? 'bg-lime text-carbon border-lime font-medium' : 'border-[var(--border)]')}>
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h2 className="font-medium mb-3 text-sm sm:text-base">{t.settings.data}</h2>
        <div className="flex flex-col gap-2">
          <button onClick={handleExport}
            className="flex items-center justify-center sm:justify-start gap-2 rounded-lg bg-carbon text-paper px-4 py-2.5 text-sm font-medium self-start">
            <Download size={16} /> {t.settings.backup} (JSON)
          </button>
          <button onClick={handleSeedDemo}
            className="flex items-center justify-center sm:justify-start gap-2 rounded-lg bg-lime text-carbon px-4 py-2.5 text-sm font-medium self-start">
            <Sparkles size={16} /> Demo ma’lumotlar
          </button>
          <button onClick={handleClearAll}
            className="flex items-center justify-center sm:justify-start gap-2 rounded-lg border border-red-500 text-red-500 px-4 py-2.5 text-sm font-medium self-start">
            <Trash2 size={16} /> Barcha ma’lumotlarni o‘chirish
          </button>
        </div>
      </section>
    </div>
  );
}
