'use client';
import { Suspense, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Home, Calendar, Plus, Timer, Repeat, BarChart3, Settings,
  Bot, FolderKanban, Menu, X, LogOut, User, FileSpreadsheet, Upload,
} from 'lucide-react';
import { ensureDefaults, db } from '@/persistence/database';
import { useAppStore } from '@/shared/lib/store';
import { useAuth } from '@/shared/lib/auth';
import { useTranslation } from '@/shared/hooks/useTranslation';
import { cn } from '@/shared/lib/cn';
import { QuickCapture } from '@/today-experience/quick-actions/QuickCapture';

const PUBLIC_ROUTES = ['/', '/onboarding', '/register', '/login'];

function isPublic(pathname: string): boolean {
  return PUBLIC_ROUTES.includes(pathname);
}

function AppShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useTranslation();
  const setActiveWorkspace = useAppStore((s) => s.setActiveWorkspace);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const profile = useAuth((s) => s.profile);
  const hasHydrated = useAuth((s) => s._hasHydrated);
  const logout = useAuth((s) => s.logout);
  const [quickOpen, setQuickOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    ensureDefaults().then(async () => {
      if (!activeWorkspaceId) {
        const first = await db.workspaces.toCollection().first();
        if (first) setActiveWorkspace(first.id);
      }
    });
  }, [activeWorkspaceId, setActiveWorkspace]);

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  useEffect(() => {
    if (!mounted || !hasHydrated) return;
    if (!profile && !isPublic(pathname)) {
      router.replace('/register');
    }
  }, [mounted, hasHydrated, profile, pathname, router]);

  if (!mounted || !hasHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
        <div className="w-10 h-10 rounded-full border-2 border-[var(--border)] border-t-lime animate-spin" />
      </div>
    );
  }

  if (isPublic(pathname)) return <>{children}</>;

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
        <div className="text-center space-y-3">
          <p className="text-sm text-[var(--muted)]">Yo‘naltirilmoqda...</p>
          <Link href="/register" className="inline-block rounded-lg bg-lime text-carbon px-4 py-2 text-sm font-medium">
            Ro‘yxatdan o‘tish
          </Link>
        </div>
      </div>
    );
  }

  const navItems = [
    { href: '/today', label: t.nav.today, icon: Home },
    { href: '/calendar', label: t.nav.calendar, icon: Calendar },
    { href: '/focus', label: t.nav.focus, icon: Timer },
    { href: '/habits', label: t.nav.habits, icon: Repeat },
    { href: '/projects', label: 'Loyihalar', icon: FolderKanban },
    { href: '/insights', label: t.nav.insights, icon: BarChart3 },
    { href: '/bot-simulator', label: 'Remi', icon: Bot },
  ];

  const sideItems = [
    { href: '/reports', label: 'Hisobotlar', icon: FileSpreadsheet },
    { href: '/import', label: 'Import', icon: Upload },
    { href: '/notification-center', label: 'Bildirishnomalar', icon: Bot },
    { href: '/settings', label: 'Sozlamalar', icon: Settings },
  ];

  function handleLogout() {
    if (!confirm('Chiqishni tasdiqlaysizmi?')) return;
    logout();
    router.push('/');
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      {/* Desktop header */}
      <header className="hidden md:flex sticky top-0 z-40 items-center justify-between border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur px-4 lg:px-6 h-14">
        <Link href="/today" className="flex items-center gap-2 font-heading font-semibold shrink-0">
          <svg width="24" height="24" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="3"/>
            <circle cx="32" cy="32" r="4" fill="#C8F560"/>
            <path d="M32 12v20l14 8" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
          </svg>
          <span className="hidden lg:inline">ReminderBot</span>
        </Link>
        <nav className="flex items-center gap-1 overflow-x-auto">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm transition whitespace-nowrap',
                pathname.startsWith(href)
                  ? 'bg-[var(--accent)] text-carbon font-medium'
                  : 'hover:bg-[var(--border)]'
              )}>
              <Icon size={16} /> <span className="hidden xl:inline">{label}</span>
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 shrink-0">
          <Link href="/settings" className="p-2 rounded-full hover:bg-[var(--border)]">
            <Settings size={16} />
          </Link>
          <button onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--border)] text-sm hover:bg-[var(--border)]">
            <LogOut size={14} />
            <span className="hidden lg:inline">{profile.name}</span>
          </button>
        </div>
      </header>

      {/* Mobile header */}
      <header className="md:hidden sticky top-0 z-40 flex items-center justify-between border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur px-3 h-14">
        <button onClick={() => setMenuOpen(!menuOpen)} className="p-2 rounded-full hover:bg-[var(--border)]">
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <Link href="/today" className="font-heading font-semibold text-sm">ReminderBot</Link>
        <button onClick={() => setQuickOpen(true)}
          className="w-9 h-9 rounded-full bg-carbon text-paper flex items-center justify-center">
          <Plus size={18} />
        </button>
      </header>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/40" onClick={() => setMenuOpen(false)}>
          <div className="absolute left-0 top-0 bottom-0 w-64 bg-[var(--surface)] p-4 pt-14 flex flex-col"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 pb-4 border-b border-[var(--border)] mb-4">
              <div className="w-10 h-10 rounded-full bg-lime flex items-center justify-center">
                <User size={18} className="text-carbon" />
              </div>
              <div className="min-w-0">
                <div className="font-medium truncate text-sm">{profile.name}</div>
                <div className="text-xs text-[var(--muted)]">Lokal profil</div>
              </div>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto">
              {[...navItems, ...sideItems].map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href}
                  className={cn('flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm',
                    pathname.startsWith(href) ? 'bg-[var(--accent)] text-carbon font-medium' : 'hover:bg-[var(--border)]')}>
                  <Icon size={18} /> {label}
                </Link>
              ))}
            </nav>

            <button onClick={handleLogout}
              className="mt-4 flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-500 hover:bg-[var(--border)]">
              <LogOut size={18} /> Chiqish
            </button>
          </div>
        </div>
      )}

      <main className="pb-20 md:pb-8">{children}</main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border)] bg-[var(--bg)] grid grid-cols-5 h-16">
        {navItems.slice(0, 2).map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href}
            className={cn('flex flex-col items-center justify-center gap-0.5 text-[10px]',
              pathname.startsWith(href) ? 'text-carbon dark:text-lime' : 'text-[var(--muted)]')}>
            <Icon size={20} /> {label}
          </Link>
        ))}
        <button onClick={() => setQuickOpen(true)} className="flex items-center justify-center">
          <span className="w-12 h-12 rounded-full bg-carbon text-paper flex items-center justify-center -mt-4 shadow-lg">
            <Plus size={22} />
          </span>
        </button>
        {navItems.slice(2, 4).map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href}
            className={cn('flex flex-col items-center justify-center gap-0.5 text-[10px]',
              pathname.startsWith(href) ? 'text-carbon dark:text-lime' : 'text-[var(--muted)]')}>
            <Icon size={20} /> {label}
          </Link>
        ))}
      </nav>

      <QuickCapture open={quickOpen} onClose={() => setQuickOpen(false)} />
    </div>
  );
}

// Suspense boundary — Next.js 16.5 Instant Navigation uchun
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
        <div className="w-10 h-10 rounded-full border-2 border-[var(--border)] border-t-lime animate-spin" />
      </div>
    }>
      <AppShellInner>{children}</AppShellInner>
    </Suspense>
  );
}
