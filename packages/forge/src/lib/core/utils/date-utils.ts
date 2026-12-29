import { isValidDate, parseDatetimePattern } from '@tylertech/forge-core';
import { MaskedEnum, MaskedRange, type FactoryOpts } from 'imask';

export type SupportedDateFormats =
  | 'MM/DD/YYYY'
  | 'MM/DD/YY'
  | 'DD/MMM/YYYY'
  | 'MM-DD-YYYY'
  | 'MM-DD-YY'
  | 'DD-MMM-YYYY'
  | 'YYYY-MM-DD'
  | 'YYYY-MMM-DD'
  | 'DD.MM.YYYY'
  | 'DD.MM.YY';
export const ISO_8601_REGEX =
  /^([+-]?\d{4}(?!\d{2}\b))((-?)((0[1-9]|1[0-2])(\3([12]\d|0[1-9]|3[01]))?|W([0-4]\d|5[0-2])(-?[1-7])?|(00[1-9]|0[1-9]\d|[12]\d{2}|3([0-5]\d|6[1-6])))([T\s]((([01]\d|2[0-3])((:?)[0-5]\d)?|24:?00)([.,]\d+(?!:))?)?(\17[0-5]\d([.,]\d+)?)?([zZ]|([+-])([01]\d|2[0-3]):?([0-5]\d)?)?)?)?$/;
export const ISO_TIMEZONE_REGEX = /a-z/i;
const FUTURE_YEAR_COERCION = 10; // The number of years in the future to coerce two-digit years into current century

const MONTH_ABBREVIATIONS = {
  JAN: 1,
  FEB: 2,
  MAR: 3,
  APR: 4,
  MAY: 5,
  JUN: 6,
  JUL: 7,
  AUG: 8,
  SEP: 9,
  OCT: 10,
  NOV: 11,
  DEC: 12
} as const;

const MONTH_NAMES = {
  1: 'JAN',
  2: 'FEB',
  3: 'MAR',
  4: 'APR',
  5: 'MAY',
  6: 'JUN',
  7: 'JUL',
  8: 'AUG',
  9: 'SEP',
  10: 'OCT',
  11: 'NOV',
  12: 'DEC'
} as const;

// Date format patterns and their parsers
interface DatePattern {
  regex: RegExp;
  parser: (parts: string[]) => Date | null;
}

const DATE_PATTERNS: DatePattern[] = [
  // YYYY-MM-DD (ISO-like numeric)
  {
    regex: /^(\d{4})-(\d{1,2})-(\d{1,2})$/,
    parser: ([year, month, day]) => parseNumericDate(year, month, day, 'YMD')
  },
  // YYYY-MMM-DD
  {
    regex: /^(\d{4})-([A-Za-z]{3})-(\d{1,2})$/,
    parser: ([year, monthAbbr, day]) => parseWithMonthAbbr(year, monthAbbr, day, 'YMD')
  },
  // MM/DD/YYYY or MM/DD/YY
  {
    regex: /^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/,
    parser: ([month, day, year]) => parseNumericDate(month, day, year, 'MDY')
  },
  // MM-DD-YYYY or MM-DD-YY
  {
    regex: /^(\d{1,2})-(\d{1,2})-(\d{2,4})$/,
    parser: ([month, day, year]) => parseNumericDate(month, day, year, 'MDY')
  },
  // DD/MMM/YYYY
  {
    regex: /^(\d{1,2})\/([A-Za-z]{3})\/(\d{2,4})$/,
    parser: ([day, monthAbbr, year]) => parseWithMonthAbbr(day, monthAbbr, year, 'DMY')
  },
  // DD-MMM-YYYY
  {
    regex: /^(\d{1,2})-([A-Za-z]{3})-(\d{2,4})$/,
    parser: ([day, monthAbbr, year]) => parseWithMonthAbbr(day, monthAbbr, year, 'DMY')
  },
  // Numeric without separators (MMDDYYYY or MMDDYY)
  {
    regex: /^(\d{2})(\d{2})(\d{2,4})$/,
    parser: ([month, day, year]) => parseNumericDate(month, day, year, 'MDY')
  },
  // DD.MM.YYYY or DD.MM.YY
  {
    regex: /^(\d{1,2})\.(\d{1,2})\.(\d{2,4})$/,
    parser: ([day, month, year]) => parseNumericDate(day, month, year, 'DMY')
  }
];

// Format configurations
interface FormatConfig {
  pattern: string;
  formatter: (date: Date) => string;
}

