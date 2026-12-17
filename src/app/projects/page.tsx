'use client';
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/persistence/database';
import { useAppStore } from '@/shared/lib/store';
import { Plus, Archive } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/shared/lib/cn';

const COLORS = ['#C8F560', '#A4ADA0', '#161816', '#E5E8E0'];

export default function ProjectsPage() {
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const [name, setName] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [creating, setCreating] = useState(false);

  const projects = useLiveQuery(
    () => workspaceId
      ? db.projects.where('workspaceId').equals(workspaceId)
          .filter((p) => p.status === 'active').toArray()
      : [],
    [workspaceId]
  ) ?? [];

  async function handleCreate() {
    if (!workspaceId || !name.trim()) return;
    await db.projects.add({
      id: crypto.randomUUID(), workspaceId, name: name.trim(),
      color, icon: 'folder', status: 'active', createdAt: Date.now(),
    });
    setName(''); setCreating(false);
    toast.success('Loyiha yaratildi');
  }

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-xl sm:text-2xl font-semibold">Loyihalar</h1>
        <button onClick={() => setCreating(!creating)}
          className="flex items-center gap-1.5 rounded-full bg-carbon text-paper px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium">
          <Plus size={16} /> <span className="hidden sm:inline">Yangi loyiha</span>
        </button>
      </div>

      {creating && (
        <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
          <input value={name} onChange={(e) => setName(e.target.value)}
            placeholder="Loyiha nomi"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-lime" />
          <div className="flex gap-2">
            {COLORS.map((c) => (
              <button key={c} onClick={() => setColor(c)}
                className={cn('w-8 h-8 rounded-full border-2',
                  color === c ? 'border-[var(--fg)]' : 'border-transparent')}
                style={{ background: c }} />
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={handleCreate}
              className="rounded-lg bg-lime text-carbon px-4 py-2 text-sm font-medium">Yaratish</button>
            <button onClick={() => setCreating(false)}
              className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm">Bekor</button>
          </div>
        </div>
      )}

      {projects.length === 0 ? (
        <div className="text-center py-12 rounded-2xl border border-dashed border-[var(--border)]">
          <p className="text-[var(--muted)] text-sm sm:text-base">Hali loyihalar yo‘q.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {projects.map((p) => (
            <div key={p.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 flex items-center gap-3">
              <div className="w-3 h-10 rounded-full shrink-0" style={{ background: p.color }} />
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{p.name}</div>
              </div>
              <button onClick={async () => {
                await db.projects.update(p.id, { status: 'archived' });
                toast.success('Arxivlandi');
              }} className="p-1.5 rounded hover:bg-[var(--border)] shrink-0">
                <Archive size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
