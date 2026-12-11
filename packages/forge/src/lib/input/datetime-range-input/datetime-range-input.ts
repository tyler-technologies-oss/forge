import { CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY, CUSTOM_ELEMENT_NAME_PROPERTY, tryDefine } from '@tylertech/forge-core';
import { property } from 'lit/decorators.js';
import { BaseRangeInputComponent } from '../base/base-range-input.js';
import { RangeInputState } from '../base/base-range-input-constants.js';
import { DatetimeInputComponent } from '../datetime-input/datetime-input.js';
import { DATETIME_INPUT_DEFAULT_FORMAT } from '../datetime-input/datetime-input-constants.js';
import { DATETIME_RANGE_INPUT_ORDER_MESSAGE, DATETIME_RANGE_INPUT_TAG_NAME } from './datetime-range-input-constants.js';

declare global {
  interface HTMLElementTagNameMap {
    'forge-datetime-range-input': DatetimeRangeInputComponent;
  }
}

/**
 * @tag forge-datetime-range-input
 *
 * @summary A pair of datetime inputs that collect a start and an end date and time.
 *
 * @description
 * Place a `<forge-datetime-input>` in the `min` slot and another in the `max` slot. The `format` property is applied to both inputs, along with the
 * properties that all range inputs share. The range is invalid when the end is before the start. Pickers are added to each input as they are to a
 * standalone `<forge-datetime-input>`.
 *
 * @dependency forge-datetime-input
 */
export class DatetimeRangeInputComponent extends BaseRangeInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = DATETIME_RANGE_INPUT_TAG_NAME;

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY] = [DatetimeInputComponent];

  /**
   * The CLDR pattern that both inputs write and read in. An invalid pattern falls back to the default.
   * @default 'MM/dd/yyyy hh:mm a'
   * @attribute
   */
  @property()
  public format = DATETIME_INPUT_DEFAULT_FORMAT;

  protected readonly _orderMessage = DATETIME_RANGE_INPUT_ORDER_MESSAGE;

  protected override _getRangeState(): RangeInputState {
    const rangeState = super._getRangeState();
    if (this.format !== DATETIME_INPUT_DEFAULT_FORMAT) {
      rangeState.format = this.format;
    }
    return rangeState;
  }

  protected override _getComparableValue(input: HTMLElement): number | null {
    return (input as DatetimeInputComponent).valueAsDate?.getTime() ?? null;
  }
}

tryDefine(DATETIME_RANGE_INPUT_TAG_NAME, DatetimeRangeInputComponent);