const FORMAT_CONFIGS: Record<SupportedDateFormats, FormatConfig> = {
  'MM/DD/YYYY': {
    pattern: 'MM/DD/YYYY',
    formatter: date => `${pad(date.getMonth() + 1)}/${pad(date.getDate())}/${date.getFullYear()}`
  },
  'MM/DD/YY': {
    pattern: 'MM/DD/YY',
    formatter: date => `${pad(date.getMonth() + 1)}/${pad(date.getDate())}/${String(date.getFullYear()).slice(-2)}`
  },
  'DD/MMM/YYYY': {
    pattern: 'DD/MMM/YYYY',
    formatter: date => `${pad(date.getDate())}/${MONTH_NAMES[(date.getMonth() + 1) as keyof typeof MONTH_NAMES]}/${date.getFullYear()}`
  },
  'MM-DD-YYYY': {
    pattern: 'MM-DD-YYYY',
    formatter: date => `${pad(date.getMonth() + 1)}-${pad(date.getDate())}-${date.getFullYear()}`
  },
  'MM-DD-YY': {
    pattern: 'MM-DD-YY',
    formatter: date => `${pad(date.getMonth() + 1)}-${pad(date.getDate())}-${String(date.getFullYear()).slice(-2)}`
  },
  'DD-MMM-YYYY': {
    pattern: 'DD-MMM-YYYY',
    formatter: date => `${pad(date.getDate())}-${MONTH_NAMES[(date.getMonth() + 1) as keyof typeof MONTH_NAMES]}-${date.getFullYear()}`
  },
  'YYYY-MM-DD': {
    pattern: 'YYYY-MM-DD',
    formatter: date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  },
  'YYYY-MMM-DD': {
    pattern: 'YYYY-MMM-DD',
    formatter: date => `${date.getFullYear()}-${MONTH_NAMES[(date.getMonth() + 1) as keyof typeof MONTH_NAMES]}-${pad(date.getDate())}`
  },
  'DD.MM.YYYY': {
    pattern: 'DD.MM.YYYY',
    formatter: date => `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`
  },
  'DD.MM.YY': {
    pattern: 'DD.MM.YY',
    formatter: date => `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${String(date.getFullYear()).slice(-2)}`
  }
};

function pad(num: number): string {
  return String(num).padStart(2, '0');
}

function normalizeYear(year: string): number {
  if (year.length === 3) {
    year = year.padStart(4, '0');
  }

  if (year.length === 2) {
    const currentYear = new Date().getFullYear();
    const minYear = currentYear - (100 - FUTURE_YEAR_COERCION);
    const maxYear = currentYear + FUTURE_YEAR_COERCION;
    const minCentury = String(minYear).slice(0, 2);
    const maxCentury = String(maxYear).slice(0, 2);
    const maxYearLastTwo = +String(maxYear).slice(2);

    return +year <= maxYearLastTwo ? +`${maxCentury}${year}` : +`${minCentury}${year}`;
  }

  return +year;
}

function validateAndClampDate(month: number, day: number, year: number): { month: number; day: number; year: number } {
  const clampedMonth = Math.min(Math.max(month, 1), 12);
  const maxDaysInMonth = new Date(year, clampedMonth, 0).getDate();
  const clampedDay = Math.min(Math.max(day, 1), maxDaysInMonth);

  return { month: clampedMonth, day: clampedDay, year };
}

function parseMonthAbbreviation(abbr: string): number | null {
  const upperAbbr = abbr.toUpperCase() as keyof typeof MONTH_ABBREVIATIONS;
  return MONTH_ABBREVIATIONS[upperAbbr] || null;
}

function parseNumericDate(part1: string, part2: string, part3: string, order: 'MDY' | 'YMD' | 'DMY'): Date | null {
  let monthStr: string;
  let dayStr: string;
  let yearStr: string;

  if (order === 'MDY') {
    [monthStr, dayStr, yearStr] = [part1, part2, part3];
  } else if (order === 'YMD') {
    [yearStr, monthStr, dayStr] = [part1, part2, part3];
  } else {
    // DMY
    [dayStr, monthStr, yearStr] = [part1, part2, part3];
  }

  // Handle edge cases for incomplete input
  if (monthStr === '0') {
    monthStr = '1';
  }
  if (dayStr === '0') {
    dayStr = '1';
  }

  const year = normalizeYear(yearStr);
  const month = +monthStr;
  const day = +dayStr;

  const { month: validMonth, day: validDay, year: validYear } = validateAndClampDate(month, day, year);

  const date = new Date(validYear, validMonth - 1, validDay, 0, 0, 0, 0);
  return isValidDate(date) ? date : null;
}

