import { addDays, addMinutes, addHours, format, nextMonday, nextTuesday, nextWednesday, nextThursday, nextFriday, nextSaturday, nextSunday } from 'date-fns';

export interface ParsedCapture {
  type: 'reminder' | 'task';
  title: string;
  date?: string; // YYYY-MM-DD
  time?: string; // HH:mm
  rrule?: string;
  priority?: 1 | 2 | 3 | 4 | null;
  ambiguous?: boolean;
  raw: string;
}

const WEEKDAYS: Record<string, (d: Date) => Date> = {
  dushanba: nextMonday, monday: nextMonday, пн: nextMonday, понедельник: nextMonday,
  seshanba: nextTuesday, tuesday: nextTuesday, вт: nextTuesday, вторник: nextTuesday,
  chorshanba: nextWednesday, wednesday: nextWednesday, ср: nextWednesday, среда: nextWednesday,
  payshanba: nextThursday, thursday: nextThursday, чт: nextThursday, четверг: nextThursday,
  juma: nextFriday, friday: nextFriday, пт: nextFriday, пятница: nextFriday,
  shanba: nextSaturday, saturday: nextSaturday, сб: nextSaturday, суббота: nextSaturday,
  yakshanba: nextSunday, sunday: nextSunday, вс: nextSunday, воскресенье: nextSunday,
};

/**
 * Deterministik, ko'p tilli Quick Capture parser.
 * AI EMAS — faqat oldindan belgilangan patternlar.
 */
export function parseQuickCapture(input: string, now: Date = new Date()): ParsedCapture {
  const raw = input.trim();
  let working = raw.toLowerCase();
  let date: string | undefined;
  let time: string | undefined;
  let rrule: string | undefined;
  let priority: 1 | 2 | 3 | 4 | null = null;

  // Priority
  if (/!(p1|urgent|shoshilinch|срочно)/i.test(working)) { priority = 1; working = working.replace(/!(p1|urgent|shoshilinch|срочно)/ig, ''); }
  else if (/!(p2|high|yuqori|высокий)/i.test(working)) { priority = 2; working = working.replace(/!(p2|high|yuqori|высокий)/ig, ''); }
  else if (/!(p3|normal|oddiy|обычный)/i.test(working)) { priority = 3; working = working.replace(/!(p3|normal|oddiy|обычный)/ig, ''); }
  else if (/!(p4|low|past|низкий)/i.test(working)) { priority = 4; working = working.replace(/!(p4|low|past|низкий)/ig, ''); }

  // Date: today/tomorrow/day after tomorrow (3 til)
  const todayRe = /\b(bugun|today|сегодня)\b/;
  const tomorrowRe = /\b(ertaga|tomorrow|завтра)\b/;
  const dayAfterRe = /\b(indin|day after tomorrow|послезавтра)\b/;

  if (dayAfterRe.test(working)) {
    date = format(addDays(now, 2), 'yyyy-MM-dd');
    working = working.replace(dayAfterRe, '');
  } else if (tomorrowRe.test(working)) {
    date = format(addDays(now, 1), 'yyyy-MM-dd');
    working = working.replace(tomorrowRe, '');
  } else if (todayRe.test(working)) {
    date = format(now, 'yyyy-MM-dd');
    working = working.replace(todayRe, '');
  } else {
    // Weekday
    for (const [key, fn] of Object.entries(WEEKDAYS)) {
      const re = new RegExp(`\\b${key}\\b`);
      if (re.test(working)) {
        date = format(fn(now), 'yyyy-MM-dd');
        working = working.replace(re, '');
        break;
      }
    }
    // Explicit date YYYY-MM-DD
    const isoMatch = working.match(/\b(\d{4}-\d{2}-\d{2})\b/);
    if (!date && isoMatch) {
      date = isoMatch[1];
      working = working.replace(isoMatch[0], '');
    }
    // DD.MM.YYYY
    const dotMatch = working.match(/\b(\d{2})\.(\d{2})\.(\d{4})\b/);
    if (!date && dotMatch) {
      date = `${dotMatch[3]}-${dotMatch[2]}-${dotMatch[1]}`;
      working = working.replace(dotMatch[0], '');
    }
  }

  // Time: HH:MM
  const timeMatch = working.match(/\b(\d{1,2}):(\d{2})\b/);
  if (timeMatch) {
    const hh = String(Math.min(23, parseInt(timeMatch[1], 10))).padStart(2, '0');
    const mm = String(Math.min(59, parseInt(timeMatch[2], 10))).padStart(2, '0');
    time = `${hh}:${mm}`;
    working = working.replace(timeMatch[0], '');
  } else {
    // Relative: in N minutes / hours
    const relMin = working.match(/\b(?:in\s+)?(\d+)\s*(?:min|minut|минут)/i);
    const relHr = working.match(/\b(?:in\s+)?(\d+)\s*(?:hour|soat|час)/i);
    if (relMin) {
      const d = addMinutes(now, parseInt(relMin[1], 10));
      date = format(d, 'yyyy-MM-dd');
      time = format(d, 'HH:mm');
      working = working.replace(relMin[0], '');
    } else if (relHr) {
      const d = addHours(now, parseInt(relHr[1], 10));
      date = format(d, 'yyyy-MM-dd');
      time = format(d, 'HH:mm');
      working = working.replace(relHr[0], '');
    }
  }

  // Recurrence: "har dushanba" / "every monday" / "каждый понедельник"
  const everyDayRe = /\b(har kuni|every day|каждый день)\b/;
  const everyWeekdayRe = /\b(har dushanba|every monday|каждый понедельник)\b/;
  const everyWeekRe = /\b(har hafta|every week|каждую неделю)\b/;
  const everyMonthRe = /\b(har oy|every month|каждый месяц)\b/;

  if (everyDayRe.test(working)) { rrule = 'FREQ=DAILY'; working = working.replace(everyDayRe, ''); }
  else if (everyWeekdayRe.test(working)) { rrule = 'FREQ=WEEKLY;BYDAY=MO'; working = working.replace(everyWeekdayRe, ''); }
  else if (everyWeekRe.test(working)) { rrule = 'FREQ=WEEKLY'; working = working.replace(everyWeekRe, ''); }
  else if (everyMonthRe.test(working)) { rrule = 'FREQ=MONTHLY'; working = working.replace(everyMonthRe, ''); }

  // Clean title
  const title = working.replace(/\b(da|at|в|on)\b/g, '').replace(/\s+/g, ' ').trim();

  const ambiguous = !date && !time && !rrule;

  return {
    type: 'reminder',
    title: title || raw,
    date, time, rrule, priority,
    ambiguous,
    raw,
  };
}
