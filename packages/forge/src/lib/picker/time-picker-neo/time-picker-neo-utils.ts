import { formatDate, isValidDatetimePattern } from '@tylertech/forge-core';
import {
  SECONDS_PER_DAY,
  SECONDS_PER_HOUR,
  SECONDS_PER_MINUTE,
  TIME_PICKER_NEO_DEFAULT_FORMAT,
  TIME_PICKER_NEO_DEFAULT_STEP,
  TIME_PICKER_NEO_MAX_OPTIONS,
  TimePickerNeoTime
} from './time-picker-neo-constants.js';

const TIME_REGEX = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/;
const MAX_HOUR = 23;
const MAX_MINUTE_OR_SECOND = 59;
const PADDED_LENGTH = 2;

/**
 * Converts a time into the number of seconds since midnight.
 * @param time A `HH:mm` or `HH:mm:ss` string, or a `Date` (only its time of day is used).
 * @returns The seconds since midnight, or `null` if the time is not valid.
 */
export const parseTime = (time: TimePickerNeoTime | null | undefined): number | null => {
  if (time instanceof Date) {
    return Number.isNaN(time.getTime()) ? null : time.getHours() * SECONDS_PER_HOUR + time.getMinutes() * SECONDS_PER_MINUTE + time.getSeconds();
  }
  if (typeof time !== 'string') {
    return null;
  }
  const match = TIME_REGEX.exec(time.trim());
  if (!match) {
    return null;
  }
  const [hours, minutes, seconds] = [Number(match[1]), Number(match[2]), Number(match[3] ?? 0)];
  if (hours > MAX_HOUR || minutes > MAX_MINUTE_OR_SECOND || seconds > MAX_MINUTE_OR_SECOND) {
    return null;
  }
  return hours * SECONDS_PER_HOUR + minutes * SECONDS_PER_MINUTE + seconds;
};

/**
 * Converts seconds since midnight to a 24-hour `HH:mm` string, or `HH:mm:ss` when the time has seconds.
 */
export const serializeTime = (totalSeconds: number): string => {
  const pad = (value: number): string => String(value).padStart(PADDED_LENGTH, '0');
  const hours = Math.floor(totalSeconds / SECONDS_PER_HOUR);
  const minutes = Math.floor((totalSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  const seconds = totalSeconds % SECONDS_PER_MINUTE;
  return seconds ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}` : `${pad(hours)}:${pad(minutes)}`;
};

/**
 * Returns the step in whole seconds, falling back to the default when it is not a number of at least one.
 */
export const sanitizeStep = (step: number): number => (step >= 1 ? Math.floor(step) : TIME_PICKER_NEO_DEFAULT_STEP);

/**
 * Generates the times (as seconds since midnight) from `min` to `max` (inclusive), `step` seconds apart. A `max` that is earlier
 * than `min` describes a range that crosses midnight.
 */
export const generateTimes = (min: number, max: number, step: number): number[] => {
  const increment = sanitizeStep(step);
  const end = max < min ? max + SECONDS_PER_DAY : max;
  const times: number[] = [];
  for (let time = min; time <= end && times.length < TIME_PICKER_NEO_MAX_OPTIONS; time += increment) {
    times.push(time % SECONDS_PER_DAY);
  }
  return times;
};

/**
 * Formats a time of day with a CLDR pattern, falling back to the default pattern if it is not valid.
 */
export const formatTime = (totalSeconds: number, pattern: string): string => {
  const date = new Date(2000, 0, 1, 0, 0, totalSeconds);
  const format = pattern?.trim() && isValidDatetimePattern(pattern) ? pattern : TIME_PICKER_NEO_DEFAULT_FORMAT;
  return formatDate(date, format);
};

/**
 * Creates a `Date` on the given day (today by default) at a time of day, in seconds since midnight.
 */
export const timeToDate = (totalSeconds: number, day = new Date()): Date => {
  const hours = Math.floor(totalSeconds / SECONDS_PER_HOUR);
  const minutes = Math.floor((totalSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes, totalSeconds % SECONDS_PER_MINUTE);
};
