export const uz = {
  common: {
    appName: 'ReminderBot',
    slogan: 'Vaqtingizni boshqaring. Muhim narsalarni unutmang.',
    save: 'Saqlash', cancel: 'Bekor qilish', delete: "O'chirish",
    edit: 'Tahrirlash', create: 'Yaratish', close: 'Yopish',
    add: "Qo'shish", today: 'Bugun', tomorrow: 'Ertaga',
    overdue: "Muddati o'tgan", all: 'Barchasi',
    noItems: "Hozircha bo'sh", search: 'Qidirish...',
  },
  nav: {
    today: 'Bugun', plan: 'Reja', focus: 'Fokus', habits: 'Odatlar',
    insights: 'Tahlil', settings: 'Sozlamalar', calendar: 'Kalendar',
  },
  onboarding: {
    language: 'Tilni tanlang', appearance: "Ko'rinish", name: 'Ismingiz (ixtiyoriy)',
    timezone: 'Vaqt mintaqasi', weekStart: 'Hafta boshi',
    notifications: 'Bildirishnomalar', firstReminder: 'Birinchi eslatma',
    firstTask: 'Birinchi vazifa', habit: 'Odat (ixtiyoriy)',
    finish: 'Boshlash', skip: "O'tkazib yuborish",
  },
  reminder: {
    title: 'Sarlavha', description: 'Tavsif', date: 'Sana', time: 'Vaqt',
    recurrence: 'Takrorlanish', category: 'Kategoriya', priority: 'Muhimlik',
    allDay: 'Kun bo‘yi', reminder: 'Eslatma', completed: 'Bajarildi',
    snooze: "Keyinga surish", reschedule: "Vaqtini o'zgartirish",
  },
  priority: { p1: 'Shoshilinch', p2: 'Yuqori', p3: 'Oddiy', p4: 'Past', none: "Yo'q" },
  focus: {
    title: 'Fokus', start: 'Boshlash', pause: 'Pauza', resume: 'Davom etish',
    reset: 'Qayta boshlash', stop: "To'xtatish", focusTime: 'Fokus vaqti',
    breakTime: 'Tanaffus', longBreak: 'Uzun tanaffus', minutes: 'daqiqa',
  },
  habits: {
    title: 'Odatlar', newHabit: 'Yangi odat', checkin: 'Belgilash',
    streak: 'Ketma-ketlik', completionRate: 'Bajarilish darajasi',
    weeklyTarget: 'Haftalik maqsad',
  },
  quickCapture: {
    placeholder: "Yozing: 'Ertaga soat 09:00 da dars'",
    parsed: 'Aniqlangan', confirm: 'Tasdiqlash', ambiguous: 'Aniq emas — tanlang',
  },
  bot: {
    name: 'Remi',
    welcome: 'Salom! Men Remi — sizning shaxsiy yordamchingizman.',
    help: 'Buyruqlar: /add /today /habits /focus /stats',
  },
  settings: {
    language: 'Til', theme: 'Mavzu', light: 'Yorug‘', dark: "Qorong'i",
    system: 'Tizim', notifications: 'Bildirishnomalar', data: "Ma'lumotlar",
    export: 'Eksport', import: 'Import', backup: 'Zaxira nusxa',
    quietHours: 'Tinch soatlar',
  },
};

export type TranslationKeys = typeof uz;
