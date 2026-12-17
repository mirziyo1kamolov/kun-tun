'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/shared/lib/auth';
import { toast } from 'sonner';
import { ArrowRight, UserPlus } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const register = useAuth((s) => s.register);
  const profile = useAuth((s) => s.profile);
  const hasHydrated = useAuth((s) => s._hasHydrated);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Agar allaqachon ro'yxatdan o'tgan bo'lsa — /today ga
  useEffect(() => {
    if (hasHydrated && profile) {
      router.replace('/today');
    }
  }, [hasHydrated, profile, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Ism kiriting');
      return;
    }
    setBusy(true);
    try {
      register(name);
      toast.success('Xush kelibsiz!');
      // Kichik kechikish — store yangilanishi uchun
      setTimeout(() => router.push('/onboarding'), 100);
    } catch (err) {
      setError('Xatolik: ' + String(err));
      toast.error('Xatolik yuz berdi');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 bg-[var(--bg)]">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto rounded-full bg-lime flex items-center justify-center mb-4">
            <svg width="32" height="32" viewBox="0 0 64 64" fill="none">
              <circle cx="32" cy="32" r="28" stroke="#161816" strokeWidth="3"/>
              <circle cx="32" cy="32" r="4" fill="#161816"/>
              <path d="M32 12v20l14 8" stroke="#161816" strokeWidth="3" strokeLinecap="round"/>
            </svg>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-semibold">Ro‘yxatdan o‘tish</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Lokal profil — parol kerak emas. Ma’lumotlar brauzeringizda qoladi.
          </p>
        </div>

        <form onSubmit={handleSubmit}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
          <div>
            <label className="text-xs text-[var(--muted)]">Ismingiz</label>
            <input
              value={name}
              onChange={(e) => { setName(e.target.value); setError(''); }}
              placeholder="Masalan: Hamidullo"
              autoFocus
              className="w-full mt-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-lime"
            />
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </div>

          <button type="submit" disabled={busy}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-carbon text-paper py-3 font-medium disabled:opacity-50">
            <UserPlus size={18} /> {busy ? 'Yuklanmoqda...' : 'Boshlash'} <ArrowRight size={16} />
          </button>

          <p className="text-center text-xs text-[var(--muted)]">
            Profilingiz bormi?{' '}
            <Link href="/login" className="text-carbon dark:text-lime underline">Kirish</Link>
          </p>
        </form>

        <p className="mt-4 text-center text-xs text-[var(--muted)]">
          <Link href="/" className="underline">← Bosh sahifaga qaytish</Link>
        </p>
      </div>
    </div>
  );
}
