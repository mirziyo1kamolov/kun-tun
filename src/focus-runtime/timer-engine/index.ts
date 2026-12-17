import { db, type FocusSession } from '@/persistence/database';

export function computeRemaining(session: FocusSession, now: number = Date.now()): number {
  if (session.state === 'paused' && session.pausedAt) {
    return Math.max(0, session.expectedEndAt - session.pausedAt);
  }
  if (session.state === 'running') {
    return Math.max(0, session.expectedEndAt - now);
  }
  return 0;
}

export function computeElapsed(session: FocusSession, now: number = Date.now()): number {
  const effectiveNow = session.state === 'paused' && session.pausedAt ? session.pausedAt : now;
  const raw = effectiveNow - session.startedAt - session.accumulatedPaused;
  return Math.max(0, Math.min(raw, session.plannedDuration));
}

export async function startFocusSession(
  workspaceId: string,
  taskId: string | undefined,
  minutes: number,
  type: 'focus' | 'short_break' | 'long_break' = 'focus'
): Promise<FocusSession> {
  const now = Date.now();
  const planned = minutes * 60 * 1000;
  const session: FocusSession = {
    id: crypto.randomUUID(),
    workspaceId,
    taskId,
    type,
    startedAt: now,
    plannedDuration: planned,
    expectedEndAt: now + planned,
    accumulatedPaused: 0,
    actualElapsed: 0,
    state: 'running',
  };
  await db.focusSessions.add(session);
  return session;
}

export async function pauseSession(id: string): Promise<void> {
  const s = await db.focusSessions.get(id);
  if (!s || s.state !== 'running') return;
  await db.focusSessions.update(id, {
    state: 'paused',
    pausedAt: Date.now(),
  });
}

export async function resumeSession(id: string): Promise<void> {
  const s = await db.focusSessions.get(id);
  if (!s || s.state !== 'paused' || !s.pausedAt) return;
  const pausedFor = Date.now() - s.pausedAt;
  await db.focusSessions.update(id, {
    state: 'running',
    pausedAt: undefined,
    accumulatedPaused: s.accumulatedPaused + pausedFor,
    expectedEndAt: s.expectedEndAt + pausedFor,
  });
}

export async function stopSession(id: string): Promise<void> {
  const s = await db.focusSessions.get(id);
  if (!s) return;
  const elapsed = computeElapsed(s);
  await db.focusSessions.update(id, {
    state: 'stopped',
    actualElapsed: elapsed,
    completedAt: Date.now(),
  });
}

export async function completeSession(id: string): Promise<void> {
  const s = await db.focusSessions.get(id);
  if (!s) return;
  await db.focusSessions.update(id, {
    state: 'completed',
    actualElapsed: s.plannedDuration,
    completedAt: Date.now(),
  });
}
