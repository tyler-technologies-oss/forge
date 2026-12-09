import { CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY, CUSTOM_ELEMENT_NAME_PROPERTY, tryDefine } from '@tylertech/forge-core';
import { tylIconVisibility, tylIconVisibilityOff } from '@tylertech/tyler-icons';
import { html, nothing, PropertyValues, TemplateResult, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';
import { IconRegistry } from '../../icon/index.js';
import { IconButtonComponent } from '../../icon-button/index.js';
import { BaseInputComponent } from '../base/base-input.js';
import { PASSWORD_INPUT_TAG_NAME } from './password-input-constants.js';

import styles from './password-input.scss';

declare global {
  interface HTMLElementTagNameMap {
    'forge-password-input': PasswordInputComponent;
  }
}

/**
 * @tag forge-password-input
 *
 * @summary A single-line input that masks its value, with a button to reveal it.
 *
 * @description
 * Use a password input to collect secrets such as passwords or PINs. The value is masked by default and the user can
 * choose to show it with the toggle button.
 *
 * @csspart toggle - The button that shows and hides the password.
 */
export class PasswordInputComponent extends BaseInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = PASSWORD_INPUT_TAG_NAME;

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY] = [IconButtonComponent];

  public static override styles = [super.styles, unsafeCSS(styles)];

  static {
    IconRegistry.define([tylIconVisibility, tylIconVisibilityOff]);
  }

  /**
   * Whether the password is shown as plain text.
   * @default false
   * @attribute show-password
   */
  @property({ type: Boolean, attribute: 'show-password' })
  public showPassword = false;

  /**
   * Hides the button that shows and hides the password.
   * @default false
   * @attribute no-toggle
   */
  @property({ type: Boolean, attribute: 'no-toggle' })
  public noToggle = false;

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

  protected override _supportsList(): boolean {
    return false;
  }

  protected _getInputType(): string {
    return this.showPassword ? 'text' : 'password';
  }

  protected override _updateControl(control: HTMLInputElement, changedProperties: PropertyValues): void {
    super._updateControl(control, changedProperties);
    this._setControlAttribute(control, 'minlength', this.minLength);
    this._setControlAttribute(control, 'maxlength', this.maxLength);
    this._setControlAttribute(control, 'pattern', this.pattern);
  }

  protected override _getInputAccessory(): TemplateResult | typeof nothing {
    if (this.noToggle) {
      return nothing;
    }
    return html`
      <forge-icon-button
        class="toggle"
        part="toggle"
        density="small"
        shape="squared"
        toggle
        aria-label="Show password"
        ?disabled=${this.disabled}
        .pressed=${this.showPassword}
        @forge-icon-button-toggle=${this.#onToggle}>
        <forge-icon name="visibility"></forge-icon>
        <forge-icon slot="on" name="visibility_off"></forge-icon>
      </forge-icon-button>
    `;
  }

  readonly #onToggle = (event: CustomEvent<boolean>): void => {
    this.showPassword = event.detail;
  };
}

tryDefine(PASSWORD_INPUT_TAG_NAME, PasswordInputComponent);
