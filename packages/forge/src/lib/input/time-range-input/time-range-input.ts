import { CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY, CUSTOM_ELEMENT_NAME_PROPERTY, tryDefine } from '@tylertech/forge-core';
import { property } from 'lit/decorators.js';
import { BaseRangeInputComponent } from '../base/base-range-input.js';
import { RangeInputState } from '../base/base-range-input-constants.js';
import { TimeInputComponent } from '../time-input/time-input.js';
import { TIME_INPUT_DEFAULT_FORMAT } from '../time-input/time-input-constants.js';
import { TIME_RANGE_INPUT_ORDER_MESSAGE, TIME_RANGE_INPUT_TAG_NAME } from './time-range-input-constants.js';

declare global {
  interface HTMLElementTagNameMap {
    'forge-time-range-input': TimeRangeInputComponent;
  }
}

/**
 * @tag forge-time-range-input
 *
 * @summary A pair of time inputs that collect a start and an end time.
 *
 * @description
 * Place a `<forge-time-input>` in the `min` slot and another in the `max` slot. The `format` property is applied to both inputs, along with the
 * properties that all range inputs share. The range is invalid when the end is before the start. Pickers are added to each input as they are to a
 * standalone `<forge-time-input>`.
 *
 * @dependency forge-time-input
 */
export class TimeRangeInputComponent extends BaseRangeInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = TIME_RANGE_INPUT_TAG_NAME;

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY] = [TimeInputComponent];

  /**
   * The CLDR pattern that both inputs write and read in. An invalid pattern falls back to the default.
   * @default 'hh:mm a'
   * @attribute
   */
  @property()
  public format = TIME_INPUT_DEFAULT_FORMAT;

  protected readonly _orderMessage = TIME_RANGE_INPUT_ORDER_MESSAGE;

  protected override _getRangeState(): RangeInputState {
    const rangeState = super._getRangeState();
    if (this.format !== TIME_INPUT_DEFAULT_FORMAT) {
      rangeState.format = this.format;
    }
    return rangeState;
  }

  protected override _getComparableValue(input: HTMLElement): number | null {
    return (input as TimeInputComponent).valueAsDate?.getTime() ?? null;
  }
}

tryDefine(TIME_RANGE_INPUT_TAG_NAME, TimeRangeInputComponent);
