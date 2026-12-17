'use client';
import { use, Suspense } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/persistence/database';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ArrowLeft, Trash2 } from 'lucide-react';
import Link from 'next/link';

function ReminderDetailContent({ id }: { id: string }) {
  const router = useRouter();
  const reminder = useLiveQuery(() => db.reminders.get(id), [id]);

  if (!reminder) return <div className="p-6">Yuklanmoqda...</div>;

  async function handleDelete() {
    if (!confirm('O‘chirilsinmi?')) return;
    await db.reminders.delete(id);
    toast.success('O‘chirildi');
    router.push('/today');
  }

  async function handleComplete() {
    await db.reminders.update(id, { status: 'completed', updatedAt: Date.now() });
    toast.success('Bajarildi');
  }

  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6">
      <Link href="/today" className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[var(--muted)] mb-4">
        <ArrowLeft size={16} /> Orqaga
      </Link>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
        <h1 className="font-heading text-xl sm:text-2xl font-semibold">{reminder.title}</h1>
        {reminder.description && (
          <p className="mt-2 text-sm text-[var(--muted)]">{reminder.description}</p>
        )}
        <div className="mt-4 space-y-1.5 text-xs sm:text-sm">
          <div>📅 {reminder.date}</div>
          {reminder.time && <div>⏰ {reminder.time}</div>}
          {reminder.rrule && <div>🔁 {reminder.rrule}</div>}
          {reminder.priority && <div>⚡ P{reminder.priority}</div>}
          <div>📊 {reminder.status}</div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {reminder.status !== 'completed' && (
            <button onClick={handleComplete}
              className="rounded-lg bg-lime text-carbon px-4 py-2 text-sm font-medium">
              Bajarildi
            </button>
          )}
          <button onClick={handleDelete}
            className="flex items-center gap-1.5 rounded-lg border border-red-500 text-red-500 px-4 py-2 text-sm font-medium">
            <Trash2 size={16} /> O‘chirish
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ReminderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Suspense fallback={<div className="p-6">Yuklanmoqda...</div>}>
      <ReminderDetailContent id={id} />
    </Suspense>
  );
}
