import type {
  DateRangePresetId,
  DateTimePickerPublicSingle,
  DateTimePickerPublicValue,
  DateTimePickerValue,
  DateTimePickerValueMode,
  IDateTimePickerRange,
  ITimeSlot,
  TimeMode
} from './date-time-picker-constants.js';
import { isSameDate } from '@tylertech/forge/internal';
import { getTemporal } from './temporal-loader.js';

const SLOT_REFERENCE_YEAR = 2000;
const SLOT_REFERENCE_MONTH = 0;
const SLOT_REFERENCE_DAY = 1;
const TIME_PATTERN_BASIC = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/;
const TIME_PATTERN_AMPM = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp][Mm])$/;

export interface IParsedTime {
  hours: number;
  minutes: number;
  seconds: number;
}

/** Parses a time string in 24-hour `HH:mm[:ss]` or 12-hour `h:mm[:ss] am/pm` form. */
export function parseTimeString(input: string | null | undefined): IParsedTime | null {
  if (!input) {
    return null;
  }
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  const ampmMatch = trimmed.match(TIME_PATTERN_AMPM);
  if (ampmMatch) {
    const meridiem = ampmMatch[4].toLowerCase();
    let ampmHours = Number(ampmMatch[1]);
    const ampmMinutes = Number(ampmMatch[2]);
    const ampmSeconds = ampmMatch[3] ? Number(ampmMatch[3]) : 0;
    if (ampmHours < 1 || ampmHours > 12 || ampmMinutes > 59 || ampmSeconds > 59) {
      return null;
    }
    if (meridiem === 'am') {
      ampmHours = ampmHours === 12 ? 0 : ampmHours;
    } else {
      ampmHours = ampmHours === 12 ? 12 : ampmHours + 12;
    }
    return { hours: ampmHours, minutes: ampmMinutes, seconds: ampmSeconds };
  }

  const basic = trimmed.match(TIME_PATTERN_BASIC);
  if (!basic) {
    return null;
  }
  const basicHours = Number(basic[1]);
  const basicMinutes = Number(basic[2]);
  const basicSeconds = basic[3] ? Number(basic[3]) : 0;
  if (basicHours > 23 || basicMinutes > 59 || basicSeconds > 59) {
    return null;
  }
  return { hours: basicHours, minutes: basicMinutes, seconds: basicSeconds };
}

/** Formats a parsed time into a canonical `HH:mm` or `HH:mm:ss` string. */
export function formatCanonicalTime(time: IParsedTime, allowSeconds: boolean): string {
  const hh = String(time.hours).padStart(2, '0');
  const mm = String(time.minutes).padStart(2, '0');
  if (allowSeconds) {
    const ss = String(time.seconds).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }
  return `${hh}:${mm}`;
}

/** Compares two parsed times in absolute order (HH:mm:ss). */
export function compareTimes(a: IParsedTime, b: IParsedTime): number {
  const aTotal = a.hours * 3600 + a.minutes * 60 + a.seconds;
  const bTotal = b.hours * 3600 + b.minutes * 60 + b.seconds;
  return aTotal - bTotal;
}

/** Generates canonical slot times from `min` to `max` (inclusive) every `stepMinutes`. */
export function buildSlotsFromRange(min: string, max: string, stepMinutes: number, allowSeconds: boolean): ITimeSlot[] {
  const parsedMin = parseTimeString(min);
  const parsedMax = parseTimeString(max);
  const step = Math.max(1, Math.floor(stepMinutes));
  if (!parsedMin || !parsedMax) {
    return [];
  }
  if (compareTimes(parsedMin, parsedMax) > 0) {
    return [];
  }
  const result: ITimeSlot[] = [];
  let total = parsedMin.hours * 60 + parsedMin.minutes;
  const end = parsedMax.hours * 60 + parsedMax.minutes;
  while (total <= end) {
    const hours = Math.floor(total / 60);
    const minutes = total % 60;
    result.push({
      value: formatCanonicalTime({ hours, minutes, seconds: 0 }, allowSeconds)
    });
    total += step;
  }
  return result;
}

/** Uses a fixed reference date so slot labels never drift across DST boundaries. */
function timeToReferenceDate(time: IParsedTime): Date {
  return new Date(SLOT_REFERENCE_YEAR, SLOT_REFERENCE_MONTH, SLOT_REFERENCE_DAY, time.hours, time.minutes, time.seconds);
}

/** Formats a canonical time string for display; pass `formatter` to reuse one across many slots. */
export function formatSlotLabel(
  value: string,
  locale: string | undefined,
  use24HourTime: boolean,
  allowSeconds: boolean,
  formatter?: Intl.DateTimeFormat
): string {
  const parsed = parseTimeString(value);
  if (!parsed) {
    return value;
  }
  const ref = timeToReferenceDate(parsed);
  if (formatter) {
    return formatter.format(ref);
  }
  const options: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    hour12: !use24HourTime,
    hourCycle: use24HourTime ? 'h23' : 'h12'
  };
  if (allowSeconds) {
    options.second = '2-digit';
  }
  return new Intl.DateTimeFormat(locale, options).format(ref);
}

