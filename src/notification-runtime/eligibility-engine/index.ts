import { db } from '@/persistence/database';
import { deliverNotification } from '../delivery-adapters/local';

export async function checkDueReminders(workspaceId: string): Promise<void> {
  const now = Date.now();
  const reminders = await db.reminders
    .where('workspaceId').equals(workspaceId)
    .filter((r) => r.status === 'scheduled').toArray();

  for (const r of reminders) {
    if (!r.time) continue;
    const local = new Date(`${r.date}T${r.time}:00`).getTime();
    for (const offset of r.notificationOffsets) {
      const fireAt = local - offset * 60000;
      if (fireAt <= now && now - fireAt < 60000) {
        const occId = `${r.id}:${r.date}`;
        await deliverNotification(occId, offset, r.title, `Vaqt: ${r.time}`);
      }
    }
  }
}
