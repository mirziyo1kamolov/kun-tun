import { db } from '@/persistence/database';

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (typeof Notification === 'undefined') return 'denied';
  if (Notification.permission === 'granted') return 'granted';
  return await Notification.requestPermission();
}

export async function deliverNotification(
  occurrenceId: string,
  offset: number,
  title: string,
  body: string
): Promise<void> {
  const eventId = `${occurrenceId}:${offset}`;
  const existing = await db.notifications.get(eventId);
  if (existing?.deliveredAt) return; // deduplication

  const now = Date.now();
  await db.notifications.put({
    id: eventId,
    occurrenceId,
    offset,
    scheduledAt: now,
    deliveredAt: now,
    read: false,
    dismissed: false,
    type: 'reminder',
    title,
    body,
  });

  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    new Notification(title, { body, icon: '/icons/favicon.svg' });
  }
}
