import type { ScheduleMedicineItem, ScheduleSlot } from './scheduleLogic';

export interface ReminderTimes {
  morning: string; // HH:MM
  afternoon: string; // HH:MM
  night: string; // HH:MM
}

export interface ReminderConfig {
  startDate: string; // YYYY-MM-DD
  times: ReminderTimes;
  /** Required end dates (YYYY-MM-DD) for scheduled medicines whose duration_days is null */
  customEndDates: Record<string, string>;
}

const FIXED_SLOTS: Array<{ key: Exclude<ScheduleSlot, 'as_needed'>; label: string }> = [
  { key: 'morning', label: 'Morning' },
  { key: 'afternoon', label: 'Afternoon' },
  { key: 'night', label: 'Night' },
];

const MONTHS: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

export function getTodayInKolkata(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function isValidTime(value: string): boolean {
  if (!/^\d{2}:\d{2}$/.test(value)) return false;
  const [h, m] = value.split(':').map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

/**
 * Counts inclusive days between two YYYY-MM-DD dates (start === end -> 1).
 * Returns null if invalid or endDate is before startDate.
 */
export function inclusiveDayCount(startDate: string, endDate: string): number | null {
  if (!isValidIsoDate(startDate) || !isValidIsoDate(endDate)) return null;
  const [sy, sm, sd] = startDate.split('-').map(Number);
  const [ey, em, ed] = endDate.split('-').map(Number);
  const startMs = Date.UTC(sy, sm - 1, sd);
  const endMs = Date.UTC(ey, em - 1, ed);
  if (endMs < startMs) return null;
  return Math.floor((endMs - startMs) / 86400000) + 1;
}

function addOneDay(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  const ny = dt.getUTCFullYear();
  const nm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const nd = String(dt.getUTCDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

/**
 * Parses common written prescription follow-up date strings into YYYY-MM-DD without guessing.
 */
export function parseFollowUpDate(raw: string | null): string | null {
  if (!raw) return null;
  const text = raw.trim();
  if (!text) return null;

  if (isValidIsoDate(text)) {
    return text;
  }

  // DD Mon YYYY or DD Month YYYY (e.g. "05 Jan 2027")
  const dmyWord = text.match(/^(\d{1,2})\s+([A-Za-z]+),?\s+(\d{4})$/);
  if (dmyWord) {
    const day = Number(dmyWord[1]);
    const month = MONTHS[dmyWord[2].toLowerCase()];
    const year = Number(dmyWord[3]);
    if (month) {
      const candidate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      return isValidIsoDate(candidate) ? candidate : null;
    }
  }

  // Mon DD, YYYY (e.g. "Jan 5, 2027")
  const mdyWord = text.match(/^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/);
  if (mdyWord) {
    const month = MONTHS[mdyWord[1].toLowerCase()];
    const day = Number(mdyWord[2]);
    const year = Number(mdyWord[3]);
    if (month) {
      const candidate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      return isValidIsoDate(candidate) ? candidate : null;
    }
  }

  // DD/MM/YYYY or DD-MM-YYYY (India standard day-first order)
  const dmyNum = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmyNum) {
    const day = Number(dmyNum[1]);
    const month = Number(dmyNum[2]);
    const year = Number(dmyNum[3]);
    const candidate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return isValidIsoDate(candidate) ? candidate : null;
  }

  return null;
}

export function getScheduledItems(items: ScheduleMedicineItem[]): ScheduleMedicineItem[] {
  return items.filter((item) =>
    item.selectedSlots.some(
      (slot) => slot === 'morning' || slot === 'afternoon' || slot === 'night'
    )
  );
}

/**
 * Scheduled (non-"As needed") medicines with no confirmed duration_days require a user-chosen end date.
 */
export function getItemsNeedingEndDate(items: ScheduleMedicineItem[]): ScheduleMedicineItem[] {
  return getScheduledItems(items).filter((item) => item.medicine.duration_days === null);
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function toCompactDate(isoDate: string): string {
  return isoDate.replace(/-/g, '');
}

function formatUtcStamp(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  const ss = String(date.getUTCSeconds()).padStart(2, '0');
  return `${y}${m}${d}T${hh}${mm}${ss}Z`;
}

function formatLocalDateTime(isoDate: string, timeHHMM: string): string {
  const [hh, mm] = timeHHMM.split(':');
  return `${toCompactDate(isoDate)}T${hh}${mm}00`;
}

function addMinutesToDateTime(
  isoDate: string,
  timeHHMM: string,
  minutesToAdd: number
): { date: string; time: string } {
  const [h, m] = timeHHMM.split(':').map(Number);
  const totalMinutes = h * 60 + m + minutesToAdd;
  if (totalMinutes < 24 * 60) {
    const nh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
    const nm = String(totalMinutes % 60).padStart(2, '0');
    return { date: isoDate, time: `${nh}:${nm}` };
  }
  const rem = totalMinutes % (24 * 60);
  const nh = String(Math.floor(rem / 60)).padStart(2, '0');
  const nm = String(rem % 60).padStart(2, '0');
  return { date: addOneDay(isoDate), time: `${nh}:${nm}` };
}

/**
 * Folds an RFC 5545 content line at 75 octets without splitting UTF-8 characters.
 */
function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) {
    return line;
  }
  const out: string[] = [];
  let current = '';
  let currentBytes = 0;

  for (const ch of line) {
    const chBytes = encoder.encode(ch).length;
    const limit = out.length === 0 ? 75 : 74; // continuation lines start with a single space
    if (currentBytes + chBytes > limit && current.length > 0) {
      out.push(current);
      current = ch;
      currentBytes = chBytes;
    } else {
      current += ch;
      currentBytes += chBytes;
    }
  }
  if (current.length > 0) {
    out.push(current);
  }
  return out.join('\r\n ');
}

export interface GeneratedIcsResult {
  icsContent: string;
  eventCount: number;
  hasFollowUpEvent: boolean;
  unparsedFollowUp: string | null;
}

/**
 * Generates a valid RFC 5545 .ics calendar file in Asia/Kolkata time zone.
 * - Creates daily repeating events with a VALARM at PT0S for Morning, Afternoon, and Night only.
 * - Never creates events or alarms for "As needed" (e.g. SOS).
 * - Uses confirmed duration_days COUNT when present; otherwise requires an explicit user end date.
 * - Adds follow-up date as an all-day event if present and parseable.
 */
export function generateRemindersIcs(
  items: ScheduleMedicineItem[],
  followUpDate: string | null,
  config: ReminderConfig
): GeneratedIcsResult {
  const dtStamp = formatUtcStamp(new Date());
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Parcha Saathi//Prescription Reminders//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Parcha Saathi Reminders',
    'X-WR-TIMEZONE:Asia/Kolkata',
    'BEGIN:VTIMEZONE',
    'TZID:Asia/Kolkata',
    'BEGIN:STANDARD',
    'DTSTART:19700101T000000',
    'TZOFFSETFROM:+0530',
    'TZOFFSETTO:+0530',
    'TZNAME:IST',
    'END:STANDARD',
    'END:VTIMEZONE',
  ];

  let eventCount = 0;

  for (const item of items) {
    const { medicine, matchedRule } = item;

    // Never create calendar events or alarms for "As needed" (including SOS).
    const activeFixedSlots = FIXED_SLOTS.filter((slot) =>
      item.selectedSlots.includes(slot.key)
    );
    if (activeFixedSlots.length === 0) {
      continue;
    }

    let repeatCount: number | null = null;
    if (medicine.duration_days !== null) {
      if (medicine.duration_days <= 0) {
        continue;
      }
      repeatCount = medicine.duration_days;
    } else {
      const endDate = config.customEndDates[item.id] ?? '';
      repeatCount = inclusiveDayCount(config.startDate, endDate);
      if (repeatCount === null || repeatCount <= 0) {
        throw new Error('MISSING_END_DATE');
      }
    }

    const nameText = medicine.name.trim() || 'Medicine';
    const summaryParts = [nameText];
    if (medicine.strength.trim()) summaryParts.push(medicine.strength.trim());
    if (medicine.dose.trim()) summaryParts.push(`(${medicine.dose.trim()})`);
    const summary = summaryParts.join(' ');

    const descParts = [
      `Medicine: ${medicine.name.trim() || 'Not written'}`,
      `Strength: ${medicine.strength.trim() || 'Not written'}`,
      `Dose: ${medicine.dose.trim() || 'Not written'}`,
      `Food: ${medicine.food.trim() || 'Not written'}`,
      `Written as: ${medicine.frequency_as_written.trim() || 'Not written'}`,
    ];
    if (medicine.duration_days !== null) {
      descParts.push(`Duration: ${medicine.duration_days} ${medicine.duration_days === 1 ? 'day' : 'days'}`);
    }
    if (followUpDate && followUpDate.trim()) {
      descParts.push(`Follow-up date: ${followUpDate.trim()}`);
    }
    descParts.push('Check with your doctor or pharmacist. Emergency: 112.');
    const description = descParts.join('\n');

    for (const slot of activeFixedSlots) {
      const startTime = config.times[slot.key];
      const endObj = addMinutesToDateTime(config.startDate, startTime, 15);
      const slotSummary =
        slot.key === 'night' && matchedRule?.code === 'HS'
          ? `${summary} — Bedtime`
          : `${summary} — ${slot.label}`;
      const uid = `parcha-${item.id}-${slot.key}-${toCompactDate(config.startDate)}@parchasaathi.local`;

      lines.push(
        'BEGIN:VEVENT',
        `UID:${uid}`,
        `DTSTAMP:${dtStamp}`,
        `DTSTART;TZID=Asia/Kolkata:${formatLocalDateTime(config.startDate, startTime)}`,
        `DTEND;TZID=Asia/Kolkata:${formatLocalDateTime(endObj.date, endObj.time)}`,
        `RRULE:FREQ=DAILY;COUNT=${repeatCount}`,
        `SUMMARY:${escapeIcsText(slotSummary)}`,
        `DESCRIPTION:${escapeIcsText(description)}`,
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        'TRIGGER:PT0S',
        `DESCRIPTION:${escapeIcsText(slotSummary)}`,
        'END:VALARM',
        'END:VEVENT'
      );
      eventCount += 1;
    }
  }

  let hasFollowUpEvent = false;
  let unparsedFollowUp: string | null = null;
  const cleanFollowUp = followUpDate?.trim() ?? '';

  if (cleanFollowUp.length > 0) {
    const parsedFollowUp = parseFollowUpDate(cleanFollowUp);
    if (parsedFollowUp) {
      const nextDay = addOneDay(parsedFollowUp);
      const followSummary = `Follow-up: ${cleanFollowUp}`;
      const followDesc = `Follow-up date as written on prescription: ${cleanFollowUp}.\nCheck with your doctor or pharmacist. Emergency: 112.`;
      lines.push(
        'BEGIN:VEVENT',
        `UID:parcha-followup-${toCompactDate(parsedFollowUp)}@parchasaathi.local`,
        `DTSTAMP:${dtStamp}`,
        `DTSTART;VALUE=DATE:${toCompactDate(parsedFollowUp)}`,
        `DTEND;VALUE=DATE:${toCompactDate(nextDay)}`,
        `SUMMARY:${escapeIcsText(followSummary)}`,
        `DESCRIPTION:${escapeIcsText(followDesc)}`,
        'END:VEVENT'
      );
      hasFollowUpEvent = true;
      eventCount += 1;
    } else {
      unparsedFollowUp = cleanFollowUp;
    }
  }

  lines.push('END:VCALENDAR');

  return {
    icsContent: `${lines.map(foldIcsLine).join('\r\n')}\r\n`,
    eventCount,
    hasFollowUpEvent,
    unparsedFollowUp,
  };
}
