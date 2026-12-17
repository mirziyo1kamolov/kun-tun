'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore, type Language } from '@/shared/lib/store';
import { useAuth } from '@/shared/lib/auth';
import { ensureDefaults } from '@/persistence/database';
import { cn } from '@/shared/lib/cn';
import { ArrowRight } from 'lucide-react';

export default function OnboardingPage() {
  const router = useRouter();
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const profile = useAuth((s) => s.profile);
  const [step, setStep] = useState(0);

  async function finish() {
    await ensureDefaults();
    router.push('/today');
  }

  const steps = [
    {
      title: 'Tilni tanlang',
      content: (
        <div className="flex flex-wrap gap-2 justify-center">
          {([['uz', "O‘zbekcha"], ['ru', 'Русский'], ['en', 'English']] as [Language, string][]).map(([code, label]) => (
            <button key={code} onClick={() => setLanguage(code)}
              className={cn('px-4 py-2 rounded-lg border',
                language === code ? 'bg-lime text-carbon border-lime font-medium' : 'border-[var(--border)]')}>
              {label}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: profile ? `Salom, ${profile.name}!` : 'Tayyorsiz!',
      content: (
        <div className="space-y-3 text-center">
          <p className="text-sm text-[var(--muted)]">
            Barcha ma’lumotlar brauzeringizda saqlanadi.
          </p>
          <p className="text-xs text-[var(--muted)]">
            Keyinroq Sozlamalar → Demo ma’lumotlar orqali namunaviy ma’lumotlarni qo‘shishingiz mumkin.
          </p>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 bg-[var(--bg)]">
      <div className="w-full max-w-md text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-full bg-lime flex items-center justify-center">
          <svg width="32" height="32" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="28" stroke="#161816" strokeWidth="3"/>
            <circle cx="32" cy="32" r="4" fill="#161816"/>
            <path d="M32 12v20l14 8" stroke="#161816" strokeWidth="3" strokeLinecap="round"/>
          </svg>
        </div>
        <h1 className="font-heading text-xl sm:text-2xl font-semibold">{steps[step].title}</h1>
        {steps[step].content}
        <div className="flex gap-2 justify-center">
          {step > 0 && (
            <button onClick={() => setStep(step - 1)}
              className="px-6 py-2 rounded-full border border-[var(--border)]">
              Orqaga
            </button>
          )}
          {step < steps.length - 1 ? (
            <button onClick={() => setStep(step + 1)}
              className="px-6 py-2 rounded-full bg-carbon text-paper font-medium">
              Keyingi
            </button>
          ) : (
            <button onClick={finish}
              className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-lime text-carbon font-medium">
              Boshlash <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
