import { parseDatetimePattern, type DatetimePatternToken } from '@tylertech/forge-core';
import { MaskedEnum, MaskedRange, type FactoryOpts } from 'imask';

const MONTH_COUNT = 12;
const MAX_DAY = 31;
const MAX_YEAR = 9999;
const TWO_DIGIT_YEAR_LENGTH = 2;
const FOUR_DIGIT_YEAR_LENGTH = 4;
const SHORT_MONTH_NAME_LENGTH = 3;
const LONG_MONTH_NAME_LENGTH = 4;
const PADDED_LENGTH = 2;
export const DATE_INPUT_PLACEHOLDER_CHAR = '_';
const MASK_SPECIAL_CHARACTERS = /[\\0a*[\]{}`]/g;

const MONTH_LETTERS = new Set(['M', 'L']);
const YEAR_LETTERS = new Set(['y', 'Y', 'u']);

type DateMaskBlock = Record<string, unknown>;

const getMonthNames = (style: 'short' | 'long', locale?: string): string[] => {
  const formatter = new Intl.DateTimeFormat(locale, { month: style, numberingSystem: 'latn' });
  return Array.from({ length: MONTH_COUNT }, (_, month) => formatter.format(new Date(2000, month, 15)));
};

const createRangeBlock = (from: number, to: number, count: number): DateMaskBlock => ({
  mask: MaskedRange,
  from,
  to,
  maxLength: PADDED_LENGTH,
  autofix: count >= PADDED_LENGTH ? 'pad' : false
});

const createMonthNameBlock = (names: string[]): DateMaskBlock => ({
  mask: MaskedEnum,
  enum: names,
  matchValue: (enumStr: string, inputStr: string, matchFrom: number) => MaskedEnum.DEFAULTS.matchValue(enumStr.toLowerCase(), inputStr.toLowerCase(), matchFrom)
});

const createYearBlock = (count: number): DateMaskBlock => {
  if (count === TWO_DIGIT_YEAR_LENGTH) {
    return { mask: '00' };
  }
  if (count === 1) {
    return { mask: MaskedRange, from: 0, to: MAX_YEAR, maxLength: FOUR_DIGIT_YEAR_LENGTH, autofix: false };
  }
  return { mask: '0000' };
};

const createBlock = ({ letter, count }: DatetimePatternToken, locale?: string): DateMaskBlock | null => {
  if (!letter) {
    return null;
  }
  if (MONTH_LETTERS.has(letter)) {
    if (count === SHORT_MONTH_NAME_LENGTH) {
      return createMonthNameBlock(getMonthNames('short', locale));
    }
    if (count === LONG_MONTH_NAME_LENGTH) {
      return createMonthNameBlock(getMonthNames('long', locale));
    }
    return count <= PADDED_LENGTH ? createRangeBlock(1, MONTH_COUNT, count) : null;
  }
  if (letter === 'd') {
    return count <= PADDED_LENGTH ? createRangeBlock(1, MAX_DAY, count) : null;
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
export const createDateInputMaskOptions = (format: string, locale?: string): FactoryOpts | null => {
  const blocks: Record<string, DateMaskBlock> = {};
  let pattern = '';

  for (const token of parseDatetimePattern(format)) {
    if (token.literal) {
      pattern += (token.value ?? '').replace(MASK_SPECIAL_CHARACTERS, '\\$&');
      continue;
    }
    const block = createBlock(token, locale);
    if (!block) {
      return null;
    }
    const name = `@${Object.keys(blocks).length}`;
    blocks[name] = block;
    pattern += name;
  }

  if (!Object.keys(blocks).length) {
    return null;
  }

  return { mask: pattern, blocks, lazy: true, eager: true, overwrite: true, placeholderChar: DATE_INPUT_PLACEHOLDER_CHAR } as FactoryOpts;
};
