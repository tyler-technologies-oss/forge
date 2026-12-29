import type { FactoryOpts } from 'imask';
import { cldrToImaskMask } from '../../core/utils/date-utils.js';

export const DATETIME_MASK_PLACEHOLDER_CHAR = '_';

/**
 * Builds the IMask options that limit and format typed text to a CLDR date and/or time pattern.
 * Returns `null` when the pattern has no fields, or has a field that cannot be masked, so the input stays free text.
 * @param format A valid CLDR pattern, such as `MM/dd/yyyy`, `hh:mm a`, or `MM/dd/yyyy HH:mm`.
 * @param locale The locale used for month names, weekday names, and the AM/PM names.
 */
export const createDatetimeMaskOptions = (format: string, locale?: string): FactoryOpts | null => {
  const result = cldrToImaskMask(format, locale);
  return result ? ({ ...result, lazy: true, eager: true, overwrite: true, placeholderChar: DATETIME_MASK_PLACEHOLDER_CHAR } as FactoryOpts) : null;
};
