export interface Interval { start: number; end: number; id: string; }

export function overlaps(a: Interval, b: Interval): boolean {
  return a.start < b.end && b.start < a.end;
}
export function findConflicts(intervals: Interval[]): Array<[Interval, Interval]> {
  const conflicts: Array<[Interval, Interval]> = [];
  const sorted = [...intervals].sort((a, b) => a.start - b.start);
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      if (sorted[j].start >= sorted[i].end) break;
      if (overlaps(sorted[i], sorted[j])) conflicts.push([sorted[i], sorted[j]]);
    }
  }
  return conflicts;
}
