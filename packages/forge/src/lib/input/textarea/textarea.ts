import { CUSTOM_ELEMENT_NAME_PROPERTY, tryDefine } from '@tylertech/forge-core';
import { html, PropertyValues, TemplateResult, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { BaseInputComponent, InputControl, InputControlContext } from '../base/base-input.js';
import { INPUT_CONTROL_ID } from '../base/base-input-constants.js';
import { TEXTAREA_DEFAULT_ROWS, TEXTAREA_TAG_NAME, TextareaResize } from './textarea-constants.js';

import styles from './textarea.scss';

declare global {
  interface HTMLElementTagNameMap {
    'forge-textarea': TextareaComponent;
  }
}

/**
 * @tag forge-textarea
 *
 * @summary A multi-line text input with a label, support text, and built-in validation.
 *
 * @description
 * Use a textarea to collect longer free-form text such as comments, descriptions, or messages.
 */
export class TextareaComponent extends BaseInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = TEXTAREA_TAG_NAME;

  public static override styles = [super.styles, unsafeCSS(styles)];

  /**
   * The number of visible text lines.
   * @default 3
   * @attribute
   */
  @property({ type: Number })
  public rows = TEXTAREA_DEFAULT_ROWS;

  /**
   * The direction that the user can resize the textarea in.
   * @default 'vertical'
   * @attribute
   */
  @property({ reflect: true })
  public resize: TextareaResize = 'vertical';

  /**
   * The minimum number of characters required.
   * @default null
   * @attribute minlength
   */
  @property({ type: Number, attribute: 'minlength' })
  public minLength: number | null = null;

  /**
   * The maximum number of characters allowed.
   * @default null
   * @attribute maxlength
   */
  @property({ type: Number, attribute: 'maxlength' })
  public maxLength: number | null = null;

  #resizeObserver?: ResizeObserver;

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = undefined;
  }

  public override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);
    this.#observeSiblings();
    this.#syncInsets();
  }

  protected override _supportsList(): boolean {
    return false;
  }

  protected override _renderControl(context: InputControlContext): TemplateResult {
    return html`
      <textarea
        id=${INPUT_CONTROL_ID}
        class=${classMap({ control: true, 'resize-vertical': this.resize === 'vertical' })}
        part="control"
        rows=${this.rows}
        name=${ifDefined(this.name || undefined)}
        placeholder=${ifDefined(this.placeholder || undefined)}
        autocomplete=${ifDefined(this.autocomplete || undefined)}
        aria-label=${ifDefined(context.ariaLabel)}
        aria-invalid=${ifDefined(context.invalid ? 'true' : undefined)}
        .value=${live(this.value)}
        ?disabled=${context.disabled}
        ?readonly=${this.readonly}
        ?required=${this.required}
        @input=${context.onInput}
        @change=${context.onChange}
        @blur=${context.onBlur}></textarea>
    `;
  }

  protected override _updateControl(control: InputControl, changedProperties: PropertyValues): void {
    super._updateControl(control, changedProperties);
    this._setControlAttribute(control, 'minlength', this.minLength);
    this._setControlAttribute(control, 'maxlength', this.maxLength);
  }

  #observeSiblings(): void {
    const container = this.renderRoot.querySelector<HTMLElement>('.container');
    if (!container) {
      return;
    }
    this.#resizeObserver ??= new ResizeObserver(() => this.#syncInsets());
    this.#resizeObserver.disconnect();
    Array.from(container.children)
      .filter(child => child.id !== INPUT_CONTROL_ID)
      .forEach(child => this.#resizeObserver?.observe(child));
  }

  #syncInsets(): void {
    const container = this.renderRoot.querySelector<HTMLElement>('.container');
    if (!container) {
      return;
    }
    const gap = parseFloat(getComputedStyle(container).columnGap) || 0;
    const insets = { start: 0, end: 0 };
    let side: keyof typeof insets = 'start';
    for (const child of Array.from(container.children)) {
      if (child.id === INPUT_CONTROL_ID) {
        side = 'end';
        continue;
      }
      const { width } = child.getBoundingClientRect();
      if (width > 0) {
        insets[side] += width + gap;
      }
    }
    container.style.setProperty('--forge-textarea-start-inset', `${insets.start}px`);
    container.style.setProperty('--forge-textarea-end-inset', `${insets.end}px`);
  }
}

tryDefine(TEXTAREA_TAG_NAME, TextareaComponent);
