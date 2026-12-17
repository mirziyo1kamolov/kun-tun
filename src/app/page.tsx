'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Clock, Bell, Repeat, Timer, Shield } from 'lucide-react';

export default function LandingPage() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setTime(
        `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
      );
    };
    tick();
    const i = setInterval(tick, 1000);
    return () => clearInterval(i);
  }, []);

  const [hh, mm, ss] = (time ?? '--:--:--').split(':');

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <nav className="flex items-center justify-between px-4 sm:px-6 h-16 border-b border-[var(--border)]">
        <div className="flex items-center gap-2 font-heading font-semibold">
          <svg width="24" height="24" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="3"/>
            <circle cx="32" cy="32" r="4" fill="#C8F560"/>
            <path d="M32 12v20l14 8" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
          </svg>
          <span className="text-sm sm:text-base">ReminderBot</span>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/login"
            className="rounded-full border border-[var(--border)] px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium">
            Kirish
          </Link>
          <Link href="/register"
            className="rounded-full bg-carbon text-paper px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium">
            Ro‘yxatdan o‘tish
          </Link>
        </div>
      </nav>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-20 md:py-32 text-center">
        <div className="font-mono-time text-4xl sm:text-6xl md:text-8xl font-semibold tracking-tight">
          {hh}:{mm}<span className="text-lime text-2xl sm:text-4xl md:text-6xl">:{ss}</span>
        </div>
        <h1 className="mt-6 sm:mt-8 font-heading text-2xl sm:text-3xl md:text-5xl font-semibold max-w-3xl mx-auto leading-tight">
          Har bir daqiqaga emas, muhim narsalarga e’tibor bering.
        </h1>
        <p className="mt-4 text-sm sm:text-base text-[var(--muted)] max-w-xl mx-auto">
          Vaqtingizni boshqaring. Muhim narsalarni unutmang.
        </p>
        <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row justify-center gap-3">
          <Link href="/register"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-carbon text-paper px-6 py-3 font-medium">
            Ro‘yxatdan o‘tish <ArrowRight size={18} />
          </Link>
          <Link href="/login"
            className="inline-flex items-center justify-center rounded-full border border-[var(--border)] px-6 py-3 font-medium">
            Kirish
          </Link>
        </div>
      </section>

      <section id="features" className="max-w-5xl mx-auto px-4 sm:px-6 pb-16 sm:pb-24 grid sm:grid-cols-2 gap-3 sm:gap-4">
        {[
          { icon: Clock, title: 'Kunlik timeline', text: 'Vaqt bo‘yicha vizual jadval, hozirgi vaqt chizig‘i.' },
          { icon: Bell, title: 'Smart eslatmalar', text: 'Takroriy, keyinga surish, offsetlar, tinch soatlar.' },
          { icon: Repeat, title: 'Odat tracker', text: 'Kunlik, haftalik maqsadlar. Sizni ayblamaydigan dizayn.' },
          { icon: Timer, title: 'Pomodoro + Focus mode', text: 'Timestamp asosidagi taymer, refreshdan keyin ham tiklanadi.' },
          { icon: Shield, title: '100% lokal', text: 'Barcha ma’lumotlar brauzeringizda IndexedDB’da saqlanadi.' },
          { icon: Bell, title: 'Remi — bot yordamchi', text: 'Telegram simulyatsiyasi, deterministik intent parser.' },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
            <Icon size={24} className="text-carbon dark:text-lime" />
            <h3 className="mt-3 font-heading font-semibold text-base sm:text-lg">{title}</h3>
            <p className="mt-1 text-xs sm:text-sm text-[var(--muted)]">{text}</p>
          </div>
        ))}
      </section>

      <footer className="border-t border-[var(--border)] py-6 sm:py-8 text-center text-xs sm:text-sm text-[var(--muted)]">
        ReminderBot — Minimalist Time & Focus Experience
      </footer>
    </div>
  );
}
