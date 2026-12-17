'use client';
import { useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { parseQuickCapture } from '@/reminder-domain/quick-capture/parser';
import { db } from '@/persistence/database';
import { useAppStore } from '@/shared/lib/store';
import { useTranslation } from '@/shared/hooks/useTranslation';
import { toast } from 'sonner';

export function QuickCapture({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const [value, setValue] = useState('');
  const [parsed, setParsed] = useState<ReturnType<typeof parseQuickCapture> | null>(null);

  if (!open) return null;

  function handleParse() {
    if (!value.trim()) return;
    setParsed(parseQuickCapture(value));
  }

  async function handleSave() {
    if (!parsed || !workspaceId) return;
    const now = Date.now();
    await db.reminders.add({
      id: crypto.randomUUID(),
      workspaceId,
      title: parsed.title,
      date: parsed.date ?? new Date().toISOString().slice(0, 10),
      time: parsed.time,
      timezone: 'Asia/Tashkent',
      allDay: !parsed.time,
      priority: parsed.priority ?? null,
      rrule: parsed.rrule,
      notificationOffsets: [0],
      status: 'scheduled',
      createdAt: now,
      updatedAt: now,
    });
    toast.success('Eslatma yaratildi');
    setValue('');
    setParsed(null);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl bg-[var(--surface)] p-6 shadow-xl border border-[var(--border)]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-semibold text-lg flex items-center gap-2">
            <Sparkles size={18} className="text-lime" /> Quick Capture
          </h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-[var(--border)]">
            <X size={18} />
          </button>
        </div>

        <textarea
          value={value}
          onChange={(e) => { setValue(e.target.value); setParsed(null); }}
          placeholder={t.quickCapture.placeholder}
          rows={3}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 text-sm outline-none focus:ring-2 focus:ring-lime"
        />

        {parsed && (
          <div className="mt-3 rounded-lg bg-[var(--bg)] p-3 text-sm space-y-1">
            <div className="font-medium">{parsed.title || '—'}</div>
            {parsed.date && <div>📅 {parsed.date}</div>}
            {parsed.time && <div>⏰ {parsed.time}</div>}
            {parsed.rrule && <div>🔁 {parsed.rrule}</div>}
            {parsed.priority && <div>⚡ P{parsed.priority}</div>}
            {parsed.ambiguous && <div className="text-amber-500">⚠️ {t.quickCapture.ambiguous}</div>}
          </div>
        )}

        <div className="mt-4 flex gap-2">
          {!parsed ? (
            <button onClick={handleParse}
              className="flex-1 rounded-lg bg-carbon text-paper py-2.5 font-medium">
              {t.quickCapture.parsed}
            </button>
          ) : (
            <>
              <button onClick={() => setParsed(null)}
                className="flex-1 rounded-lg border border-[var(--border)] py-2.5">
                ←
              </button>
              <button onClick={handleSave}
                className="flex-1 rounded-lg bg-lime text-carbon py-2.5 font-medium">
                {t.quickCapture.confirm}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
