'use client';
import { db } from '@/persistence/database';
import { useAppStore } from '@/shared/lib/store';
import { exportCSV } from '@/exports/csv';
import { toast } from 'sonner';
import { Download, FileText, FileSpreadsheet, Table } from 'lucide-react';

export default function ReportsPage() {
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);

  async function exportTasksCSV() {
    const tasks = await db.tasks.where('workspaceId').equals(workspaceId ?? '').toArray();
    exportCSV(tasks.map((t) => ({
      id: t.id, title: t.title, status: t.status, priority: t.priority,
      dueDate: t.dueDate ? new Date(t.dueDate).toISOString() : '',
      createdAt: new Date(t.createdAt).toISOString(),
    })), 'tasks.csv');
    toast.success('CSV yuklab olindi');
  }

  async function exportRemindersCSV() {
    const rem = await db.reminders.where('workspaceId').equals(workspaceId ?? '').toArray();
    exportCSV(rem.map((r) => ({
      id: r.id, title: r.title, date: r.date, time: r.time ?? '',
      status: r.status, rrule: r.rrule ?? '',
    })), 'reminders.csv');
    toast.success('CSV yuklab olindi');
  }

  async function exportTasksPDF() {
    const tasks = await db.tasks.where('workspaceId').equals(workspaceId ?? '').toArray();
    const { exportPDF } = await import('@/exports/pdf');
    await exportPDF('Vazifalar hisoboti', tasks.map((t) => `${t.status === 'completed' ? '✓' : '○'} ${t.title}`));
    toast.success('PDF yuklab olindi');
  }

  async function exportICS() {
    const reminders = await db.reminders.where('workspaceId').equals(workspaceId ?? '').toArray();
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ReminderBot//UZ'];
    for (const r of reminders) {
      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${r.id}@reminderbot`);
      lines.push(`DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`);
      if (r.time) {
        const dt = r.date.replace(/-/g, '') + 'T' + r.time.replace(':', '') + '00';
        lines.push(`DTSTART:${dt}`); lines.push(`DTEND:${dt}`);
      } else {
        lines.push(`DTSTART;VALUE=DATE:${r.date.replace(/-/g, '')}`);
        lines.push(`DTEND;VALUE=DATE:${r.date.replace(/-/g, '')}`);
      }
      lines.push(`SUMMARY:${r.title}`);
      if (r.rrule) lines.push(`RRULE:${r.rrule}`);
      lines.push('END:VEVENT');
    }
    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'reminderbot.ics'; a.click();
    URL.revokeObjectURL(url);
    toast.success('ICS yuklab olindi');
  }

  async function exportAllXLSX() {
    const [tasks, reminders, habits, checkins, focus] = await Promise.all([
      db.tasks.where('workspaceId').equals(workspaceId ?? '').toArray(),
      db.reminders.where('workspaceId').equals(workspaceId ?? '').toArray(),
      db.habits.where('workspaceId').equals(workspaceId ?? '').toArray(),
      db.habitCheckins.toArray(),
      db.focusSessions.where('workspaceId').equals(workspaceId ?? '').toArray(),
    ]);

    const { exportXLSX } = await import('@/exports/xlsx');
    await exportXLSX('reminderbot.xlsx', [
      {
        name: 'Tasks',
        data: tasks.map((t) => ({
          id: t.id, title: t.title, status: t.status, priority: t.priority ?? '',
          dueDate: t.dueDate ? new Date(t.dueDate).toISOString() : '',
          createdAt: new Date(t.createdAt).toISOString(),
        })),
      },
      {
        name: 'Reminders',
        data: reminders.map((r) => ({
          id: r.id, title: r.title, date: r.date, time: r.time ?? '',
          status: r.status, rrule: r.rrule ?? '',
          priority: r.priority ?? '', timezone: r.timezone,
        })),
      },
      {
        name: 'Habits',
        data: habits.map((h) => ({
          id: h.id, name: h.name, frequency: h.frequency,
          startDate: h.startDate, active: h.active,
        })),
      },
      {
        name: 'HabitCheckins',
        data: checkins.map((c) => ({
          habitId: c.habitId, date: c.date, value: c.value,
          skipped: c.skipped,
        })),
      },
      {
        name: 'FocusSessions',
        data: focus.map((f) => ({
          id: f.id, type: f.type, state: f.state,
          startedAt: new Date(f.startedAt).toISOString(),
          actualMinutes: Math.round((f.actualElapsed || 0) / 60000),
        })),
      },
    ]);
    toast.success('XLSX yuklab olindi');
  }

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-6 py-6">
      <h1 className="font-heading text-xl sm:text-2xl font-semibold mb-6">Hisobotlar / Eksport</h1>
      <div className="space-y-3">
        {[
          { f: exportAllXLSX, icon: Table, label: 'Barchasi → XLSX (Excel)' },
          { f: exportTasksCSV, icon: FileSpreadsheet, label: 'Vazifalar → CSV' },
          { f: exportRemindersCSV, icon: FileSpreadsheet, label: 'Eslatmalar → CSV' },
          { f: exportTasksPDF, icon: FileText, label: 'Vazifalar → PDF' },
          { f: exportICS, icon: Download, label: 'Eslatmalar → ICS' },
        ].map(({ f, icon: Icon, label }) => (
          <button key={label} onClick={f}
            className="w-full flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 hover:border-lime">
            <Icon size={20} className="text-carbon dark:text-lime" />
            <span className="font-medium text-sm sm:text-base">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
