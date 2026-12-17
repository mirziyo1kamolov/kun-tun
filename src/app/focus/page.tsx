'use client';
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/persistence/database';
import { useAppStore } from '@/shared/lib/store';
import { useTranslation } from '@/shared/hooks/useTranslation';
import {
  startFocusSession, pauseSession, resumeSession,
  stopSession, completeSession, computeRemaining, computeElapsed,
} from '@/focus-runtime/timer-engine';
import { Play, Pause, Square, RotateCcw } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

export default function FocusPage() {
  const { t } = useTranslation();
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const [now, setNow] = useState<number | null>(null);
  const [mode, setMode] = useState<'focus' | 'short_break' | 'long_break'>('focus');
  const [minutes, setMinutes] = useState(25);

  useEffect(() => {
    setNow(Date.now());
    const i = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(i);
  }, []);

  const activeSession = useLiveQuery(
    async () => {
      if (!workspaceId) return null;
      const sessions = await db.focusSessions
        .where('workspaceId').equals(workspaceId)
        .filter((s) => s.state === 'running' || s.state === 'paused')
        .toArray();
      return sessions[0] ?? null;
    },
    [workspaceId, now]
  );

  if (now === null) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="w-32 h-32 rounded-full border-4 border-[var(--border)] animate-pulse" />
      </div>
    );
  }

  const remaining = activeSession ? computeRemaining(activeSession, now) : 0;
  const elapsed = activeSession ? computeElapsed(activeSession, now) : 0;
  const total = activeSession?.plannedDuration ?? 0;
  const progress = total > 0 ? Math.min(1, elapsed / total) : 0;

  const mm = Math.floor(remaining / 60000);
  const ss = Math.floor((remaining % 60000) / 1000);
  const display = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;

  async function handleStart() {
    if (!workspaceId) return;
    await startFocusSession(workspaceId, undefined, minutes, mode);
  }

  async function handlePauseResume() {
    if (!activeSession) return;
    if (activeSession.state === 'running') await pauseSession(activeSession.id);
    else await resumeSession(activeSession.id);
  }

  async function handleStop() {
    if (!activeSession) return;
    await stopSession(activeSession.id);
  }

  async function handleComplete() {
    if (!activeSession) return;
    await completeSession(activeSession.id);
  }

  const totalMinutes = activeSession ? Math.round(activeSession.plannedDuration / 60000) : minutes;

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-6">
      <div className="mb-6 sm:mb-8 flex gap-1 sm:gap-2 rounded-full border border-[var(--border)] p-1">
        {(['focus', 'short_break', 'long_break'] as const).map((m) => (
          <button key={m}
            disabled={!!activeSession}
            onClick={() => setMode(m)}
            className={cn(
              'px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm transition',
              mode === m ? 'bg-lime text-carbon font-medium' : 'text-[var(--muted)]',
              activeSession && mode !== m && 'opacity-40'
            )}>
            {m === 'focus' ? t.focus.title : m === 'short_break' ? t.focus.breakTime : t.focus.longBreak}
          </button>
        ))}
      </div>

      <div className="relative flex items-center justify-center">
        <svg className="w-56 h-56 sm:w-72 sm:h-72 -rotate-90">
          <circle cx="50%" cy="50%" r="45%" fill="none" stroke="var(--border)" strokeWidth="6" />
          <circle cx="50%" cy="50%" r="45%" fill="none" stroke="#C8F560" strokeWidth="6"
            strokeDasharray={`${2 * Math.PI * 130}`}
            strokeDashoffset={`${2 * Math.PI * 130 * (1 - progress)}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.2s linear' }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="font-mono-time text-4xl sm:text-6xl md:text-7xl font-semibold tracking-tight">
            {display}
          </div>
          <div className="mt-2 text-xs sm:text-sm text-[var(--muted)]">
            {totalMinutes} {t.focus.minutes}
          </div>
        </div>
      </div>

      <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-2 sm:gap-3 w-full max-w-xs sm:max-w-none justify-center">
        {!activeSession ? (
          <button onClick={handleStart}
            className="flex items-center justify-center gap-2 rounded-full bg-carbon text-paper px-8 py-3 font-medium">
            <Play size={18} /> {t.focus.start}
          </button>
        ) : (
          <>
            <button onClick={handlePauseResume}
              className="flex items-center justify-center gap-2 rounded-full bg-carbon text-paper px-6 py-3 font-medium">
              {activeSession.state === 'running'
                ? <><Pause size={18} /> {t.focus.pause}</>
                : <><Play size={18} /> {t.focus.resume}</>}
            </button>
            <button onClick={handleStop}
              className="flex items-center justify-center gap-2 rounded-full border border-[var(--border)] px-6 py-3 font-medium">
              <Square size={18} /> {t.focus.stop}
            </button>
            <button onClick={handleComplete}
              className="flex items-center justify-center gap-2 rounded-full bg-lime text-carbon px-6 py-3 font-medium">
              <RotateCcw size={18} /> Tugatish
            </button>
          </>
        )}
      </div>

      {!activeSession && (
        <div className="mt-4 sm:mt-6 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-[var(--muted)]">
          <span>Davomiylik:</span>
          {[15, 25, 45, 60].map((m) => (
            <button key={m} onClick={() => setMinutes(m)}
              className={cn(
                'px-3 py-1 rounded-full border',
                minutes === m ? 'border-lime text-carbon dark:text-lime' : 'border-[var(--border)]'
              )}>
              {m}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