function parseWithMonthAbbr(part1: string, monthAbbr: string, part3: string, order: 'DMY' | 'YMD'): Date | null {
  const monthNum = parseMonthAbbreviation(monthAbbr);
  if (!monthNum) {
    return null;
  }

  let dayStr: string;
  let yearStr: string;

  if (order === 'DMY') {
    [dayStr, yearStr] = [part1, part3];
  } else {
    [yearStr, dayStr] = [part1, part3];
  }

  const year = normalizeYear(yearStr);
  const day = +dayStr;

  const { day: validDay, year: validYear } = validateAndClampDate(monthNum, day, year);

  const date = new Date(validYear, monthNum - 1, validDay, 0, 0, 0, 0);
  return isValidDate(date) ? date : null;
}

function parseISO8601(value: string): Date | null {
  if (!ISO_8601_REGEX.test(value)) {
    return null;
  }

  const date = new Date(value);

  // Handle timezone offset for ISO strings without explicit timezone
  if (!ISO_TIMEZONE_REGEX.test(value)) {
    date.setMinutes(date.getMinutes() + date.getTimezoneOffset());
  }

  return isValidDate(date) ? date : null;
}

/**
 * Parses a date string value to a `Date` object in local time.
 * Supports multiple formats as defined in SupportedDateFormats.
 *
 * @param value The date string value to parse
 * @param format Optional format hint for better parsing accuracy
 * @returns Parsed Date object or null if parsing fails
 */
export function parseDateString(value: string, format?: SupportedDateFormats): Date | null {
  const cleanValue = value.replace(/[_\s]/g, '');

  // Try ISO 8601 first
  const isoDate = parseISO8601(cleanValue);
  if (isoDate) {
    return isoDate;
  }

  // Try each pattern until one matches
  for (const pattern of DATE_PATTERNS) {
    const match = cleanValue.match(pattern.regex);
    if (match) {
      const result = pattern.parser(match.slice(1));
      if (result) {
        return result;
      }
    }
  }

  return null;
}

/**
 * Formats a Date object to a specified string format.
 *
 * @param date The Date object to format
 * @param format The desired output format (defaults to 'MM/DD/YYYY')
 * @returns Formatted date string
 * @throws Error if date is invalid or format is unsupported
 */
export function formatDate(date: Date, format: SupportedDateFormats = 'MM/DD/YYYY'): string {
  if (!isValidDate(date)) {
    throw new Error('Invalid date provided');
  }

  const config = FORMAT_CONFIGS[format];
  if (!config) {
    throw new Error(`Unsupported format: ${format}`);
  }

  return config.formatter(date);
}

type MaskPart = string | string[] | FactoryOpts;

