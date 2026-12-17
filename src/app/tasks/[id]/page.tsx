'use client';
import { use, Suspense, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/persistence/database';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ArrowLeft, Trash2, Check, Plus, X } from 'lucide-react';
import Link from 'next/link';
import { useAppStore } from '@/shared/lib/store';
import {
  addChecklistItem, toggleChecklistItem, deleteChecklistItem, convertChecklistToTask,
} from '@/task-domain/checklists/engine';
import { cn } from '@/shared/lib/cn';

function TaskDetailContent({ id }: { id: string }) {
  const router = useRouter();
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const [newItem, setNewItem] = useState('');

  const task = useLiveQuery(() => db.tasks.get(id), [id]);
  const checklist = useLiveQuery(
    () => db.checklists.where('taskId').equals(id).sortBy('order'),
    [id]
  ) ?? [];

  if (!task) return <div className="p-6">Yuklanmoqda...</div>;

  async function handleComplete() {
    await db.tasks.update(id, {
      status: 'completed',
      completedAt: Date.now(),
      updatedAt: Date.now(),
    });
    toast.success('Bajarildi');
  }

  async function handleDelete() {
    if (!confirm('O‘chirilsinmi?')) return;
    await db.tasks.delete(id);
    await db.checklists.where('taskId').equals(id).delete();
    router.push('/today');
  }

  async function handleAddItem() {
    if (!newItem.trim()) return;
    await addChecklistItem(id, newItem);
    setNewItem('');
  }

  const completedCount = checklist.filter((c) => c.completed).length;
  const progress = checklist.length > 0 ? completedCount / checklist.length : 0;

  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6">
      <Link href="/today" className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[var(--muted)] mb-4">
        <ArrowLeft size={16} /> Orqaga
      </Link>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h1 className="font-heading text-xl sm:text-2xl font-semibold break-words">{task.title}</h1>
          {task.priority && (
            <span className="shrink-0 rounded-full bg-lime/20 px-2 py-1 text-xs font-medium">
              P{task.priority}
            </span>
          )}
        </div>
        {task.description && <p className="mt-2 text-sm text-[var(--muted)]">{task.description}</p>}

        <div className="mt-4 space-y-1.5 text-xs sm:text-sm">
          <div>📊 Status: {task.status}</div>
          {task.dueDate && <div>📅 {new Date(task.dueDate).toLocaleDateString()}</div>}
          {task.plannedDuration && (
            <div>⏱ Rejalashtirilgan: {Math.round(task.plannedDuration / 60000)} min</div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {task.status !== 'completed' && (
            <button onClick={handleComplete}
              className="flex items-center gap-1.5 rounded-lg bg-lime text-carbon px-4 py-2 text-sm font-medium">
              <Check size={16} /> Bajarildi
            </button>
          )}
          <button onClick={handleDelete}
            className="flex items-center gap-1.5 rounded-lg border border-red-500 text-red-500 px-4 py-2 text-sm font-medium">
            <Trash2 size={16} /> O‘chirish
          </button>
        </div>
      </div>

      {/* Subtasklar */}
      <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-heading font-semibold text-base sm:text-lg">Checklist</h2>
          {checklist.length > 0 && (
            <span className="text-xs text-[var(--muted)]">
              {completedCount}/{checklist.length}
            </span>
          )}
        </div>

        {checklist.length > 0 && (
          <div className="h-1.5 rounded-full bg-[var(--border)] overflow-hidden mb-4">
            <div className="h-full bg-lime transition-all"
              style={{ width: `${progress * 100}%` }} />
          </div>
        )}

        <div className="space-y-1.5">
          {checklist.map((item) => (
            <div key={item.id}
              className="group flex items-center gap-2 rounded-lg px-2 py-2 hover:bg-[var(--bg)]">
              <button onClick={() => toggleChecklistItem(item.id)}
                className={cn('w-4 h-4 rounded border-2 flex items-center justify-center shrink-0',
                  item.completed ? 'bg-lime border-lime' : 'border-[var(--border)]')}>
                {item.completed && <Check size={10} className="text-carbon" />}
              </button>
              <span className={cn('flex-1 text-sm break-words',
                item.completed && 'line-through text-[var(--muted)]')}>
                {item.title}
              </span>
              <button
                onClick={() => workspaceId && convertChecklistToTask(item.id, workspaceId)}
                title="Vazifaga aylantirish"
                className="p-1 rounded hover:bg-[var(--border)] opacity-0 group-hover:opacity-100">
                <Plus size={12} />
              </button>
              <button onClick={() => deleteChecklistItem(item.id)}
                className="p-1 rounded hover:bg-[var(--border)] opacity-0 group-hover:opacity-100 text-red-500">
                <X size={12} />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-3 flex gap-2">
          <input
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
            placeholder="Yangi band..."
            className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-lime"
          />
          <button onClick={handleAddItem}
            className="rounded-lg bg-carbon text-paper px-3 py-2">
            <Plus size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TaskDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Suspense fallback={<div className="p-6">Yuklanmoqda...</div>}>
      <TaskDetailContent id={id} />
    </Suspense>
  );
}
