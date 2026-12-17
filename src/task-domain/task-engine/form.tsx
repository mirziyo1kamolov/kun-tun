'use client';
import { useState } from 'react';
import { db, type Task } from '@/persistence/database';
import { useAppStore } from '@/shared/lib/store';
import { toast } from 'sonner';
import { X } from 'lucide-react';

export function TaskForm({ editing, onClose }: { editing?: Task; onClose: () => void }) {
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const [title, setTitle] = useState(editing?.title ?? '');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [priority, setPriority] = useState<1 | 2 | 3 | 4 | null>(editing?.priority ?? null);
  const [due, setDue] = useState(editing?.dueDate ? new Date(editing.dueDate).toISOString().slice(0, 10) : '');
  const [durationMin, setDurationMin] = useState(editing?.plannedDuration ? Math.round(editing.plannedDuration / 60000) : 30);

  async function save() {
    if (!title.trim()) { toast.error('Sarlavha bo‘sh'); return; }
    if (!workspaceId) return;
    const now = Date.now();
    const data = {
      workspaceId,
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      dueDate: due ? new Date(due + 'T23:59:00').getTime() : undefined,
      plannedDuration: durationMin * 60000,
      status: editing?.status ?? ('inbox' as const),
      tags: editing?.tags ?? [],
      actualFocusDuration: editing?.actualFocusDuration ?? 0,
      updatedAt: now,
    };
    if (editing) {
      await db.tasks.update(editing.id, data);
      toast.success('Yangilandi');
    } else {
      await db.tasks.add({ id: crypto.randomUUID(), ...data, createdAt: now });
      toast.success('Vazifa yaratildi');
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full md:max-w-lg rounded-t-2xl md:rounded-2xl bg-[var(--surface)] p-5 max-h-[90vh] overflow-y-auto border border-[var(--border)]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-semibold text-lg">
            {editing ? 'Vazifani tahrirlash' : 'Yangi vazifa'}
          </h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-[var(--border)]"><X size={18} /></button>
        </div>

        <div className="space-y-3">
          <input value={title} onChange={(e) => setTitle(e.target.value)}
            placeholder="Vazifa nomi" className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-lime" />
          <textarea value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Tavsif" rows={2}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-lime" />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--muted)]">Muhimlik</label>
              <select value={priority ?? 'none'}
                onChange={(e) => setPriority(e.target.value === 'none' ? null : Number(e.target.value) as 1|2|3|4)}
                className="w-full mt-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm">
                <option value="none">Yo‘q</option>
                <option value="1">P1 — Shoshilinch</option>
                <option value="2">P2 — Yuqori</option>
                <option value="3">P3 — Oddiy</option>
                <option value="4">P4 — Past</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-[var(--muted)]">Muddat</label>
              <input type="date" value={due} onChange={(e) => setDue(e.target.value)}
                className="w-full mt-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm" />
            </div>
          </div>

          <div>
            <label className="text-xs text-[var(--muted)]">Rejalashtirilgan davomiylik</label>
            <div className="mt-1 flex gap-2">
              {[15, 30, 45, 60, 90].map((m) => (
                <button key={m} onClick={() => setDurationMin(m)}
                  className={`px-3 py-1 rounded-full text-xs border ${
                    durationMin === m ? 'bg-lime text-carbon border-lime' : 'border-[var(--border)]'
                  }`}>{m} min</button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          <button onClick={onClose} className="flex-1 rounded-lg border border-[var(--border)] py-2.5">Bekor</button>
          <button onClick={save} className="flex-1 rounded-lg bg-lime text-carbon py-2.5 font-medium">Saqlash</button>
        </div>
      </div>
    </div>
  );
}
