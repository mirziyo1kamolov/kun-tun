'use client';
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/persistence/database';
import { useAppStore } from '@/shared/lib/store';
import { useTranslation } from '@/shared/hooks/useTranslation';
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  startOfWeek, endOfWeek, addMonths, subMonths,
  isSameMonth, isSameDay,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import Link from 'next/link';

export default function CalendarPage() {
  const { t } = useTranslation();
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const weekStart = useAppStore((s) => s.weekStart);
  const [current, setCurrent] = useState<Date | null>(null);
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    const d = new Date();
    setCurrent(d);
    setToday(d);
  }, []);

  if (!current || !today) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="h-8 w-48 rounded bg-[var(--border)] animate-pulse" />
      </div>
    );
  }

  const monthStart = startOfMonth(current);
  const monthEnd = endOfMonth(current);
  const rangeStart = startOfWeek(monthStart, { weekStartsOn: weekStart });
  const rangeEnd = endOfWeek(monthEnd, { weekStartsOn: weekStart });
  const days = eachDayOfInterval({ start: rangeStart, end: rangeEnd });

  const startStr = format(rangeStart, 'yyyy-MM-dd');
  const endStr = format(rangeEnd, 'yyyy-MM-dd');

  const reminders = useLiveQuery(
    () => workspaceId
      ? db.reminders.where('workspaceId').equals(workspaceId)
          .filter((r) => r.date >= startStr && r.date <= endStr).toArray()
      : [],
    [workspaceId, startStr, endStr]
  ) ?? [];

  const weekdays = weekStart === 1
    ? ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya']
    : ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6">
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <h1 className="font-heading text-lg sm:text-2xl font-semibold">
          {format(current, 'MMMM yyyy')}
        </h1>
        <div className="flex gap-1">
          <button onClick={() => setCurrent(subMonths(current, 1))} className="p-2 rounded-lg hover:bg-[var(--border)]">
            <ChevronLeft size={18} />
          </button>
          <button onClick={() => setCurrent(new Date())}
            className="px-2 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm border border-[var(--border)]">
            {t.common.today}
          </button>
          <button onClick={() => setCurrent(addMonths(current, 1))} className="p-2 rounded-lg hover:bg-[var(--border)]">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-0.5 sm:gap-1 mb-1 sm:mb-2">
        {weekdays.map((d) => (
          <div key={d} className="text-center text-[10px] sm:text-xs text-[var(--muted)] font-medium py-1">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
        {days.map((day) => {
          const dayStr = format(day, 'yyyy-MM-dd');
          const dayReminders = reminders.filter((r) => r.date === dayStr);
          const inMonth = isSameMonth(day, current);
          const isToday = isSameDay(day, today);

          return (
            <div key={dayStr}
              className={cn(
                'min-h-[60px] sm:min-h-[80px] md:min-h-[100px] rounded-lg border border-[var(--border)] p-1 sm:p-1.5 text-[10px] sm:text-xs',
                !inMonth && 'opacity-40',
                isToday && 'border-lime border-2'
              )}>
              <div className={cn('text-right font-mono-time font-semibold', isToday && 'text-lime')}>
                {format(day, 'd')}
              </div>
              <div className="mt-0.5 sm:mt-1 space-y-0.5">
                {dayReminders.slice(0, 2).map((r) => (
                  <Link key={r.id} href={`/reminders/${r.id}`}
                    className="block truncate rounded bg-[var(--accent)]/20 px-1 py-0.5 text-[9px] sm:text-[10px] hover:bg-[var(--accent)]/40">
                    {r.time} {r.title}
                  </Link>
                ))}
                {dayReminders.length > 2 && (
                  <div className="text-[9px] sm:text-[10px] text-[var(--muted)]">+{dayReminders.length - 2}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