/** Merges a calendar Date with a canonical time string into a single Date. */
export function mergeDateAndTime(date: Date | null, time: string | null): Date | null {
  if (!date) {
    return null;
  }
  const parsed = parseTimeString(time);
  if (!parsed) {
    return null;
  }
  const merged = new Date(date);
  merged.setHours(parsed.hours, parsed.minutes, parsed.seconds, 0);
  return merged;
}

/** Extracts a canonical time string from a Date. */
export function timeFromDate(date: Date | null | undefined, allowSeconds: boolean): string | null {
  if (!date) {
    return null;
  }
  return formatCanonicalTime(
    {
      hours: date.getHours(),
      minutes: date.getMinutes(),
      seconds: date.getSeconds()
    },
    allowSeconds
  );
}

/** Extracts the calendar-only Date part (midnight) from a Date. */
export function dateOnly(date: Date | null | undefined): Date | null {
  if (!date) {
    return null;
  }
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isRange(value: unknown): value is IDateTimePickerRange {
  return (
    !!value &&
    typeof value === 'object' &&
    'from' in value &&
    'to' in value &&
    (value as IDateTimePickerRange).from instanceof Date &&
    (value as IDateTimePickerRange).to instanceof Date
  );
}

/** Structural equality for a picker value: both null, both equal instants, or both equal ranges. */
export function valuesEqual(a: DateTimePickerValue, b: DateTimePickerValue): boolean {
  if (a == null && b == null) {
    return true;
  }
  if (a == null || b == null) {
    return false;
  }
  if (isRange(a) && isRange(b)) {
    return a.from.getTime() === b.from.getTime() && a.to.getTime() === b.to.getTime();
  }
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime();
  }
  return false;
}

/**
 * Publishes the picker value to form submission via `ElementInternals`, as local wall-clock time like a native
 * `datetime-local` input (`2026-11-10T14:00`). Ranges use `name.from`/`name.to`.
 */
export function applyFormValue(internals: ElementInternals, name: string, value: DateTimePickerValue, allowSeconds: boolean): void {
  if (value == null) {
    internals.setFormValue(null);
    return;
  }
  if (isRange(value)) {
    const fd = new FormData();
    const base = name || '';
    fd.append(`${base}.from`, toLocalIsoString(value.from, allowSeconds));
    fd.append(`${base}.to`, toLocalIsoString(value.to, allowSeconds));
    internals.setFormValue(fd, fd);
    return;
  }
  const local = toLocalIsoString(value, allowSeconds);
  internals.setFormValue(local, local);
}

/** Strips sub-minute (or sub-second) precision so equality checks don't churn on stray ms. */
function normalizePrecision(date: Date, allowSeconds: boolean): Date {
  if (allowSeconds) {
    date.setMilliseconds(0);
  } else {
    date.setSeconds(0, 0);
  }
  return date;
}

/** Coerces a `Date`, ISO string, `{ from, to }` range, or `null` into the internal value shape. */
export function coerceValue(input: unknown, timeMode: TimeMode, allowSeconds: boolean): DateTimePickerValue {
  if (input == null || input === '') {
    return null;
  }

  if (timeMode === 'range') {
    if (typeof input === 'string') {
      const parts = input.split('|');
      if (parts.length === 2) {
        const from = parseMaybeDate(parts[0]);
        const to = parseMaybeDate(parts[1]);
        if (from && to) {
          return { from: normalizePrecision(from, allowSeconds), to: normalizePrecision(to, allowSeconds) };
        }
      }
      return null;
    }
    if (typeof input === 'object' && input !== null) {
      const candidate = input as Partial<IDateTimePickerRange>;
      const from = parseMaybeDate(candidate.from);
      const to = parseMaybeDate(candidate.to);
      if (from && to) {
        return { from: normalizePrecision(from, allowSeconds), to: normalizePrecision(to, allowSeconds) };
      }
    }
    return null;
  }

  const date = parseMaybeDate(input);
  if (date) {
    return normalizePrecision(date, allowSeconds);
  }
  return null;
}

const LOCAL_DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
const LAST_HOUR = 23;
const LAST_MINUTE = 59;
const LAST_SECOND = 59;
const LAST_MILLISECOND = 999;
const LOCAL_DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?$/;

