import { defineParameterExpression } from '@amiceli/vitest-cucumber/browser';
import { vi } from 'vitest';
import { userEvent } from 'vitest/browser';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const NOON = 12;
const HOURS_PER_MERIDIEM = 12;
// imask moves the caret on a 10ms timer, so keys are typed slower than that, like a person
const KEY_DELAY = 25;

export interface IClockTime {
  hours: number;
  minutes: number;
}

/** `{calendarDate}` matches "November 10, 2026" and yields a local `Date` at midnight. */
defineParameterExpression({
  name: 'calendarDate',
  regexp: new RegExp(`(?:${MONTHS.join('|')}) \\d{1,2}, \\d{4}`),
  transformer: (value: string): Date => {
    const [, month, day, year] = /^(\w+) (\d{1,2}), (\d{4})$/.exec(value)!;
    return new Date(+year, MONTHS.indexOf(month), +day);
  }
});

/** `{clockTime}` matches "2:00 PM" and yields 24 hour clock time. */
defineParameterExpression({
  name: 'clockTime',
  regexp: /\d{1,2}:\d{2} [AP]M/,
  transformer: (value: string): IClockTime => {
    const [, hours, minutes, meridiem] = /^(\d{1,2}):(\d{2}) ([AP])M$/.exec(value)!;
    const hours12 = +hours % HOURS_PER_MERIDIEM;
    return { hours: meridiem === 'P' ? hours12 + HOURS_PER_MERIDIEM : hours12, minutes: +minutes };
  }
});

export const at = (date: Date, { hours, minutes }: IClockTime): Date => new Date(date.getFullYear(), date.getMonth(), date.getDate(), hours, minutes);

/** How the calendar names a day for assistive tech, e.g. "November 10, 2026". */
export const calendarDayName = (date: Date): string => date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

/** Typing form of a 12 hour time for Forge's time mask, e.g. "0200p". */
export const timeKeys = ({ hours, minutes }: IClockTime): string => {
  const hours12 = hours % HOURS_PER_MERIDIEM || HOURS_PER_MERIDIEM;
  return `${String(hours12).padStart(2, '0')}${String(minutes).padStart(2, '0')}${hours < NOON ? 'a' : 'p'}`;
};

/** Fakes only `Date`, starting "today" at noon and letting it advance so timers and polling keep working. */
export const setToday = (date: Date): void => {
  vi.useFakeTimers({ toFake: ['Date'], shouldAdvanceTime: true });
  vi.setSystemTime(at(date, { hours: NOON, minutes: 0 }));
};

export const restoreToday = (): void => {
  vi.useRealTimers();
};

export async function typeSlowly(keys: string): Promise<void> {
  for (const key of keys) {
    await userEvent.keyboard(key);
    await new Promise(resolve => setTimeout(resolve, KEY_DELAY));
  }
}
