'use client';
import { useEffect } from 'react';
import { useAppStore } from '@/shared/lib/store';
import { checkDueReminders } from '@/notification-runtime/eligibility-engine';

export function NotificationRunner() {
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  useEffect(() => {
    if (!workspaceId) return;
    const tick = () => checkDueReminders(workspaceId);
    tick();
    const i = setInterval(tick, 30000);
    return () => clearInterval(i);
  }, [workspaceId]);
  return null;
}
