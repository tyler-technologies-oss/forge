export type DatetimeConstraintType = 'date' | 'time' | 'datetime';

const MS_PER_SECOND = 1000;
const MS_PER_DAY = 86_400_000;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;
const PLACEHOLDER_YEAR = 2000;

const ISO_PATTERNS: Record<DatetimeConstraintType, RegExp> = {
  date: /^(\d{4})-(\d{2})-(\d{2})$/,
  time: /^(\d{2}):(\d{2})(?::(\d{2}))?$/,
  datetime: /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/
};

/** The length of a single `step` for each type of input: days for dates, seconds for times and date-times. */
export const DATETIME_STEP_UNIT_MS: Record<DatetimeConstraintType, number> = {
  date: MS_PER_DAY,
  time: MS_PER_SECOND,
  datetime: MS_PER_SECOND
};

/**
 * Reads a `min` or `max` as a `Date`. A string must be in the ISO form of the native input of the same type: `yyyy-MM-dd`, `HH:mm[:ss]`, or `yyyy-MM-ddTHH:mm[:ss]`.
 * @returns The date, or `null` when the value is empty or invalid.
 */
export const parseDatetimeConstraint = (value: Date | string | null | undefined, type: DatetimeConstraintType): Date | null => {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const match = typeof value === 'string' ? ISO_PATTERNS[type].exec(value.trim()) : null;
  if (!match) {
    return null;
  }
  const numbers = match.slice(1).map(part => Number(part || 0));
  const [year, month, day, hours, minutes, seconds] =
    type === 'time' ? [PLACEHOLDER_YEAR, 1, 1, ...numbers] : type === 'date' ? [...numbers, 0, 0, 0] : numbers;
  const date = new Date(year, month - 1, day, hours, minutes, seconds);
  const valid =
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day && date.getHours() === hours && date.getMinutes() === minutes;
  return valid ? date : null;
};

/**
 * Converts a date to a number that is comparable with other dates of the same type: the day for a date, the time of day for a time, and the local date and time for a date-time.
 * Wall-clock fields are used, so daylight saving changes do not affect comparisons or steps.
 */
export const toDatetimeConstraintValue = (date: Date, type: DatetimeConstraintType): number => {
  const timeOfDay = (date.getHours() * SECONDS_PER_HOUR + date.getMinutes() * SECONDS_PER_MINUTE + date.getSeconds()) * MS_PER_SECOND;
  if (type === 'time') {
    return timeOfDay;
  }
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return type === 'date' ? day : day + timeOfDay;
};
