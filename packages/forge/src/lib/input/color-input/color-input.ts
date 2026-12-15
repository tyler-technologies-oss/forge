import { CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY, CUSTOM_ELEMENT_NAME_PROPERTY, tryDefine } from '@tylertech/forge-core';
import { html, PropertyValues, TemplateResult, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { styleMap } from 'lit/directives/style-map.js';
import type { IColorPickerChangeEventData } from '../../color-picker/color-picker-constants.js';
import type { IColorPickerComponent } from '../../color-picker/color-picker.js';
import { PopoverComponent } from '../../popover/popover.js';
import { InputControl, InputControlContext } from '../base/base-input.js';
import { BasePickerInputComponent } from '../base/base-picker-input.js';
import {
  COLOR_INPUT_DEFAULT_FORMAT,
  COLOR_INPUT_PICKER_CHANGE_EVENT,
  COLOR_INPUT_PICKER_LABEL,
  COLOR_INPUT_PICKER_TAG_NAME,
  COLOR_INPUT_TAG_NAME
} from './color-input-constants.js';
import { Color, formatColor, parseColor, toRgba } from './color-input-utils.js';

import styles from './color-input.scss';

declare global {
  interface HTMLElementTagNameMap {
    'forge-color-input': ColorInputComponent;
  }
}

const EXAMPLE_COLOR: Color = { r: 26 / 255, g: 115 / 255, b: 232 / 255, a: 1 };

/**
 * @tag forge-color-input
 *
 * @summary An input for typing a color as CSS text, with an optional color picker.
 *
 * @description
 * Use a color input to collect a color. The `value` is a CSS color string, such as `#1a73e8`, `rgb(26 115 232)`, or `oklch(0.6 0.2 260)`, and
 * is submitted with the form as-is. The input is invalid when it contains text that is not a color. Any CSS color syntax can be typed:
 * hex colors, the color functions (`rgb()`, `hsl()`, `hwb()`, `lab()`, `lch()`, `oklab()`, `oklch()`, and `color()`), named colors, `transparent`, and
 * `color-mix()`.
 *
 * The `format` controls how a color is written as text. A color chosen in the picker is written in that format, a color that is typed
 * is rewritten in it when the user commits the change, and changing the `format` rewrites the current value. The supported formats are
 * `hex`, `rgb`, `hsl`, `hwb`, `lab`, `lch`, `oklab`, `oklch`, and the `color()` spaces `srgb`, `srgb-linear`, `display-p3`, `xyz`, `xyz-d50`, and
 * `xyz-d65`. An unsupported format falls back to `hex`. Colors are written with the modern space-separated syntax, and colors that are
 * outside of the sRGB gamut are clamped for `hex`, `rgb`, `hsl`, and `hwb`.
 *
 * The input is opaque by default. Set `alpha` to let the opacity be adjusted: colors that are not fully opaque are then written with an
 * alpha channel, and the picker shows its opacity slider. Without `alpha`, a color that is not fully opaque is invalid.
 *
 * A square swatch of the current value is always shown at the end of the input. The input has no picker by default. Place a
 * `<forge-color-picker>` in the `picker` slot to add one: the swatch then becomes a button that opens the picker in a popover, and the
 * down arrow key opens it while the input has focus. The picker follows the value of the input, and picking a color updates the value and dispatches `input` events. Like a
 * native color input, a `change` event is dispatched when the popover closes with a different value than it opened with.
 *
 * @dependency forge-popover
 *
 * @csspart picker-button - The swatch button that opens the picker.
 * @csspart swatch - The element that displays the current color, whether or not there is a picker.
 * @csspart popover - The popover that contains the picker.
 *
 * @slot picker - A `<forge-color-picker>` that is shown in a popover to pick a color.
 */
export class ColorInputComponent extends BasePickerInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = COLOR_INPUT_TAG_NAME;

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY] = [PopoverComponent];

  public static override styles = [super.styles, unsafeCSS(styles)];

  /**
   * How the color is written as text: `hex`, `rgb`, `hsl`, `hwb`, `lab`, `lch`, `oklab`, `oklch`, `srgb`, `srgb-linear`, `display-p3`,
   * `xyz`, `xyz-d50`, or `xyz-d65`. An unsupported format falls back to the default.
   * @default 'hex'
   * @attribute
   */
  @property()
  public format = COLOR_INPUT_DEFAULT_FORMAT;

  /**
   * Whether the opacity of the color can be adjusted. When `false`, the color must be fully opaque.
   * @default false
   * @attribute
   */
  @property({ type: Boolean })
  public alpha = false;

  protected readonly _pickerLabel = COLOR_INPUT_PICKER_LABEL;

  #customMessage = '';
  #parsedText?: string;
  #parsedColor: Color | null = null;
  #pickerText?: string;
  #syncedPickerKey?: string;
  #valueOnOpen?: string;

  constructor() {
    super();
    this.addEventListener(COLOR_INPUT_PICKER_CHANGE_EVENT, this.#onPickerChange as EventListener);
  }

  /** @ignore */
  public override setCustomValidity(message: string): void {
    this.#customMessage = message;
    super.setCustomValidity(message || this.#getInvalidMessage());
  }

  public override willUpdate(changedProperties: PropertyValues<this>): void {
    super.willUpdate(changedProperties);
    if (this.hasUpdated && changedProperties.has('format') && this.value) {
      const color = this.#parse(this.value);
      if (color && this.#isAllowed(color)) {
        this.value = formatColor(color, this.format, this.alpha);
      }
    }
  }

  public override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    this.#syncPicker();
  }

  protected override _renderControl(context: InputControlContext): TemplateResult {
    return super._renderControl({
      ...context,
      onChange: event => {
        this.#normalizeControl(event.target as HTMLInputElement);
        context.onChange(event);
      }
    });
  }

  protected override _updateControl(control: InputControl, changedProperties: PropertyValues): void {
    super._updateControl(control, changedProperties);
    control.setCustomValidity(this.#customMessage || this.#getInvalidMessage());
  }

  protected override _renderPickerButton(): TemplateResult {
    const { color, cssColor } = this.#getSwatch();
    return html`
      <button
        type="button"
        class=${classMap({ 'swatch-button': true, empty: !color })}
        part="picker-button"
        aria-label=${COLOR_INPUT_PICKER_LABEL}
        aria-haspopup="dialog"
        aria-expanded=${this._pickerOpen ? 'true' : 'false'}
        ?disabled=${!this._isInteractive()}
        @click=${this._onPickerButtonClick}>
        <span class="swatch" part="swatch" style=${styleMap({ '--swatch-color': cssColor })}></span>
      </button>
    `;
  }

  protected override _renderWithoutPicker(): TemplateResult {
    const { color, cssColor } = this.#getSwatch();
    return html`
      <span class=${classMap({ 'swatch-button': true, static: true, empty: !color })} aria-hidden="true">
        <span class="swatch" part="swatch" style=${styleMap({ '--swatch-color': cssColor })}></span>
      </span>
    `;
  }

  protected override _findPicker(): IColorPickerComponent | undefined {
    return this._pickerSlot
      ?.assignedElements({ flatten: true })
      .find((element): element is HTMLElement => element.localName === COLOR_INPUT_PICKER_TAG_NAME) as IColorPickerComponent | undefined;
  }

  protected override _isPickerReady(picker: HTMLElement): boolean {
    return 'allowOpacity' in picker;
  }

  protected override _focusPicker(picker: HTMLElement): void {
    picker.shadowRoot?.querySelector<HTMLElement>('[part="gradient"]')?.focus();
  }

  protected override _onPickerSlotChange(): void {
    customElements.whenDefined(COLOR_INPUT_PICKER_TAG_NAME).then(() => this.requestUpdate());
  }

  protected override _onPickerOpening(): void {
    this.#valueOnOpen = this.value;
  }

  protected override _onPickerClosed(): void {
    const opened = this.#valueOnOpen;
    this.#valueOnOpen = undefined;
    if (opened !== undefined && opened !== this.value) {
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  #parse(text: string): Color | null {
    if (text !== this.#parsedText) {
      this.#parsedText = text;
      this.#parsedColor = parseColor(text);
    }
    return this.#parsedColor;
  }

  #getSwatch(): { color: Color | null; cssColor?: string } {
    const color = this.#parse(this.value);
    if (!color) {
      return { color };
    }
    const { r, g, b, a } = toRgba(color);
    return { color, cssColor: `rgb(${r} ${g} ${b} / ${a})` };
  }

  #isAllowed(color: Color): boolean {
    return this.alpha || color.a >= 1;
  }

  #getInvalidMessage(): string {
    if (!this.value.trim()) {
      return '';
    }
    const color = this.#parse(this.value);
    if (!color) {
      return `Enter a valid color, for example ${formatColor(EXAMPLE_COLOR, this.format, false)}.`;
    }
    return this.#isAllowed(color) ? '' : 'Enter a color without transparency.';
  }

  #normalizeControl(control: HTMLInputElement): void {
    const color = parseColor(control.value);
    if (color && this.#isAllowed(color)) {
      control.value = formatColor(color, this.format, this.alpha);
    }
  }

  #syncPicker(): void {
    const picker = this._findPicker();
    if (!picker || !this._isPickerReady(picker)) {
      return;
    }
    const alphaChanged = picker.allowOpacity !== this.alpha;
    if (alphaChanged) {
      picker.allowOpacity = this.alpha;
    }
    if (this.value === this.#pickerText) {
      return;
    }
    this.#pickerText = undefined;
    const color = this.#parse(this.value);
    if (!color) {
      return;
    }
    const hex = formatColor(color, 'hex', this.alpha);
    if (alphaChanged || hex !== this.#syncedPickerKey) {
      this.#syncedPickerKey = hex;
      picker.value = hex;
    }
  }

  readonly #onPickerChange = (event: CustomEvent<IColorPickerChangeEventData>): void => {
    const { rgba } = event.detail;
    const text = formatColor({ r: rgba.r / 255, g: rgba.g / 255, b: rgba.b / 255, a: this.alpha ? rgba.a : 1 }, this.format, this.alpha);
    this.#pickerText = text;
    if (text === this.value) {
      return;
    }
    this.value = text;
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  };
}

tryDefine(COLOR_INPUT_TAG_NAME, ColorInputComponent);
