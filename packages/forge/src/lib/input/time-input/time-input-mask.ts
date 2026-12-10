import type { DatetimePatternToken } from '@tylertech/forge-core';
import type { FactoryOpts } from 'imask';
import {
  createDatetimeEnumBlock,
  createDatetimeMaskOptions,
  createDatetimeRangeBlock,
  DATETIME_MASK_PADDED_LENGTH,
  type DatetimeMaskBlock
} from '../base/datetime-mask.js';

const MAX_HOUR_12 = 12;
const MAX_HOUR_24 = 23;
const MAX_MINUTE_OR_SECOND = 59;
const MAX_DAY_PERIOD_LETTER_COUNT = 3;
const MORNING_HOUR = 9;
const AFTERNOON_HOUR = 15;

const getDayPeriodNames = (locale?: string): string[] => {
  const formatter = new Intl.DateTimeFormat(locale, { hour: 'numeric', hour12: true, numberingSystem: 'latn' });
  return [MORNING_HOUR, AFTERNOON_HOUR].map(hour => formatter.formatToParts(new Date(2000, 0, 1, hour)).find(part => part.type === 'dayPeriod')?.value ?? '');
};

const createRangeBlock = (from: number, to: number, count: number): DatetimeMaskBlock | null =>
  count <= DATETIME_MASK_PADDED_LENGTH ? createDatetimeRangeBlock(from, to, count) : null;

const createDayPeriodBlock = (count: number, locale?: string): DatetimeMaskBlock | null => {
  const names = getDayPeriodNames(locale);
  return count > MAX_DAY_PERIOD_LETTER_COUNT || names.some(name => !name) ? null : createDatetimeEnumBlock(names);
};

/** Creates the mask block for a time pattern field, or `null` when the field is not an hour, minute, second, or AM/PM marker that can be masked. */
export const createTimeMaskBlock = ({ letter, count }: DatetimePatternToken, locale?: string): DatetimeMaskBlock | null => {
  switch (letter) {
    case 'h':
      return createRangeBlock(1, MAX_HOUR_12, count);
    case 'H':
      return createRangeBlock(0, MAX_HOUR_24, count);
    case 'm':
    case 's':
      return createRangeBlock(0, MAX_MINUTE_OR_SECOND, count);
    case 'a':
      return createDayPeriodBlock(count, locale);
    default:
      return null;
  }
};

/**
 * Builds the IMask options that limit and format typed text to a CLDR time pattern.
 * Returns `null` when the pattern has no time fields or uses fields that cannot be masked, so the input stays free text.
 * @param format A valid CLDR pattern, such as `hh:mm a` or `HH:mm`.
 * @param locale The locale used for the AM/PM names.
 */
export const createTimeInputMaskOptions = (format: string, locale?: string): FactoryOpts | null =>
  createDatetimeMaskOptions(format, token => createTimeMaskBlock(token, locale));
