import type { TranslationKeys } from './uz';

export const en: TranslationKeys = {
  common: {
    appName: 'ReminderBot', slogan: 'Control your time. Never forget what matters.',
    save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit',
    create: 'Create', close: 'Close', add: 'Add', today: 'Today',
    tomorrow: 'Tomorrow', overdue: 'Overdue', all: 'All',
    noItems: 'Nothing here yet', search: 'Search...',
  },
  nav: { today: 'Today', plan: 'Plan', focus: 'Focus', habits: 'Habits', insights: 'Insights', settings: 'Settings', calendar: 'Calendar' },
  onboarding: {
    language: 'Choose language', appearance: 'Appearance', name: 'Name (optional)',
    timezone: 'Timezone', weekStart: 'Week starts on', notifications: 'Notifications',
    firstReminder: 'First reminder', firstTask: 'First task',
    habit: 'Habit (optional)', finish: 'Get started', skip: 'Skip',
  },
  reminder: {
    title: 'Title', description: 'Description', date: 'Date', time: 'Time',
    recurrence: 'Recurrence', category: 'Category', priority: 'Priority',
    allDay: 'All day', reminder: 'Reminder', completed: 'Completed',
    snooze: 'Snooze', reschedule: 'Reschedule',
  },
  priority: { p1: 'Urgent', p2: 'High', p3: 'Normal', p4: 'Low', none: 'None' },
  focus: {
    title: 'Focus', start: 'Start', pause: 'Pause', resume: 'Resume',
    reset: 'Reset', stop: 'Stop', focusTime: 'Focus time', breakTime: 'Break',
    longBreak: 'Long break', minutes: 'min',
  },
  habits: {
    title: 'Habits', newHabit: 'New habit', checkin: 'Check in',
    streak: 'Streak', completionRate: 'Completion rate', weeklyTarget: 'Weekly target',
  },
  quickCapture: {
    placeholder: "Type: 'Tomorrow at 09:00 class'",
    parsed: 'Parsed', confirm: 'Confirm', ambiguous: 'Ambiguous — pick one',
  },
  bot: { name: 'Remi', welcome: "Hi! I'm Remi — your personal assistant.", help: 'Commands: /add /today /habits /focus /stats' },
  settings: {
    language: 'Language', theme: 'Theme', light: 'Light', dark: 'Dark', system: 'System',
    notifications: 'Notifications', data: 'Data', export: 'Export',
    import: 'Import', backup: 'Backup', quietHours: 'Quiet hours',
  },
};
