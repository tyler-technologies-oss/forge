import { CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY, CUSTOM_ELEMENT_NAME_PROPERTY, tryDefine } from '@tylertech/forge-core';
import { tylIconSchedule } from '@tylertech/tyler-icons';
import type { FactoryOpts } from 'imask';
import { property } from 'lit/decorators.js';
import { IconRegistry } from '../../icon/index.js';
import { IconButtonComponent } from '../../icon-button/index.js';
import { PopoverComponent } from '../../popover/popover.js';
import { BaseDatetimeInputComponent } from '../base/base-datetime-input.js';
import { createTimeInputMaskOptions } from './time-input-mask.js';
import { TIME_INPUT_DEFAULT_FORMAT, TIME_INPUT_PICKER_LABEL, TIME_INPUT_TAG_NAME } from './time-input-constants.js';

declare global {
  interface HTMLElementTagNameMap {
    'forge-time-input': TimeInputComponent;
  }
}

/**
 * @tag forge-time-input
 *
 * @summary An input for typing a time of day in a configurable format, with an optional picker.
 *
 * @description
 * Use a time input to collect a time of day. The user types the time as text, and the `format` property (a CLDR pattern such as
 * `hh:mm a` or `HH:mm`) controls how it is written and read. The `value` is that text, exactly as it appears in the input, and is
 * submitted with the form. Use `valueAsDate` to read or write it as a `Date`. The input is invalid when it contains text that is not
 * a real time in the `format`. An incomplete time is cleared when focus leaves the input. Changing the `format` rewrites the current
 * value in the new format.
 *
 * Text is masked to the `format` as the user types: only the characters that fit the next part of the time are accepted, separators are
 * inserted automatically, hours, minutes, and seconds are limited to their valid range, and the AM/PM part is completed from the
 * first letter typed. A format that contains parts other than hours (`h`, `H`), minutes, seconds, and the AM/PM marker is not masked,
 * and accepts any text.
 *
 * The input has no picker by default. Place an element in the `picker` slot to add one: a button that opens the element in a popover
 * is then shown at the end of the input, and the down arrow key opens it while the input has focus. Focus moves to the slotted
 * element when the popover opens, and returns to the input when it closes with the escape key.
 *
 * @dependency forge-icon-button
 * @dependency forge-popover
 *
 * @csspart picker-button - The button that opens the picker.
 * @csspart popover - The popover that contains the picker.
 *
 * @slot picker - An element that is shown in a popover to pick a time.
 */
export class TimeInputComponent extends BaseDatetimeInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = TIME_INPUT_TAG_NAME;

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY] = [IconButtonComponent, PopoverComponent];

  static {
    IconRegistry.define([tylIconSchedule]);
  }

  /**
   * The CLDR pattern that the time is written and read in, for example `HH:mm`. An invalid pattern falls back to the default.
   * @default 'hh:mm a'
   * @attribute
   */
  @property()
  public override format = TIME_INPUT_DEFAULT_FORMAT;

  protected readonly _defaultFormat = TIME_INPUT_DEFAULT_FORMAT;
  protected readonly _valueLabel = 'time';
  protected readonly _pickerLabel = TIME_INPUT_PICKER_LABEL;
  protected readonly _constraintType = 'time';
  protected readonly _stepUnit = 'second';
  protected readonly _pickerIcon = 'schedule';

  protected override _createMaskOptions(format: string): FactoryOpts | null {
    return createTimeInputMaskOptions(format);
  }
}

tryDefine(TIME_INPUT_TAG_NAME, TimeInputComponent);
