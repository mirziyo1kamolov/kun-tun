import Dexie, { type Table } from 'dexie';

export interface Workspace {
  id: string; name: string; color: string; icon: string;
  timezone: string; description?: string; createdAt: number; archived: boolean;
}

export interface Task {
  id: string; workspaceId: string; title: string; description?: string;
  projectId?: string; categoryId?: string;
  priority: 1 | 2 | 3 | 4 | null;
  status: 'inbox' | 'planned' | 'in_progress' | 'paused' | 'completed' | 'cancelled' | 'archived';
  plannedStart?: number; plannedDuration?: number; dueDate?: number;
  estimatedEffort?: number; actualFocusDuration: number;
  tags: string[]; createdAt: number; updatedAt: number; completedAt?: number;
}

export interface ChecklistItem {
  id: string; taskId: string; title: string; completed: boolean; order: number;
}

export interface Reminder {
  id: string; workspaceId: string; title: string; description?: string;
  date: string; time?: string; timezone: string; allDay: boolean;
  categoryId?: string; priority: 1 | 2 | 3 | 4 | null;
  rrule?: string; notificationOffsets: number[];
  linkedTaskId?: string; location?: string; url?: string; notes?: string;
  status: 'scheduled' | 'completed' | 'dismissed' | 'cancelled';
  createdAt: number; updatedAt: number;
}

export interface ReminderOccurrence {
  id: string; reminderId: string; occurrenceDate: string;
  scheduledAt: number;
  status: 'scheduled' | 'due' | 'overdue' | 'snoozed' | 'completed' | 'dismissed' | 'cancelled';
  snoozedUntil?: number; completedAt?: number;
}

export interface Project {
  id: string; workspaceId: string; name: string; description?: string;
  color: string; icon: string; deadline?: number;
  status: 'active' | 'archived'; createdAt: number;
}

export interface Category {
  id: string; workspaceId: string; name: string; color: string;
  icon: string; isDefault: boolean;
}

export interface Habit {
  id: string; workspaceId: string; name: string; description?: string;
  icon: string; color: string; categoryId?: string; startDate: string;
  frequency: 'daily' | 'weekdays' | 'n_per_week' | 'every_n_days';
  frequencyConfig: { days?: number[]; n?: number; interval?: number };
  targetType: 'yes_no' | 'count' | 'duration';
  targetValue?: number; unit?: string; active: boolean; createdAt: number;
}

export interface HabitCheckin {
  id: string; habitId: string; date: string; value: number;
  note?: string; skipped: boolean; createdAt: number;
}

export interface FocusSession {
  id: string; workspaceId: string; taskId?: string;
  type: 'focus' | 'short_break' | 'long_break';
  startedAt: number; plannedDuration: number; expectedEndAt: number;
  pausedAt?: number; accumulatedPaused: number; actualElapsed: number;
  state: 'running' | 'paused' | 'completed' | 'stopped';
  completedAt?: number; note?: string;
}

export interface NotificationEvent {
  id: string; occurrenceId: string; offset: number;
  scheduledAt: number; deliveredAt?: number;
  read: boolean; dismissed: boolean;
  type: 'reminder' | 'focus_done' | 'habit_reminder' | 'system';
  title: string; body: string;
}

export interface DailyPlan {
  id: string; workspaceId: string; date: string;
  topPriorities: string[]; notes: string;
}

class ReminderBotDB extends Dexie {
  workspaces!: Table<Workspace>;
  tasks!: Table<Task>;
  checklists!: Table<ChecklistItem>;
  reminders!: Table<Reminder>;
  occurrences!: Table<ReminderOccurrence>;
  projects!: Table<Project>;
  categories!: Table<Category>;
  habits!: Table<Habit>;
  habitCheckins!: Table<HabitCheckin>;
  focusSessions!: Table<FocusSession>;
  notifications!: Table<NotificationEvent>;
  dailyPlans!: Table<DailyPlan>;

  constructor() {
    super('ReminderBotDB');
    this.version(1).stores({
      workspaces: 'id, name, archived',
      tasks: 'id, workspaceId, status, dueDate, plannedStart, projectId, categoryId, priority',
      checklists: 'id, taskId, order',
      reminders: 'id, workspaceId, date, status, categoryId, linkedTaskId',
      occurrences: 'id, reminderId, occurrenceDate, scheduledAt, status',
      projects: 'id, workspaceId, status',
      categories: 'id, workspaceId',
      habits: 'id, workspaceId, active',
      habitCheckins: 'id, habitId, date, [habitId+date]',
      focusSessions: 'id, workspaceId, taskId, startedAt, state',
      notifications: 'id, occurrenceId, scheduledAt, read, dismissed',
      dailyPlans: 'id, workspaceId, date, [workspaceId+date]',
    });
  }
}

export const db = new ReminderBotDB();

export async function ensureDefaults() {
  const count = await db.workspaces.count();
  if (count === 0) {
    const wsId = crypto.randomUUID();
    await db.workspaces.add({
      id: wsId, name: 'Shaxsiy', color: '#C8F560', icon: 'user',
      timezone: 'Asia/Tashkent', createdAt: Date.now(), archived: false,
    });

    const defaults = [
      { name: 'Shaxsiy', color: '#A4ADA0', icon: 'user' },
      { name: "O'qish", color: '#C8F560', icon: 'book' },
      { name: 'Ish', color: '#161816', icon: 'briefcase' },
      { name: 'Biznes', color: '#E5E8E0', icon: 'trending-up' },
      { name: 'Oila', color: '#A4ADA0', icon: 'heart' },
      { name: 'Uchrashuvlar', color: '#161816', icon: 'calendar' },
      { name: 'Xaridlar', color: '#C8F560', icon: 'shopping-cart' },
      { name: 'Salomatlik', color: '#A4ADA0', icon: 'heart-pulse' },
      { name: 'Boshqa', color: '#E5E8E0', icon: 'more-horizontal' },
    ];

    for (const c of defaults) {
      await db.categories.add({
        id: crypto.randomUUID(), workspaceId: wsId, ...c, isDefault: true,
      });
    }
  }
}
