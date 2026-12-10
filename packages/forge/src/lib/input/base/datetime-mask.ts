import { parseDatetimePattern, type DatetimePatternToken } from '@tylertech/forge-core';
import { MaskedEnum, MaskedRange, type FactoryOpts } from 'imask';

export const DATETIME_MASK_PLACEHOLDER_CHAR = '_';
export const DATETIME_MASK_PADDED_LENGTH = 2;
const MASK_SPECIAL_CHARACTERS = /[\\0a*[\]{}`]/g;

export type DatetimeMaskBlock = Record<string, unknown>;

/**
 * Creates a mask block for a number in a range, up to two digits long.
 * @param count The number of pattern letters. A padded pattern (`MM`) pads a single digit that cannot start a valid number with a zero.
 */
export const createDatetimeRangeBlock = (from: number, to: number, count: number): DatetimeMaskBlock => ({
  mask: MaskedRange,
  from,
  to,
  maxLength: DATETIME_MASK_PADDED_LENGTH,
  autofix: count >= DATETIME_MASK_PADDED_LENGTH ? 'pad' : false
});

/** Creates a mask block that completes one of the names, matched without regard to case. */
export const createDatetimeEnumBlock = (names: string[]): DatetimeMaskBlock => ({
  mask: MaskedEnum,
  enum: names,
  matchValue: (enumStr: string, inputStr: string, matchFrom: number) => MaskedEnum.DEFAULTS.matchValue(enumStr.toLowerCase(), inputStr.toLowerCase(), matchFrom)
});

/**
 * Builds the IMask options that limit and format typed text to a CLDR pattern.
 * Returns `null` when the pattern has no fields, or has a field that `createBlock` cannot mask, so the input stays free text.
 * @param format A valid CLDR pattern.
 * @param createBlock Creates the mask block for a pattern field, or `null` when the field cannot be masked.
 */
export const createDatetimeMaskOptions = (format: string, createBlock: (token: DatetimePatternToken) => DatetimeMaskBlock | null): FactoryOpts | null => {
  const blocks: Record<string, DatetimeMaskBlock> = {};
  let pattern = '';

  for (const token of parseDatetimePattern(format)) {
    if (token.literal) {
      pattern += (token.value ?? '').replace(MASK_SPECIAL_CHARACTERS, '\\$&');
      continue;
    }
    const block = createBlock(token);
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

  return { mask: pattern, blocks, lazy: true, eager: true, overwrite: true, placeholderChar: DATETIME_MASK_PLACEHOLDER_CHAR } as FactoryOpts;
};
