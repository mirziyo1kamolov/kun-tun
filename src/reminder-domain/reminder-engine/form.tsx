'use client';
import { useState } from 'react';
import { db, type Reminder } from '@/persistence/database';
import { useAppStore } from '@/shared/lib/store';
import { toast } from 'sonner';
import { X } from 'lucide-react';

const PRIORITIES = [
  { v: 1, l: 'P1 — Shoshilinch' },
  { v: 2, l: 'P2 — Yuqori' },
  { v: 3, l: 'P3 — Oddiy' },
  { v: 4, l: 'P4 — Past' },
  { v: null, l: 'Yo‘q' },
] as const;

const RRULES = [
  { v: '', l: 'Takrorlanmaydi' },
  { v: 'FREQ=DAILY', l: 'Har kuni' },
  { v: 'FREQ=WEEKLY;BYDAY=MO', l: 'Har dushanba' },
  { v: 'FREQ=WEEKLY', l: 'Har hafta' },
  { v: 'FREQ=MONTHLY', l: 'Har oy' },
];

export function ReminderForm({
  editing, onClose,
}: { editing?: Reminder; onClose: () => void }) {
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const [title, setTitle] = useState(editing?.title ?? '');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [date, setDate] = useState(editing?.date ?? new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState(editing?.time ?? '09:00');
  const [allDay, setAllDay] = useState(editing?.allDay ?? false);
  const [priority, setPriority] = useState<1 | 2 | 3 | 4 | null>(editing?.priority ?? null);
  const [rrule, setRrule] = useState(editing?.rrule ?? '');
  const [offsets, setOffsets] = useState<number[]>(editing?.notificationOffsets ?? [0]);

  function toggleOffset(v: number) {
    setOffsets((prev) => prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]);
  }

  async function save() {
    if (!title.trim()) { toast.error('Sarlavha bo‘sh bo‘lmasin'); return; }
    if (!workspaceId) return;
    const now = Date.now();
    const data = {
      workspaceId,
      title: title.trim(),
      description: description.trim() || undefined,
      date,
      time: allDay ? undefined : time,
      timezone: 'Asia/Tashkent',
      allDay,
      priority,
      rrule: rrule || undefined,
      notificationOffsets: offsets,
      status: 'scheduled' as const,
      updatedAt: now,
    };
    if (editing) {
      await db.reminders.update(editing.id, data);
      toast.success('Yangilandi');
    } else {
      await db.reminders.add({ id: crypto.randomUUID(), ...data, createdAt: now });
      toast.success('Eslatma yaratildi');
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full md:max-w-lg rounded-t-2xl md:rounded-2xl bg-[var(--surface)] p-5 max-h-[90vh] overflow-y-auto border border-[var(--border)]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-semibold text-lg">
            {editing ? 'Eslatmani tahrirlash' : 'Yangi eslatma'}
          </h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-[var(--border)]"><X size={18} /></button>
        </div>

        <div className="space-y-3">
          <input value={title} onChange={(e) => setTitle(e.target.value)}
            placeholder="Sarlavha" className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-lime" />
          <textarea value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Tavsif (ixtiyoriy)" rows={2}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-lime" />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--muted)]">Sana</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
                className="w-full mt-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs text-[var(--muted)]">Vaqt</label>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} disabled={allDay}
                className="w-full mt-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm disabled:opacity-40" />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} />
            Kun bo‘yi
          </label>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--muted)]">Muhimlik</label>
              <select value={priority === null ? 'none' : String(priority)}
                onChange={(e) => setPriority(e.target.value === 'none' ? null : Number(e.target.value) as 1|2|3|4)}
                className="w-full mt-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm">
                {PRIORITIES.map((p) => (
                  <option key={String(p.v)} value={p.v === null ? 'none' : String(p.v)}>{p.l}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-[var(--muted)]">Takrorlanish</label>
              <select value={rrule} onChange={(e) => setRrule(e.target.value)}
                className="w-full mt-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm">
                {RRULES.map((r) => <option key={r.v} value={r.v}>{r.l}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs text-[var(--muted)]">Bildirishnoma offsetlari (daqiqa oldin)</label>
            <div className="mt-1 flex flex-wrap gap-2">
              {[0, 5, 10, 15, 30, 60].map((v) => (
                <button key={v} onClick={() => toggleOffset(v)}
                  className={`px-3 py-1 rounded-full text-xs border ${
                    offsets.includes(v) ? 'bg-lime text-carbon border-lime' : 'border-[var(--border)]'
                  }`}>
                  {v === 0 ? 'Vaqtida' : `${v} min`}
                </button>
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
