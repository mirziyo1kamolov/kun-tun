import { RRule, RRuleSet } from 'rrule';
import { zonedToUtc } from '../date-normalization';

export interface RecurrenceInput {
  date: string; time?: string; timezone: string; rrule: string;
  count?: number; until?: Date;
}

export function expandOccurrences(
  input: RecurrenceInput,
  windowStart: Date,
  windowEnd: Date,
  maxResults = 500
): number[] {
  const startUtc = zonedToUtc(input.date, input.time ?? '00:00', input.timezone);
  const rule = RRule.fromString(input.rrule);
  const set = new RRuleSet();
  set.rrule(new RRule({
    ...rule.options,
    dtstart: startUtc,
    count: input.count,
    until: input.until,
  }));
  const results: number[] = [];
  for (const d of set.between(windowStart, windowEnd, true)) {
    results.push(d.getTime());
    if (results.length >= maxResults) break;
  }
  return results;
}
