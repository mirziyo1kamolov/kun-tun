'use client';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/persistence/database';
import { Bell, Check } from 'lucide-react';
import { format } from 'date-fns';

export default function NotificationCenterPage() {
  const notifications = useLiveQuery(
    () => db.notifications.orderBy('scheduledAt').reverse().limit(100).toArray(),
    []
  ) ?? [];

  async function markRead(id: string) {
    await db.notifications.update(id, { read: true });
  }

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-6 py-6">
      <h1 className="font-heading text-2xl font-semibold mb-6">Bildirishnomalar</h1>

      {notifications.length === 0 ? (
        <div className="text-center py-12 rounded-2xl border border-dashed border-[var(--border)]">
          <Bell size={24} className="mx-auto text-[var(--muted)] mb-2" />
          <p className="text-[var(--muted)]">Hali bildirishnomalar yo‘q.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div key={n.id}
              className={`rounded-xl border p-4 ${
                n.read ? 'border-[var(--border)] opacity-60' : 'border-lime'
              } bg-[var(--surface)]`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="font-medium">{n.title}</div>
                  <div className="text-sm text-[var(--muted)]">{n.body}</div>
                  <div className="text-xs text-[var(--muted)] mt-1">
                    {format(n.scheduledAt, 'dd.MM.yyyy HH:mm')}
                  </div>
                </div>
                {!n.read && (
                  <button onClick={() => markRead(n.id)}
                    className="p-1.5 rounded hover:bg-[var(--border)]">
                    <Check size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
