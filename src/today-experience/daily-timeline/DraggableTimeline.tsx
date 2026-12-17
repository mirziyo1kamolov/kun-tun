'use client';
import { useState } from 'react';
import { db } from '@/persistence/database';
import { format } from 'date-fns';
import Link from 'next/link';
import { Clock, Check, GripVertical } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { toast } from 'sonner';

interface TimelineItem {
  id: string;
  kind: 'reminder' | 'task';
  title: string;
  time?: string;
}

export function DraggableTimeline({
  items,
  date,
  hourHeight = 64,
}: {
  items: TimelineItem[];
  date: string;
  hourHeight?: number;
}) {
  const [dragging, setDragging] = useState<string | null>(null);
  const [hover, setHover] = useState<number | null>(null);

  async function handleDrop(hour: number) {
    if (!dragging) return;
    const item = items.find((i) => i.id === dragging);
    if (!item) return;
    const newTime = `${String(hour).padStart(2, '0')}:00`;

    if (item.kind === 'reminder') {
      await db.reminders.update(item.id, { time: newTime, updatedAt: Date.now() });
      toast.success(`Eslatma ${newTime} ga ko'chirildi`);
    } else {
      const ts = new Date(`${date}T${newTime}:00`).getTime();
      await db.tasks.update(item.id, { plannedStart: ts, updatedAt: Date.now() });
      toast.success(`Vazifa ${newTime} ga ko'chirildi`);
    }
    setDragging(null);
    setHover(null);
  }

  return (
    <div className="relative">
      {Array.from({ length: 24 }, (_, h) => (
        <div key={h}
          className={cn('relative flex gap-2 sm:gap-4',
            hover === h && 'bg-lime/10')}
          style={{ minHeight: `${hourHeight}px` }}
          onDragOver={(e) => { e.preventDefault(); setHover(h); }}
          onDragLeave={() => setHover(null)}
          onDrop={(e) => { e.preventDefault(); handleDrop(h); }}>
          <div className="w-10 sm:w-12 text-right text-[10px] sm:text-xs text-[var(--muted)] font-mono-time pt-1 shrink-0">
            {String(h).padStart(2, '0')}:00
          </div>
          <div className="flex-1 relative border-t border-[var(--border)] pt-2 space-y-1">
            {items.filter((i) => i.time && parseInt(i.time.split(':')[0], 10) === h).map((item) => (
              <div key={item.id}
                draggable
                onDragStart={() => setDragging(item.id)}
                onDragEnd={() => { setDragging(null); setHover(null); }}
                className={cn(
                  'group flex items-center gap-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] px-2 sm:px-3 py-2 text-xs sm:text-sm cursor-grab active:cursor-grabbing',
                  dragging === item.id && 'opacity-50'
                )}>
                <GripVertical size={14} className="text-[var(--muted)] shrink-0" />
                {item.kind === 'reminder'
                  ? <Clock size={14} className="text-carbon dark:text-lime shrink-0" />
                  : <Check size={14} className="text-carbon dark:text-lime shrink-0" />}
                <Link href={item.kind === 'reminder' ? `/reminders/${item.id}` : `/tasks/${item.id}`}
                  className="font-medium truncate flex-1">{item.title}</Link>
                <span className="font-mono-time text-xs text-[var(--muted)] shrink-0">{item.time}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
