import { CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY, CUSTOM_ELEMENT_NAME_PROPERTY, tryDefine } from '@tylertech/forge-core';
import { tylIconSearch } from '@tylertech/tyler-icons';
import { html, PropertyValues, TemplateResult, unsafeCSS } from 'lit';
import { property } from 'lit/decorators.js';
import { IconRegistry } from '../../icon/index.js';
import { IconButtonComponent } from '../../icon-button/index.js';
import { BaseInputComponent, InputControl } from '../base/base-input.js';
import { SEARCH_INPUT_SEARCH_EVENT, SEARCH_INPUT_TAG_NAME } from './search-input-constants.js';

import styles from './search-input.scss';

declare global {
  interface HTMLElementTagNameMap {
    'forge-search-input': SearchInputComponent;
  }
}

/**
 * @tag forge-search-input
 *
 * @summary A single-line input for entering search terms, with a search button and an optional button to clear the text.
 *
 * @description
 * Use a search input to filter or find content. It shows a search button at the end of the input. Set `clear` to also show a button that clears the text while there is text to clear.
 * Pressing Escape clears the text whether or not `clear` is set.
 *
 * A `search` event is dispatched when the user presses Enter, clicks the search button, or clears the text with the clear button or Escape, so that
 * consumers can run a search without listening for individual key presses.
 *
 * @csspart search - The button that runs the search.
 *
 * @event {Event} search - Dispatches when the user presses Enter, clicks the search button, or clears the text with the clear button or Escape.
 */
export class SearchInputComponent extends BaseInputComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = SEARCH_INPUT_TAG_NAME;

  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_DEPENDENCIES_PROPERTY] = [IconButtonComponent];

  public static override styles = [super.styles, unsafeCSS(styles)];

  static {
    IconRegistry.define([tylIconSearch]);
  }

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

  constructor() {
    super();
    this.addEventListener('keydown', this.#onKeydown);
  }

  protected _getInputType(): string {
    return 'search';
  }

  protected override _updateControl(control: InputControl, changedProperties: PropertyValues): void {
    super._updateControl(control, changedProperties);
    this._setControlAttribute(control, 'minlength', this.minLength);
    this._setControlAttribute(control, 'maxlength', this.maxLength);
    this._setControlAttribute(control, 'pattern', this.pattern);
  }

  protected override _supportsClear(): boolean {
    return true;
  }

  protected override _getClearLabel(): string {
    return 'Clear search';
  }

  protected override _clear(): void {
    super._clear();
    this.#dispatchSearch();
  }

  protected override _getInputAccessory(): TemplateResult {
    return html`
      <forge-icon-button class="search" part="search" density="small" aria-label="Search" ?disabled=${this.disabled} @click=${this.#onSearchClick}>
        <forge-icon name="search"></forge-icon>
      </forge-icon-button>
    `;
  }

  #dispatchSearch(): void {
    this.dispatchEvent(new Event(SEARCH_INPUT_SEARCH_EVENT, { bubbles: true }));
  }

  readonly #onSearchClick = (): void => {
    this.#dispatchSearch();
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.isComposing || !(event.composedPath()[0] instanceof HTMLInputElement)) {
      return;
    }
    if (event.key === 'Enter') {
      this.#dispatchSearch();
      return;
    }
    if (event.key === 'Escape' && this.value && !this.disabled && !this.readonly) {
      event.preventDefault();
      this._clear();
    }
  };
}

tryDefine(SEARCH_INPUT_TAG_NAME, SearchInputComponent);
