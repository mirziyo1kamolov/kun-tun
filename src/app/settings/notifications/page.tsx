'use client';
import { useEffect, useState } from 'react';
import { requestNotificationPermission } from '@/notification-runtime/delivery-adapters/local';
import { Bell, BellOff } from 'lucide-react';
import { toast } from 'sonner';

export default function NotificationsSettings() {
  const [perm, setPerm] = useState<NotificationPermission>('default');

  useEffect(() => {
    if (typeof Notification !== 'undefined') setPerm(Notification.permission);
  }, []);

  async function request() {
    const p = await requestNotificationPermission();
    setPerm(p);
    if (p === 'granted') toast.success('Ruxsat berildi');
    else toast.error('Ruxsat berilmadi');
  }

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-6 py-6">
      <h1 className="font-heading text-2xl font-semibold mb-6">Bildirishnoma sozlamalari</h1>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="flex items-center gap-3">
          {perm === 'granted' ? <Bell className="text-lime" /> : <BellOff className="text-[var(--muted)]" />}
          <div className="flex-1">
            <div className="font-medium">Brauzer bildirishnomalari</div>
            <div className="text-sm text-[var(--muted)]">
              Holat: {perm === 'granted' ? 'Ruxsat berilgan' : perm === 'denied' ? 'Rad etilgan' : 'So‘ralmagan'}
            </div>
          </div>
          {perm !== 'granted' && (
            <button onClick={request}
              className="rounded-lg bg-lime text-carbon px-4 py-2 text-sm font-medium">
              Ruxsat so‘rash
            </button>
          )}
        </div>
        <p className="mt-4 text-xs text-[var(--muted)]">
          Eslatma: brauzer bildirishnomalari faqat ilova ochiq yoki fon tab bo‘lsa ishlaydi.
          Yopiq ilovada kafolat yo‘q — bu brauzer cheklovi.
        </p>
      </div>
    </div>
  );
}
