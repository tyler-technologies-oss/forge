import { CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY, CUSTOM_ELEMENT_NAME_PROPERTY, tryDefine } from '@tylertech/forge-core';
import { property } from 'lit/decorators.js';
import { BaseRangeInputComponent } from '../base/base-range-input.js';
import { RangeInputState } from '../base/base-range-input-constants.js';
import { NumberInputComponent } from '../number-input/number-input.js';
import type { NumberInputStep } from '../number-input/number-input-constants.js';
import { NUMBER_RANGE_INPUT_ORDER_MESSAGE, NUMBER_RANGE_INPUT_TAG_NAME } from './number-range-input-constants.js';

declare global {
  interface HTMLElementTagNameMap {
    'forge-number-range-input': NumberRangeInputComponent;
  }
}

/**
 * @tag forge-number-range-input
 *
 * @summary A pair of number inputs that collect a minimum and a maximum value.
 *
 * @description
 * Place a `<forge-number-input>` in the `min` slot and another in the `max` slot. The `min`, `max`, `step`, and `no-spinner` properties
 * are applied to both inputs, along with the properties that all range inputs share. The range is invalid when the maximum is less than the minimum.
 *
 * @dependency forge-number-input
 */
export class NumberRangeInputComponent extends BaseRangeInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = NUMBER_RANGE_INPUT_TAG_NAME;

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY] = [NumberInputComponent];

  /**
   * The smallest value allowed in both inputs.
   * @default null
   * @attribute
   */
  @property({ type: Number })
  public min: number | null = null;

  /**
   * The largest value allowed in both inputs.
   * @default null
   * @attribute
   */
  @property({ type: Number })
  public max: number | null = null;

  /**
   * The granularity that the values must adhere to, or `'any'` to allow any decimal value. Defaults to `1` when unset.
   * @default null
   * @attribute
   */
  @property({
    converter: {
      fromAttribute: (value: string | null): NumberInputStep | null => {
        if (value === 'any') {
          return 'any';
        }
        const step = value === null || value.trim() === '' ? NaN : Number(value);
        return Number.isNaN(step) ? null : step;
      }
    }
  })
  public step: NumberInputStep | null = null;

  /**
   * Hides the spinner controls of both inputs.
   * @default false
   * @attribute no-spinner
   */
  @property({ type: Boolean, attribute: 'no-spinner' })
  public noSpinner = false;

  protected readonly _orderMessage = NUMBER_RANGE_INPUT_ORDER_MESSAGE;

  protected override _getRangeState(): RangeInputState {
    const rangeState = super._getRangeState();
    if (this.min !== null) {
      rangeState.min = this.min;
    }
    if (this.max !== null) {
      rangeState.max = this.max;
    }
    if (this.step !== null) {
      rangeState.step = this.step;
    }
    if (this.noSpinner) {
      rangeState.noSpinner = true;
    }
    return rangeState;
  }

  protected override _getComparableValue(input: HTMLElement): number | null {
    const { valueAsNumber } = input as NumberInputComponent;
    return typeof valueAsNumber === 'number' && !Number.isNaN(valueAsNumber) ? valueAsNumber : null;
  }
}

tryDefine(NUMBER_RANGE_INPUT_TAG_NAME, NumberRangeInputComponent);
