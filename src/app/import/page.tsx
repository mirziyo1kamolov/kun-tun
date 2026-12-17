'use client';
import { useState } from 'react';
import { db } from '@/persistence/database';
import { useAppStore } from '@/shared/lib/store';
import { toast } from 'sonner';
import { Upload } from 'lucide-react';

interface ICSResult { title: string; date: string; time?: string; }

function parseICS(text: string): ICSResult[] {
  const events: ICSResult[] = [];
  const blocks = text.split('BEGIN:VEVENT');
  for (let i = 1; i < blocks.length; i++) {
    const b = blocks[i];
    const summary = b.match(/SUMMARY:(.*)/)?.[1]?.trim();
    const dtstart = b.match(/DTSTART[^:]*:(\d{8})(T\d{6})?/);
    if (!summary || !dtstart) continue;
    const d = dtstart[1];
    const date = `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;
    let time: string | undefined;
    if (dtstart[2]) {
      const t = dtstart[2].slice(1);
      time = `${t.slice(0, 2)}:${t.slice(2, 4)}`;
    }
    events.push({ title: summary, date, time });
  }
  return events;
}

export default function ImportPage() {
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const [preview, setPreview] = useState<Record<string, number> | null>(null);
  const [payload, setPayload] = useState<Record<string, unknown[]> | null>(null);
  const [icsEvents, setIcsEvents] = useState<ICSResult[] | null>(null);

  function handleJSON(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const json = JSON.parse(String(ev.target?.result));
        setPayload(json);
        setPreview({
          workspaces: json.workspaces?.length ?? 0,
          tasks: json.tasks?.length ?? 0,
          reminders: json.reminders?.length ?? 0,
          habits: json.habits?.length ?? 0,
          habitCheckins: json.habitCheckins?.length ?? 0,
          focusSessions: json.focusSessions?.length ?? 0,
        });
      } catch { toast.error('Noto‘g‘ri JSON'); }
    };
    reader.readAsText(file);
  }

  function handleICS(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const events = parseICS(String(ev.target?.result));
      setIcsEvents(events);
      setPreview({ icsEvents: events.length });
    };
    reader.readAsText(file);
  }

  async function applyJSON() {
    if (!payload) return;
    if (!confirm('Mavjud ma’lumotlar bilan birlashtiriladi. Davom etasizmi?')) return;
    try {
      if (payload.workspaces) await db.workspaces.bulkPut(payload.workspaces as never[]);
      if (payload.tasks) await db.tasks.bulkPut(payload.tasks as never[]);
      if (payload.reminders) await db.reminders.bulkPut(payload.reminders as never[]);
      if (payload.habits) await db.habits.bulkPut(payload.habits as never[]);
      if (payload.habitCheckins) await db.habitCheckins.bulkPut(payload.habitCheckins as never[]);
      if (payload.focusSessions) await db.focusSessions.bulkPut(payload.focusSessions as never[]);
      if (payload.projects) await db.projects.bulkPut(payload.projects as never[]);
      if (payload.categories) await db.categories.bulkPut(payload.categories as never[]);
      toast.success('Import muvaffaqiyatli');
      setPayload(null); setPreview(null);
    } catch (err) { toast.error('Xatolik: ' + String(err)); }
  }

  async function applyICS() {
    if (!icsEvents || !workspaceId) return;
    if (!confirm(`${icsEvents.length} ta voqea eslatma sifatida qo‘shiladi. Davom etasizmi?`)) return;
    for (const ev of icsEvents) {
      await db.reminders.add({
        id: crypto.randomUUID(),
        workspaceId,
        title: ev.title,
        date: ev.date,
        time: ev.time,
        timezone: 'Asia/Tashkent',
        allDay: !ev.time,
        priority: null,
        notificationOffsets: [0],
        status: 'scheduled',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
    toast.success(`${icsEvents.length} ta eslatma qo‘shildi`);
    setIcsEvents(null); setPreview(null);
  }

  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6">
      <h1 className="font-heading text-xl sm:text-2xl font-semibold mb-6">Import</h1>

      <div className="grid sm:grid-cols-2 gap-3 mb-4">
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-[var(--border)] rounded-xl p-6 cursor-pointer hover:border-lime">
          <Upload size={24} className="text-[var(--muted)] mb-2" />
          <span className="text-sm">JSON (zaxira)</span>
          <input type="file" accept=".json" onChange={handleJSON} className="hidden" />
        </label>
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-[var(--border)] rounded-xl p-6 cursor-pointer hover:border-lime">
          <Upload size={24} className="text-[var(--muted)] mb-2" />
          <span className="text-sm">ICS (kalendar)</span>
          <input type="file" accept=".ics" onChange={handleICS} className="hidden" />
        </label>
      </div>

      {preview && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
          <h3 className="font-medium">Topilgan yozuvlar:</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {Object.entries(preview).map(([k, v]) => (
              <div key={k} className="flex justify-between rounded-lg bg-[var(--bg)] px-3 py-2">
                <span className="text-[var(--muted)]">{k}</span>
                <span className="font-medium">{v}</span>
              </div>
            ))}
          </div>
          {payload && (
            <button onClick={applyJSON}
              className="w-full rounded-lg bg-lime text-carbon py-2.5 font-medium">
              JSON import qilish
            </button>
          )}
          {icsEvents && (
            <button onClick={applyICS}
              className="w-full rounded-lg bg-lime text-carbon py-2.5 font-medium">
              ICS import qilish ({icsEvents.length})
            </button>
          )}
        </div>
      )}
    </div>
  );
}
