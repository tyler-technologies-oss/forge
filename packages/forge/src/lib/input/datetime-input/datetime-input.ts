import { CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY, CUSTOM_ELEMENT_NAME_PROPERTY, tryDefine } from '@tylertech/forge-core';
import { tylIconCalendarClock } from '@tylertech/tyler-icons';
import type { FactoryOpts } from 'imask';
import { property } from 'lit/decorators.js';
import { IconRegistry } from '../../icon/index.js';
import { IconButtonComponent } from '../../icon-button/index.js';
import { PopoverComponent } from '../../popover/popover.js';
import { BaseDatetimeInputComponent } from '../base/base-datetime-input.js';
import { createDatetimeInputMaskOptions } from './datetime-input-mask.js';
import { DATETIME_INPUT_DEFAULT_FORMAT, DATETIME_INPUT_PICKER_LABEL, DATETIME_INPUT_TAG_NAME } from './datetime-input-constants.js';

declare global {
  interface HTMLElementTagNameMap {
    'forge-datetime-input': DatetimeInputComponent;
  }
}

/**
 * @tag forge-datetime-input
 *
 * @summary An input for typing a date and time in a configurable format, with an optional picker.
 *
 * @description
 * Use a datetime input to collect a date and a time of day together. The user types them as text, and the `format` property (a CLDR
 * pattern such as `MM/dd/yyyy hh:mm a` or `yyyy-MM-dd HH:mm`) controls how they are written and read. The `value` is that text, exactly
 * as it appears in the input, and is submitted with the form. Use `valueAsDate` to read or write it as a `Date`. The input is invalid
 * when it contains text that is not a real date and time in the `format`. An incomplete value is cleared when focus leaves the input.
 * Changing the `format` rewrites the current value in the new format.
 *
 * Text is masked to the `format` as the user types: only the characters that fit the next part are accepted, separators are inserted
 * automatically, months, days, hours, minutes, and seconds are limited to their valid range, and the AM/PM part is completed from the
 * first letter typed. A format that contains parts other than the day, month, year, hours (`h`, `H`), minutes, seconds, and the AM/PM
 * marker is not masked, and accepts any text. The format must include a day, month, and year for the value to be valid.
 *
 * The input has no picker by default. Place an element in the `picker` slot to add one: a button that opens the element in a popover
 * is then shown at the end of the input, and the down arrow key opens it while the input has focus. Focus moves to the slotted
 * element when the popover opens, and returns to the input when it closes with the escape key. The value is not synchronized with the
 * slotted element.
 *
 * @dependency forge-icon-button
 * @dependency forge-popover
 *
 * @csspart picker-button - The button that opens the picker.
 * @csspart popover - The popover that contains the picker.
 *
 * @slot picker - An element that is shown in a popover to pick a date and time.
 */
export class DatetimeInputComponent extends BaseDatetimeInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = DATETIME_INPUT_TAG_NAME;

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY] = [IconButtonComponent, PopoverComponent];

  static {
    IconRegistry.define([tylIconCalendarClock]);
  }

  /**
   * The CLDR pattern that the date and time are written and read in, for example `yyyy-MM-dd HH:mm`. An invalid pattern falls back to the default.
   * @default 'MM/dd/yyyy hh:mm a'
   * @attribute
   */
  @property()
  public override format = DATETIME_INPUT_DEFAULT_FORMAT;

  protected readonly _defaultFormat = DATETIME_INPUT_DEFAULT_FORMAT;
  protected readonly _valueLabel = 'date and time';
  protected readonly _pickerLabel = DATETIME_INPUT_PICKER_LABEL;
  protected readonly _constraintType = 'datetime';
  protected readonly _stepUnit = 'second';
  protected readonly _pickerIcon = 'calendar_clock';
  protected override readonly _parseOptions = { strict: true };

  protected override _createMaskOptions(format: string): FactoryOpts | null {
    return createDatetimeInputMaskOptions(format);
  }
}

tryDefine(DATETIME_INPUT_TAG_NAME, DatetimeInputComponent);
