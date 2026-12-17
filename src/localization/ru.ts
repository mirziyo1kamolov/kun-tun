import type { TranslationKeys } from './uz';

export const ru: TranslationKeys = {
  common: {
    appName: 'ReminderBot', slogan: 'Управляйте временем. Не забывайте важное.',
    save: 'Сохранить', cancel: 'Отмена', delete: 'Удалить', edit: 'Изменить',
    create: 'Создать', close: 'Закрыть', add: 'Добавить', today: 'Сегодня',
    tomorrow: 'Завтра', overdue: 'Просрочено', all: 'Все',
    noItems: 'Пока пусто', search: 'Поиск...',
  },
  nav: { today: 'Сегодня', plan: 'План', focus: 'Фокус', habits: 'Привычки', insights: 'Аналитика', settings: 'Настройки', calendar: 'Календарь' },
  onboarding: {
    language: 'Выберите язык', appearance: 'Оформление', name: 'Имя (необязательно)',
    timezone: 'Часовой пояс', weekStart: 'Начало недели', notifications: 'Уведомления',
    firstReminder: 'Первое напоминание', firstTask: 'Первая задача',
    habit: 'Привычка (необязательно)', finish: 'Начать', skip: 'Пропустить',
  },
  reminder: {
    title: 'Заголовок', description: 'Описание', date: 'Дата', time: 'Время',
    recurrence: 'Повтор', category: 'Категория', priority: 'Приоритет',
    allDay: 'Весь день', reminder: 'Напоминание', completed: 'Выполнено',
    snooze: 'Отложить', reschedule: 'Перенести',
  },
  priority: { p1: 'Срочно', p2: 'Высокий', p3: 'Обычный', p4: 'Низкий', none: 'Нет' },
  focus: {
    title: 'Фокус', start: 'Начать', pause: 'Пауза', resume: 'Продолжить',
    reset: 'Сброс', stop: 'Стоп', focusTime: 'Время фокуса', breakTime: 'Перерыв',
    longBreak: 'Длинный перерыв', minutes: 'мин',
  },
  habits: {
    title: 'Привычки', newHabit: 'Новая привычка', checkin: 'Отметить',
    streak: 'Серия', completionRate: 'Процент выполнения', weeklyTarget: 'Цель на неделю',
  },
  quickCapture: {
    placeholder: "Напишите: 'Завтра в 09:00 урок'",
    parsed: 'Распознано', confirm: 'Подтвердить', ambiguous: 'Неоднозначно — выберите',
  },
  bot: { name: 'Реми', welcome: 'Привет! Я Реми — ваш личный помощник.', help: 'Команды: /add /today /habits /focus /stats' },
  settings: {
    language: 'Язык', theme: 'Тема', light: 'Светлая', dark: 'Тёмная', system: 'Системная',
    notifications: 'Уведомления', data: 'Данные', export: 'Экспорт',
    import: 'Импорт', backup: 'Резервная копия', quietHours: 'Тихие часы',
  },
};
