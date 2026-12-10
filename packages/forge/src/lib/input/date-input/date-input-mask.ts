import type { DatetimePatternToken } from '@tylertech/forge-core';
import { MaskedRange, type FactoryOpts } from 'imask';
import {
  createDatetimeEnumBlock,
  createDatetimeMaskOptions,
  createDatetimeRangeBlock,
  DATETIME_MASK_PADDED_LENGTH,
  type DatetimeMaskBlock
} from '../base/datetime-mask.js';

const MONTH_COUNT = 12;
const MAX_DAY = 31;
const MAX_YEAR = 9999;
const TWO_DIGIT_YEAR_LENGTH = 2;
const FOUR_DIGIT_YEAR_LENGTH = 4;
const SHORT_MONTH_NAME_LENGTH = 3;
const LONG_MONTH_NAME_LENGTH = 4;

const MONTH_LETTERS = new Set(['M', 'L']);
const YEAR_LETTERS = new Set(['y', 'Y', 'u']);

const getMonthNames = (style: 'short' | 'long', locale?: string): string[] => {
  const formatter = new Intl.DateTimeFormat(locale, { month: style, numberingSystem: 'latn' });
  return Array.from({ length: MONTH_COUNT }, (_, month) => formatter.format(new Date(2000, month, 15)));
};

const createYearBlock = (count: number): DatetimeMaskBlock => {
  if (count === TWO_DIGIT_YEAR_LENGTH) {
    return { mask: '00' };
  }
  if (count === 1) {
    return { mask: MaskedRange, from: 0, to: MAX_YEAR, maxLength: FOUR_DIGIT_YEAR_LENGTH, autofix: false };
  }
  return { mask: '0000' };
};

/** Creates the mask block for a date pattern field, or `null` when the field is not a day, month, or year that can be masked. */
export const createDateMaskBlock = ({ letter, count }: DatetimePatternToken, locale?: string): DatetimeMaskBlock | null => {
  if (!letter) {
    return null;
  }
  if (MONTH_LETTERS.has(letter)) {
    if (count === SHORT_MONTH_NAME_LENGTH) {
      return createDatetimeEnumBlock(getMonthNames('short', locale));
    }
    if (count === LONG_MONTH_NAME_LENGTH) {
      return createDatetimeEnumBlock(getMonthNames('long', locale));
    }
    return count <= DATETIME_MASK_PADDED_LENGTH ? createDatetimeRangeBlock(1, MONTH_COUNT, count) : null;
  }
  if (letter === 'd') {
    return count <= DATETIME_MASK_PADDED_LENGTH ? createDatetimeRangeBlock(1, MAX_DAY, count) : null;
  }
  if (YEAR_LETTERS.has(letter)) {
    return createYearBlock(count);
  }
  return null;
};

/**
 * Builds the IMask options that limit and format typed text to a CLDR date pattern.
 * Returns `null` when the pattern has no date fields or uses fields that cannot be masked, so the input stays free text.
 * @param format A valid CLDR date pattern, such as `MM/dd/yyyy`.
 * @param locale The locale used for month names.
 */
export const createDateInputMaskOptions = (format: string, locale?: string): FactoryOpts | null =>
  createDatetimeMaskOptions(format, token => createDateMaskBlock(token, locale));