/** Parses a timezone-less ISO string as local time (date-only strings would otherwise parse as UTC). */
function parseLocalIsoString(trimmed: string): Date | null {
  const dateOnlyMatch = trimmed.match(LOCAL_DATE_ONLY);
  if (dateOnlyMatch) {
    return new Date(Number(dateOnlyMatch[1]), Number(dateOnlyMatch[2]) - 1, Number(dateOnlyMatch[3]));
  }
  const dateTime = trimmed.match(LOCAL_DATE_TIME);
  if (dateTime) {
    return new Date(
      Number(dateTime[1]),
      Number(dateTime[2]) - 1,
      Number(dateTime[3]),
      Number(dateTime[4]),
      Number(dateTime[5]),
      dateTime[6] ? Number(dateTime[6]) : 0
    );
  }
  return null;
}

/** Parses a `Date`/ISO-string/number/Temporal value into a local `Date`, treating timezone-less ISO strings as local wall-clock. Returns `null` if unparseable. */
export function parseMaybeDate(input: unknown): Date | null {
  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : new Date(input);
  }
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) {
      return null;
    }
    const local = parseLocalIsoString(trimmed);
    if (local) {
      return Number.isNaN(local.getTime()) ? null : local;
    }
    const date = new Date(trimmed);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  if (typeof input === 'number') {
    const date = new Date(input);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return temporalToDate(input);
}

/** Parses an upper bound like {@link parseMaybeDate}, except a date-only string covers that whole local day. */
export function parseUpperBound(input: unknown): Date | null {
  const bound = parseMaybeDate(input);
  if (bound && typeof input === 'string' && LOCAL_DATE_ONLY.test(input.trim())) {
    bound.setHours(LAST_HOUR, LAST_MINUTE, LAST_SECOND, LAST_MILLISECOND);
  }
  return bound;
}

/** Converts a duck-typed `Temporal.PlainDateTime`/`PlainDate` into a local `Date`. */
function temporalToDate(input: unknown): Date | null {
  if (!input || typeof input !== 'object') {
    return null;
  }
  const candidate = input as { year?: unknown; month?: unknown; day?: unknown; hour?: unknown; minute?: unknown; second?: unknown };
  if (typeof candidate.year !== 'number' || typeof candidate.month !== 'number' || typeof candidate.day !== 'number') {
    return null;
  }
  const hour = typeof candidate.hour === 'number' ? candidate.hour : 0;
  const minute = typeof candidate.minute === 'number' ? candidate.minute : 0;
  const second = typeof candidate.second === 'number' ? candidate.second : 0;
  return new Date(candidate.year, candidate.month - 1, candidate.day, hour, minute, second);
}

/** Computes local-midnight date endpoints for a quick-range preset relative to `now`. */
export function computePreset(id: DateRangePresetId, now: Date, firstDayOfWeek: number): { from: Date; to: Date } {
  const midnight = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const addDays = (d: Date, n: number): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const today = midnight(now);

  switch (id) {
    case 'today':
      return { from: today, to: new Date(today) };
    case 'this-week': {
      const dow = today.getDay();
      const diffToStart = (dow - firstDayOfWeek + 7) % 7;
      const weekStart = addDays(today, -diffToStart);
      const weekEnd = addDays(weekStart, 6);
      return { from: weekStart, to: weekEnd };
    }
    case 'next-7-days':
      return { from: today, to: addDays(today, 6) };
    case 'this-month': {
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      return { from: monthStart, to: monthEnd };
    }
  }
}

const MS_PER_MINUTE = 60_000;
const MS_PER_HOUR = 3_600_000;
const MS_PER_DAY = 86_400_000;

interface IDurationFormatter {
  format: (val: Record<string, number>) => string;
}
type DurationFormatType = new (locale: string | undefined, opts: { style: string }) => IDurationFormatter;

const durationFormatters = new Map<string | undefined, IDurationFormatter>();

/** Constructing an `Intl.DurationFormat` is costly and it runs on every range render and keystroke, so reuse one per locale. */
function durationFormatterFor(locale: string | undefined): IDurationFormatter {
  let formatter = durationFormatters.get(locale);
  if (!formatter) {
    const DurationFormatCtor = (Intl as unknown as { DurationFormat: DurationFormatType }).DurationFormat;
    formatter = new DurationFormatCtor(locale, { style: 'long' });
    durationFormatters.set(locale, formatter);
  }
  return formatter;
}