const MASK_SPECIAL_CHARACTERS = /[\\0a*[\]{}`]/g;
const MASK_YEAR_LETTERS = new Set(['y', 'Y', 'u']);
const MASK_NUMERIC_RANGES: Record<string, readonly [from: number, to: number]> = {
  M: [1, 12],
  L: [1, 12],
  d: [1, 31],
  h: [1, 12],
  H: [0, 23],
  K: [0, 11],
  k: [1, 24],
  m: [0, 59],
  s: [0, 59]
};
const MASK_WEEKDAY_LETTERS = new Set(['E', 'e', 'c']);
const MASK_OFFSET_SIGNS = ['+', '-'];
const MASK_TWO_DIGIT_LENGTH = 2;
const MASK_FOUR_DIGIT_LENGTH = 4;
const MASK_MAX_YEAR = 9999;
const MASK_DAY_OF_YEAR_LENGTH = 3;
const MASK_MAX_DAY_PERIOD_LETTER_COUNT = 3;
const MASK_MONTH_COUNT = 12;
const MASK_WEEKDAY_COUNT = 7;
const MASK_SUNDAY_DAY_OF_MONTH = 2;
const MASK_NAME_ABBREVIATED_LENGTH = 3;
const MASK_NAME_FULL_LENGTH = 4;
const MASK_ZONE_ID_LENGTH = 2;
const MASK_MORNING_HOUR = 9;
const MASK_AFTERNOON_HOUR = 15;
const MASK_UTC_OFFSET_HOURS = '00';
const MASK_UTC_OFFSET_HOURS_MINUTES = '0000';
const MASK_UTC_OFFSET_HOURS_COLON_MINUTES = '00:00';

export interface CldrImaskMask {
  mask: string;
  blocks: Record<string, FactoryOpts>;
}

function getDayPeriodNames(locale?: string): string[] {
  const formatter = new Intl.DateTimeFormat(locale, { hour: 'numeric', hour12: true, numberingSystem: 'latn' });
  return [MASK_MORNING_HOUR, MASK_AFTERNOON_HOUR].map(
    hour => formatter.formatToParts(new Date(2000, 0, 1, hour)).find(part => part.type === 'dayPeriod')?.value ?? ''
  );
}

function getMonthNames(style: 'short' | 'long', locale?: string): string[] {
  const formatter = new Intl.DateTimeFormat(locale, { month: style, numberingSystem: 'latn' });
  return Array.from({ length: MASK_MONTH_COUNT }, (_, month) => formatter.format(new Date(2000, month, 15)));
}

function getWeekdayNames(style: 'short' | 'long', locale?: string): string[] {
  const formatter = new Intl.DateTimeFormat(locale, { weekday: style });
  return Array.from({ length: MASK_WEEKDAY_COUNT }, (_, day) => formatter.format(new Date(2000, 0, MASK_SUNDAY_DAY_OF_MONTH + day)));
}

function getNameStyle(count: number, minAbbreviatedCount = MASK_NAME_ABBREVIATED_LENGTH): 'short' | 'long' | null {
  if (count === MASK_NAME_FULL_LENGTH) {
    return 'long';
  }
  return count >= minAbbreviatedCount && count <= MASK_NAME_ABBREVIATED_LENGTH ? 'short' : null;
}

function getOffsetParts(letter: string, count: number): MaskPart[] | null {
  if (letter === 'O') {
    return count === MASK_NAME_FULL_LENGTH ? ['GMT', MASK_OFFSET_SIGNS, MASK_UTC_OFFSET_HOURS_COLON_MINUTES] : null;
  }
  if (letter === 'Z') {
    if (count === MASK_NAME_FULL_LENGTH) {
      return ['GMT', MASK_OFFSET_SIGNS, MASK_UTC_OFFSET_HOURS_COLON_MINUTES];
    }
    return [MASK_OFFSET_SIGNS, count <= MASK_NAME_ABBREVIATED_LENGTH ? MASK_UTC_OFFSET_HOURS_MINUTES : MASK_UTC_OFFSET_HOURS_COLON_MINUTES];
  }
  const offsets = [MASK_UTC_OFFSET_HOURS, MASK_UTC_OFFSET_HOURS_MINUTES, MASK_UTC_OFFSET_HOURS_COLON_MINUTES];
  return count <= offsets.length ? [MASK_OFFSET_SIGNS, offsets[count - 1]] : null;
}

function createRangeBlock(from: number, to: number, maxLength: number, autofix: 'pad' | false): FactoryOpts {
  return { mask: MaskedRange, from, to, maxLength, autofix } as FactoryOpts;
}

function getMaskParts(letter: string, count: number, locale?: string): MaskPart[] | null {
  if (MASK_YEAR_LETTERS.has(letter)) {
    if (count === 1) {
      return [createRangeBlock(0, MASK_MAX_YEAR, MASK_FOUR_DIGIT_LENGTH, false)];
    }
    return ['0'.repeat(count === MASK_TWO_DIGIT_LENGTH ? MASK_TWO_DIGIT_LENGTH : MASK_FOUR_DIGIT_LENGTH)];
  }
  if (letter === 'M' || letter === 'L') {
    const style = getNameStyle(count);
    if (style) {
      return [getMonthNames(style, locale)];
    }
  }
  const range = MASK_NUMERIC_RANGES[letter];
  if (range && count <= MASK_TWO_DIGIT_LENGTH) {
    return [createRangeBlock(range[0], range[1], MASK_TWO_DIGIT_LENGTH, count === MASK_TWO_DIGIT_LENGTH ? 'pad' : false)];
  }
  if (MASK_WEEKDAY_LETTERS.has(letter)) {
    const style = getNameStyle(count, letter === 'E' ? 1 : MASK_NAME_ABBREVIATED_LENGTH);
    return style ? [getWeekdayNames(style, locale)] : null;
  }
  if (letter === 'D' && count <= MASK_DAY_OF_YEAR_LENGTH) {
    return ['0'.repeat(MASK_DAY_OF_YEAR_LENGTH)];
  }
  if (letter === 'S') {
    return ['0'.repeat(count)];
  }
  if (letter === 'a' && count <= MASK_MAX_DAY_PERIOD_LETTER_COUNT) {
    const names = getDayPeriodNames(locale);
    return names.every(Boolean) ? [names] : null;
  }
  if (letter === 'V' && count === MASK_ZONE_ID_LENGTH) {
    return [Intl.supportedValuesOf('timeZone')];
  }
  if (letter === 'O' || letter === 'Z' || letter === 'x' || letter === 'X') {
    return getOffsetParts(letter, count);
  }
  return null;
}

function createEnumBlock(names: string[]): FactoryOpts {
  return {
    mask: MaskedEnum,
    enum: names,
    matchValue: (enumStr: string, inputStr: string, matchFrom: number) =>
      MaskedEnum.DEFAULTS.matchValue(enumStr.toLowerCase(), inputStr.toLowerCase(), matchFrom)
  } as FactoryOpts;
}

/**
 * Converts a CLDR date/time pattern to IMask options.
 *
 * Literals are escaped. Years, fractional seconds, and day of year become digit slots. Months, days, hours, minutes, and seconds become `MaskedRange`
 * blocks limited to their valid range, with a single digit padded to two digits when the field is two letters (`MM`). Fields with a fixed set of values
 * (AM/PM, month names, weekday names, UTC offset signs, and IANA time zone IDs) become `MaskedEnum` blocks that are matched without regard to case.
 *
 * Supported fields:
 * - Year (`y`, `Y`, `u`), month (`M`, `L`), day (`d`, `D`), hour (`h`, `H`, `K`, `k`), minute (`m`), second (`s`), and fractional second (`S`).
 * - Month names (`MMM`, `MMMM`), weekday names (`E`–`EEE`, `EEEE`, `eee`, `eeee`, `ccc`, `cccc`), and AM/PM (`a`–`aaa`).
 * - UTC offsets (`x`–`xxx`, `X`–`XXX`, `Z`–`ZZZZZ`, `OOOO`), such as `-08:00` or `GMT-08:00`. The literal `Z` that `X` allows for UTC is not accepted.
 * - IANA time zone IDs (`VV`), such as `America/Chicago`.
 *
 * Other fields, such as time zone names (`z`, `v`) which vary by date and locale, cannot be masked.
 *
 * @param format A valid CLDR pattern, such as `MM/dd/yyyy`, `EEE, MMM d, yyyy`, or `hh:mm a xxx`.
 * @param locale The locale used for the names.
 * @returns The IMask `mask` and `blocks`, or `null` when the pattern has no fields or has a field that cannot be masked.
 */
export function cldrToImaskMask(format: string, locale?: string): CldrImaskMask | null {
  const blocks: Record<string, FactoryOpts> = {};
  let mask = '';
  let hasField = false;

  for (const { letter, count, literal, value } of parseDatetimePattern(format)) {
    if (literal) {
      mask += (value ?? '').replace(MASK_SPECIAL_CHARACTERS, '\\$&');
      continue;
    }

    const parts = letter ? getMaskParts(letter, count, locale) : null;
    if (!parts) {
      return null;
    }

    for (const part of parts) {
      if (typeof part === 'string') {
        mask += part;
        continue;
      }
      const name = `@${Object.keys(blocks).length}`;
      blocks[name] = Array.isArray(part) ? createEnumBlock(part) : part;
      mask += name;
    }
    hasField = true;
  }

  return hasField ? { mask, blocks } : null;
}

/**
 * Determines if two date objects are equal.
 *
 * Note: Time values are ignored.
 * @param first The date to compare.
 * @param second The date to compare the first date to.
 * @returns A boolean whether the two dates are equivalent.
 */
export function isSameDate(first?: Date | null, second?: Date | null): boolean {
  if (!first && !second) {
    return true;
  } else if (!first || !second) {
    return false;
  } else if (!isValidDate(first) || !isValidDate(second)) {
    return false;
  }
  return new Date(first).setHours(0, 0, 0, 0) === new Date(second).setHours(0, 0, 0, 0);
}

/**
 * Returns the last date on a month.
 *
 * @param month The month.
 * @param year The year of the month, needed for February otherwise optional.
 * @returns The last date of the given month.
 */
export function getLastDateOfMonth(month: number, year?: number): Date {
  return new Date(year ?? 1970, month + 1, 0);
}

/**
 * Returns the number of days in a month.
 *
 * @param month The month to find the length of.
 * @param year The year to check within, needed for February otherwise optional.
 * @returns The number of days in the month.
 */
export function getMonthLength(month: number, year?: number): number {
  return getLastDateOfMonth(month, year).getDate();
}
