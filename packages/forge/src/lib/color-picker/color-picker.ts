import { attachShadowTemplate, coerceBoolean, customElement, coreProperty } from '@tylertech/forge-core';
import { tylIconUnfoldMore } from '@tylertech/tyler-icons';
import { BaseComponent, IBaseComponent } from '../core/base/base-component.js';
import { IconComponent, IconRegistry } from '../icon/index.js';
import { IconButtonComponent } from '../icon-button/index.js';
import { TooltipComponent } from '../tooltip/index.js';
import { ColorPickerAdapter } from './color-picker-adapter.js';
import { COLOR_PICKER_CONSTANTS, IColorPickerChangeEventData, IHSVA, IRGBA } from './color-picker-constants.js';
import { ColorPickerCore } from './color-picker-core.js';

import template from './color-picker.html';
import styles from './color-picker.scss';
export interface IColorPickerComponent extends IBaseComponent {
  value: string | null | undefined;
  rgba: IRGBA | null | undefined;
  hsva: IHSVA | null | undefined;
  opacity: number | null | undefined;
  allowOpacity: boolean;
  debounceChangeEvent: boolean;
}

declare global {
  interface HTMLElementTagNameMap {
    'forge-color-picker': IColorPickerComponent;
  }

  interface HTMLElementEventMap {
    'forge-color-picker-change': CustomEvent<IColorPickerChangeEventData>;
  }
}

/**
 * @summary An interactive color selection component with support for multiple color formats (hex, RGB, HSV) and optional opacity control. Intended to be used either inline, or within a popover or dialog for selecting colors.
 *
 * @tag forge-color-picker
 * @category forms
 *
 * @property {boolean} [allowOpacity=false] Gets/sets whether opacity is displayed and allowed be to changed.
 * @property {boolean} [debounceChangeEvent=false] Gets/sets whether change event has a debounce applied to avoid successive updates.
 * @property {string | null | undefined} value Gets/sets the value using hex format only.
 * @property {IRGBA | null | undefined} rgba Gets/sets the value using rgba format.
 * @property {IHSVA | null | undefined} hsva Gets/sets the value using hsva format.
 * @property {number | null | undefined} [opacity=1] Gets/sets the opacity value, if `allowOpacity` is true.
 *
 * @attribute {boolean} [allow-opacity=false] Gets/sets whether opacity is displayed and allowed be to changed.
 * @attribute {boolean} [debounce-change-event=false] Gets/sets whether change event has a debounce applied to avoid successive updates.
 * @attribute {string | null | undefined} value Gets/sets the value using hex format only.
 *
 * @event {CustomEvent<IColorPickerChangeEventData>} forge-color-picker-change - Emits when the color value changed.
 *
 * @cssproperty --forge-color-picker-slider-thumb-shadow - The box shadow of the hue and opacity slider thumbs.
 * @cssproperty --forge-color-picker-preview-shadow - The box shadow of the color preview circle.
 * @cssproperty --forge-color-picker-preview-ring-shadow - An inset box shadow drawn above the color preview, used for an edge ring.
 * @cssproperty --forge-color-picker-input-focus-color - The border color of the focused value inputs.
 * @cssproperty --forge-color-picker-gradient-thumb-size - The overall size of the gradient thumb.
 * @cssproperty --forge-color-picker-gradient-thumb-border-width - The border width of the gradient thumb.
 * @cssproperty --forge-color-picker-gradient-thumb-shadow - The box shadow of the gradient thumb.
 */
@customElement({
  name: COLOR_PICKER_CONSTANTS.elementName,
  dependencies: [IconButtonComponent, TooltipComponent, IconComponent]
})
export class ColorPickerComponent extends BaseComponent implements IColorPickerComponent {
  public static get observedAttributes(): string[] {
    return [COLOR_PICKER_CONSTANTS.attributes.VALUE, COLOR_PICKER_CONSTANTS.attributes.ALLOW_OPACITY, COLOR_PICKER_CONSTANTS.attributes.DEBOUNCE_CHANGE_EVENT];
  }

  private _core: ColorPickerCore;

  constructor() {
    super();
    IconRegistry.define(tylIconUnfoldMore);
    attachShadowTemplate(this, template, styles);
    this._core = new ColorPickerCore(new ColorPickerAdapter(this));
  }

  public connectedCallback(): void {
    this._core.initialize();
  }

  public disconnectedCallback(): void {
    this._core.destroy();
  }

  public attributeChangedCallback(name: string, oldValue: string, newValue: string): void {
    switch (name) {
      case COLOR_PICKER_CONSTANTS.attributes.VALUE:
        this.value = newValue;
        break;
      case COLOR_PICKER_CONSTANTS.attributes.ALLOW_OPACITY:
        this.allowOpacity = coerceBoolean(newValue);
        break;
      case COLOR_PICKER_CONSTANTS.attributes.DEBOUNCE_CHANGE_EVENT:
        this.debounceChangeEvent = coerceBoolean(newValue);
        break;
    }
  }

  /** Gets/sets the value using hex format only. */
  @coreProperty()
  declare public value: string | null | undefined;

  /** Gets/sets the value using rgba format. */
  @coreProperty()
  declare public rgba: IRGBA | null | undefined;

  /** Gets/sets the value using hsva format. */
  @coreProperty()
  declare public hsva: IHSVA | null | undefined;

  /** Gets/sets the opacity value, if `allowOpacity` is true. */
  @coreProperty()
  declare public opacity: number | null | undefined;

  /** Gets/sets whether opacity is displayed and allowed be to changed. */
  @coreProperty()
  declare public allowOpacity: boolean;

  /** Gets/sets whether change event has a debounce applied to avoid successive updates. Defaults to `false`. */
  @coreProperty()
  declare public debounceChangeEvent: boolean;
}
