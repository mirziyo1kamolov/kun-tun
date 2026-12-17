import { db } from './index';
import { addDays, subDays, format } from 'date-fns';

export async function seedDemo(workspaceId: string) {
  const now = Date.now();
  const today = new Date();

  // Projects
  const projects = ['Universitet', 'Ingliz tili', 'Sayt yaratish', 'Shaxsiy ishlar'];
  const projectIds: string[] = [];
  for (const name of projects) {
    const id = crypto.randomUUID();
    projectIds.push(id);
    await db.projects.add({
      id, workspaceId, name, color: '#C8F560', icon: 'folder',
      status: 'active', createdAt: now,
    });
  }

  // Tasks
  const taskTitles = [
    'Matematika topshirig‘ini bajarish', 'Ingliz tili so‘zlarini yodlash',
    'Sayt dizaynini tugatish', 'Kitob o‘qish', 'Sport zaliga borish',
    'Hisobot tayyorlash', 'Uchrashuvga tayyorgarlik', 'Kodni refaktoring qilish',
    'Testlarni yozish', 'Xaridlar ro‘yxatini tuzish',
  ];
  for (let i = 0; i < taskTitles.length; i++) {
    const id = crypto.randomUUID();
    await db.tasks.add({
      id, workspaceId,
      title: taskTitles[i],
      projectId: projectIds[i % projectIds.length],
      priority: ((i % 4) + 1) as 1 | 2 | 3 | 4,
      status: i < 3 ? 'completed' : 'inbox',
      dueDate: i < 5 ? addDays(today, i).getTime() : undefined,
      plannedDuration: (30 + (i % 4) * 15) * 60000,
      actualFocusDuration: 0,
      tags: [],
      createdAt: now - i * 3600000,
      updatedAt: now,
      completedAt: i < 3 ? now - i * 3600000 : undefined,
    });
  }

  // Reminders
  const reminders = [
    { title: 'Dars', time: '09:00', rrule: 'FREQ=DAILY' },
    { title: 'Uchrashuv', time: '14:00', rrule: undefined },
    { title: 'Sport', time: '18:00', rrule: 'FREQ=WEEKLY;BYDAY=MO,WE,FR' },
    { title: 'Kitob o‘qish', time: '21:00', rrule: 'FREQ=DAILY' },
    { title: 'Haftalik reja', time: '08:00', rrule: 'FREQ=WEEKLY;BYDAY=MO' },
  ];
  for (const r of reminders) {
    await db.reminders.add({
      id: crypto.randomUUID(), workspaceId,
      title: r.title, date: format(today, 'yyyy-MM-dd'),
      time: r.time, timezone: 'Asia/Tashkent', allDay: false,
      priority: 2, rrule: r.rrule, notificationOffsets: [0, 10],
      status: 'scheduled', createdAt: now, updatedAt: now,
    });
  }

  // Habits
  const habits = ['Kitob o‘qish', 'Ingliz tili', 'Sport', 'Suv ichish', 'Meditatsiya'];
  for (const name of habits) {
    const id = crypto.randomUUID();
    await db.habits.add({
      id, workspaceId, name, icon: 'circle', color: '#C8F560',
      startDate: format(subDays(today, 30), 'yyyy-MM-dd'),
      frequency: 'daily', frequencyConfig: {}, targetType: 'yes_no',
      active: true, createdAt: now,
    });
    // 30 kunlik tarix
    for (let i = 0; i < 30; i++) {
      if (Math.random() > 0.3) {
        await db.habitCheckins.add({
          id: crypto.randomUUID(), habitId: id,
          date: format(subDays(today, i), 'yyyy-MM-dd'),
          value: 1, skipped: false, createdAt: now - i * 86400000,
        });
      }
    }
  }
}
