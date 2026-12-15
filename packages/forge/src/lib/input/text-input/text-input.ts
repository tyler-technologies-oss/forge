import { CUSTOM_ELEMENT_NAME_PROPERTY, tryDefine } from '@tylertech/forge-core';
import { property } from 'lit/decorators.js';
import { PropertyValues } from 'lit';
import { BaseInputComponent } from '../base/base-input.js';
import { TEXT_INPUT_TAG_NAME, TextInputType } from './text-input-constants.js';

declare global {
  interface HTMLElementTagNameMap {
    'forge-text-input': TextInputComponent;
  }
}

/**
 * @tag forge-text-input
 *
 * @summary A single-line text input with a label, support text, and built-in validation.
 *
 * @description
 * Use a text input to collect short free-form text such as names, email addresses, or search terms.
 */
export class TextInputComponent extends BaseInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = TEXT_INPUT_TAG_NAME;

  /**
   * The type of text to collect, which determines the on-screen keyboard and the built-in validation.
   * @default 'text'
   * @attribute
   */
  @property({ reflect: true })
  public type: TextInputType = 'text';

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

  /**
   * A regular expression that the value must match.
   * @default ''
   * @attribute
   */
  @property()
  public pattern = '';

  protected override _supportsClear(): boolean {
    return true;
  }

  protected _getInputType(): string {
    return this.type;
  }

  protected override _updateControl(control: HTMLInputElement, changedProperties: PropertyValues): void {
    super._updateControl(control, changedProperties);
    this._setControlAttribute(control, 'minlength', this.minLength);
    this._setControlAttribute(control, 'maxlength', this.maxLength);
    this._setControlAttribute(control, 'pattern', this.pattern);
  }
}

tryDefine(TEXT_INPUT_TAG_NAME, TextInputComponent);
