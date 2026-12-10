import type { FactoryOpts } from 'imask';
import { createDatetimeMaskOptions } from '../base/datetime-mask.js';
import { createDateMaskBlock } from '../date-input/date-input-mask.js';
import { createTimeMaskBlock } from '../time-input/time-input-mask.js';

/**
 * Builds the IMask options that limit and format typed text to a CLDR date and time pattern.
 * Returns `null` when the pattern has no fields or uses fields that cannot be masked, so the input stays free text.
 * @param format A valid CLDR pattern, such as `MM/dd/yyyy hh:mm a`.
 * @param locale The locale used for month names and the AM/PM names.
 */
export const createDatetimeInputMaskOptions = (format: string, locale?: string): FactoryOpts | null =>
  createDatetimeMaskOptions(format, token => createDateMaskBlock(token, locale) ?? createTimeMaskBlock(token, locale));
