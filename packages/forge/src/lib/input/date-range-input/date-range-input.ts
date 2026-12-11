import { CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY, CUSTOM_ELEMENT_NAME_PROPERTY, tryDefine } from '@tylertech/forge-core';
import { property } from 'lit/decorators.js';
import { BaseRangeInputComponent } from '../base/base-range-input.js';
import { RangeInputState } from '../base/base-range-input-constants.js';
import { DateInputComponent } from '../date-input/date-input.js';
import { DATE_INPUT_DEFAULT_FORMAT } from '../date-input/date-input-constants.js';
import { DATE_RANGE_INPUT_ORDER_MESSAGE, DATE_RANGE_INPUT_TAG_NAME } from './date-range-input-constants.js';

declare global {
  interface HTMLElementTagNameMap {
    'forge-date-range-input': DateRangeInputComponent;
  }
}

/**
 * @tag forge-date-range-input
 *
 * @summary A pair of date inputs that collect a start and an end date.
 *
 * @description
 * Place a `<forge-date-input>` in the `min` slot and another in the `max` slot. The `format` property is applied to both inputs, along with the
 * properties that all range inputs share. The range is invalid when the end is before the start. Pickers are added to each input as they are to a
 * standalone `<forge-date-input>`.
 *
 * @dependency forge-date-input
 */
export class DateRangeInputComponent extends BaseRangeInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = DATE_RANGE_INPUT_TAG_NAME;

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY] = [DateInputComponent];

  /**
   * The CLDR pattern that both inputs write and read in. An invalid pattern falls back to the default.
   * @default 'MM/dd/yyyy'
   * @attribute
   */
  @property()
  public format = DATE_INPUT_DEFAULT_FORMAT;

  protected readonly _orderMessage = DATE_RANGE_INPUT_ORDER_MESSAGE;

  protected override _getRangeState(): RangeInputState {
    const rangeState = super._getRangeState();
    if (this.format !== DATE_INPUT_DEFAULT_FORMAT) {
      rangeState.format = this.format;
    }
    return rangeState;
  }

  protected override _getComparableValue(input: HTMLElement): number | null {
    return (input as DateInputComponent).valueAsDate?.getTime() ?? null;
  }
}

tryDefine(DATE_RANGE_INPUT_TAG_NAME, DateRangeInputComponent);
