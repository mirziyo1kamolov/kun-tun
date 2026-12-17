'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/shared/lib/auth';
import { toast } from 'sonner';
import { LogIn } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const profile = useAuth((s) => s.profile);
  const register = useAuth((s) => s.register);
  const hasHydrated = useAuth((s) => s._hasHydrated);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (hasHydrated && profile) {
      router.replace('/today');
    }
  }, [hasHydrated, profile, router]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!name.trim()) { setError('Ism kiriting'); return; }
    register(name);
    toast.success('Qaytdingiz!');
    setTimeout(() => router.push('/today'), 100);
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 bg-[var(--bg)]">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-heading text-2xl sm:text-3xl font-semibold">Kirish</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Lokal profilingizga qaytish uchun ismingizni kiriting.
          </p>
        </div>

        {profile && (
          <div className="mb-4 rounded-xl border border-lime bg-lime/10 p-4 text-sm">
            <div className="font-medium">Faol profil: {profile.name}</div>
            <div className="text-xs text-[var(--muted)] mt-1">
              Yaratilgan: {new Date(profile.createdAt).toLocaleDateString()}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
          <div>
            <label className="text-xs text-[var(--muted)]">Ismingiz</label>
            <input
              value={name}
              onChange={(e) => { setName(e.target.value); setError(''); }}
              placeholder="Ismingizni kiriting"
              autoFocus
              className="w-full mt-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-lime"
            />
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </div>

          <button type="submit"
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-carbon text-paper py-3 font-medium">
            <LogIn size={18} /> Kirish
          </button>

          <p className="text-center text-xs text-[var(--muted)]">
            Profilingiz yo‘qmi?{' '}
            <Link href="/register" className="text-carbon dark:text-lime underline">Ro‘yxatdan o‘tish</Link>
          </p>
        </form>

        <p className="mt-4 text-center text-xs text-[var(--muted)]">
          <Link href="/" className="underline">← Bosh sahifaga qaytish</Link>
        </p>
      </div>
    </div>
  );
}