/** Formats the duration between two dates, or `''` when `to <= from`. */
export function formatDuration(from: Date, to: Date, locale?: string): string {
  const ms = to.getTime() - from.getTime();
  if (ms <= 0) {
    return '';
  }

  // Count calendar days, not 24h chunks, so DST days don't skew the result.
  const fromMidnight = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const toMidnight = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  let days = Math.round((toMidnight.getTime() - fromMidnight.getTime()) / MS_PER_DAY);
  let remainder = to.getTime() - toMidnight.getTime() - (from.getTime() - fromMidnight.getTime());
  if (remainder < 0) {
    days -= 1;
    remainder += MS_PER_DAY;
  }
  const hours = Math.floor(remainder / MS_PER_HOUR);
  const minutes = Math.floor((remainder % MS_PER_HOUR) / MS_PER_MINUTE);

  if (typeof (Intl as { DurationFormat?: unknown }).DurationFormat === 'function') {
    const fmt = durationFormatterFor(locale);
    const value: Record<string, number> = {};
    if (days > 0) {
      value.days = days;
    }
    if (hours > 0) {
      value.hours = hours;
    }
    if (minutes > 0) {
      value.minutes = minutes;
    }
    return fmt.format(value);
  }

  const plural = (n: number, unit: string): string => `${n} ${unit}${n !== 1 ? 's' : ''}`;
  const parts: string[] = [];
  if (days > 0) {
    parts.push(plural(days, 'day'));
  }
  if (hours > 0) {
    parts.push(plural(hours, 'hour'));
  }
  if (minutes > 0) {
    parts.push(plural(minutes, 'minute'));
  }
  return parts.join(', ');
}

/** Builds the formatted announcement string for the live region. */
export function buildAnnouncement(value: DateTimePickerValue, locale: string | undefined, use24HourTime: boolean, allowSeconds: boolean): string {
  if (value == null) {
    return 'Date and time cleared.';
  }
  const dateOptions: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  };
  const timeOptions: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    hour12: !use24HourTime,
    hourCycle: use24HourTime ? 'h23' : 'h12'
  };
  if (allowSeconds) {
    timeOptions.second = '2-digit';
  }
  const dateFmt = new Intl.DateTimeFormat(locale, dateOptions);
  const timeFmt = new Intl.DateTimeFormat(locale, timeOptions);
  const dateTime = (date: Date): string => `${dateFmt.format(date)} at ${timeFmt.format(date)}`;
  if (!isRange(value)) {
    return `Selected ${dateTime(value)}.`;
  }
  if (isSameDate(value.from, value.to)) {
    return `Selected ${dateFmt.format(value.from)} from ${timeFmt.format(value.from)} to ${timeFmt.format(value.to)}.`;
  }
  return `Selected ${dateTime(value.from)} to ${dateTime(value.to)}.`;
}

const pad = (n: number): string => String(n).padStart(2, '0');

/** Formats a `Date` as a local (timezone-free) `datetime-local` string: `YYYY-MM-DDTHH:mm[:ss]`. */
export function toLocalIsoString(date: Date, allowSeconds: boolean): string {
  const base = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  return allowSeconds ? `${base}:${pad(date.getSeconds())}` : base;
}

/** Converts a single internal `Date` into the public shape requested by `valueMode`. */
function dateToPublic(date: Date, valueMode: DateTimePickerValueMode, allowSeconds: boolean): DateTimePickerPublicSingle {
  if (valueMode === 'date') {
    return new Date(date);
  }
  const iso = toLocalIsoString(date, allowSeconds);
  if (valueMode === 'iso') {
    return iso;
  }
  // Falls back to the ISO string until the Temporal polyfill loads.
  const temporal = getTemporal();
  return temporal ? temporal.PlainDateTime.from(allowSeconds ? iso : `${iso}:00`) : iso;
}

/** Formats an internal value for display in a field input (locale-aware date + time / range). Returns `''` for `null`. */
export function formatDisplayValue(value: DateTimePickerValue, locale: string | undefined, use24HourTime: boolean, allowSeconds: boolean): string {
  if (value == null) {
    return '';
  }
  const timeOptions: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    hour12: !use24HourTime,
    hourCycle: use24HourTime ? 'h23' : 'h12'
  };
  if (allowSeconds) {
    timeOptions.second = '2-digit';
  }
  const dateOptions: Intl.DateTimeFormatOptions = { year: 'numeric', month: '2-digit', day: '2-digit' };
  if (isRange(value)) {
    const dateFmt = new Intl.DateTimeFormat(locale, dateOptions);
    const timeFmt = new Intl.DateTimeFormat(locale, timeOptions);
    return `${dateFmt.format(value.from)} ${timeFmt.formatRange(value.from, value.to)}`;
  }
  return new Intl.DateTimeFormat(locale, { ...dateOptions, ...timeOptions }).format(value);
}

/** Converts the internal `Date`/range value into the public shape per `valueMode`. */
export function toPublicValue(value: DateTimePickerValue, valueMode: DateTimePickerValueMode, allowSeconds: boolean): DateTimePickerPublicValue {
  if (value == null) {
    return null;
  }
  if (isRange(value)) {
    return {
      from: dateToPublic(value.from, valueMode, allowSeconds),
      to: dateToPublic(value.to, valueMode, allowSeconds)
    };
  }
  return dateToPublic(value, valueMode, allowSeconds);
}
