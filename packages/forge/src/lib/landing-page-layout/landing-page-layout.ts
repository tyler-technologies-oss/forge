import { PropertyValues, TemplateResult, html, nothing, unsafeCSS } from 'lit';
import { property, queryAssignedNodes } from 'lit/decorators.js';
import { CUSTOM_ELEMENT_NAME_PROPERTY, tryDefine } from '@tylertech/forge-core';
import { BaseLitElement } from '../core/base/base-lit-element.js';
import { toggleState } from '../core/utils/utils.js';
import { LANDING_PAGE_LAYOUT_CONSTANTS, LandingPageLayoutAlignment, LandingPageLayoutMode, LandingPageLayoutSize } from './landing-page-layout-constants.js';

import styles from './landing-page-layout.scss';

export interface ILandingPageLayoutComponent extends BaseLitElement {
  mode: LandingPageLayoutMode;
  alignment: LandingPageLayoutAlignment;
  size: LandingPageLayoutSize;
  imageUrlLarge: string;
  imageUrlSmall: string;
}

declare global {
  interface HTMLElementTagNameMap {
    'forge-landing-page-layout': ILandingPageLayoutComponent;
  }
}

export const LANDING_PAGE_LAYOUT_TAG_NAME: keyof HTMLElementTagNameMap = 'forge-landing-page-layout';

const SLOT_STATE_SLOTS = ['top', 'announcements', 'image'];

/**
 * @tag forge-landing-page-layout
 *
 * @summary A responsive structural layout for building citizen-facing application landing pages consistent with Tyler patterns.
 *
 * @description
 * The `<forge-landing-page-layout>` component provides a responsive layout with a themed header (including a background gradient
 * or optional background image), a body area that supports one, two, or three content columns, and a footer. The layout adjusts
 * automatically at tablet and mobile breakpoints, stacking columns and collapsing padding for smaller screens.
 *
 * @meta extended
 *
 * @slot image - Slot for a custom background image element (typically an `<img>` or `<picture>`). A direct child `<img>` without a slot is assigned here automatically.
 * @slot secondary-title - Small subheading text displayed above the main title in the header.
 * @slot main-title - The main heading text of the header.
 * @slot action - One or more calls to action displayed below the title in the header. Apply the `on-image` class to a slotted `forge-button` to make it legible over a background image (text/outlined buttons render white; filled buttons swap to a white background with a dark label).
 * @slot announcements - Content displayed to the right of the header body (typically announcements or informational content).
 * @slot top - Content displayed above the main body columns, spanning the full width.
 * @slot left - Content for the left column of the body.
 * @slot center - Content for the middle column (only shown when `mode` is `three`).
 * @slot right - Content for the right column of the body.
 * @slot body-footer - Content displayed at the bottom of the body, spanning the full width.
 * @slot footer - Content for the page footer (typically dark themed).
 *
 * @cssproperty --forge-landing-page-layout-content-width - Maximum width of the content area when `size` is `normal`. Defaults to `1040px`.
 * @cssproperty --forge-landing-page-layout-content-width-wide - Maximum width of the content area when `size` is `wide`. Defaults to `1280px`.
 * @cssproperty --forge-landing-page-layout-body-padding - Padding around the body content area. Defaults to `24px`.
 * @cssproperty --forge-landing-page-layout-body-padding-mobile - Padding around the body on mobile screens. Defaults to `8px`.
 * @cssproperty --forge-landing-page-layout-footer-padding - Inline padding of the footer. Defaults to `70px`.
 * @cssproperty --forge-landing-page-layout-root-height - Height of the root container. Defaults to `100%`.
 * @cssproperty --forge-landing-page-layout-actions-gap - Gap between action items in the header on large screens. Defaults to `16px`.
 * @cssproperty --forge-landing-page-layout-actions-gap-mobile - Gap between action items in the header on mobile screens. Defaults to `24px`.
 * @cssproperty --forge-landing-page-layout-header-color - Color of the header title and secondary title text. Defaults to white so the light-on-dark header treatment holds across themes.
 * @cssproperty --forge-landing-page-layout-header-gradient-start - Start color of the header background gradient. Defaults to Forge blue-800.
 * @cssproperty --forge-landing-page-layout-header-gradient-end - End color of the header background gradient. Defaults to Forge indigo-900.
 * @cssproperty --forge-landing-page-layout-header-overlay-start - Top color of the darkening overlay layered over the header background image. Defaults to Forge black at 75% opacity.
 * @cssproperty --forge-landing-page-layout-header-overlay-end - Bottom color of the darkening overlay layered over the header background image. Defaults to Forge black at 55% opacity.
 * @cssproperty --forge-landing-page-layout-action-filled-background - Background color of a filled `on-image` action button. Defaults to white.
 * @cssproperty --forge-landing-page-layout-action-filled-color - Label color of a filled `on-image` action button. Defaults to black.
 *
 * @state empty-announcements - The `announcements` slot has no content and the header content is centered across the full width.
 * @state body-only - No content is projected into the `top` slot, so the body area sits flush against the header.
 * @state has-image - A background image is present (via `image-url-large`/`image-url-small` or the `image` slot). A darkening overlay is applied over the image to improve header text contrast.
 * @state mode-two-third - The `mode` property is `two-third` (default).
 * @state mode-equal - The `mode` property is `equal`.
 * @state mode-three - The `mode` property is `three`.
 * @state mode-single - The `mode` property is `single`.
 * @state alignment-center - The `alignment` property is `center` (default).
 * @state alignment-left - The `alignment` property is `left`.
 * @state size-normal - The `size` property is `normal` (default).
 * @state size-wide - The `size` property is `wide`.
 *
 * @csspart root - The outermost container element.
 * @csspart container - The main wrapper that holds the header and body.
 * @csspart header - The header region.
 * @csspart header-background - The header background image container.
 * @csspart header-background-picture - The `<picture>` element used to render the responsive background image.
 * @csspart header-body - The header body containing the title and announcements.
 * @csspart header-body-left - The left side of the header body (title and actions).
 * @csspart header-body-right - The right side of the header body (announcements).
 * @csspart header-welcome - The welcome title container.
 * @csspart header-actions - The container that holds the action slot.
 * @csspart body - The main body container.
 * @csspart body-top - The top area of the body.
 * @csspart body-left - The left column of the body.
 * @csspart body-center - The center column of the body.
 * @csspart body-right - The right column of the body.
 * @csspart body-footer - The footer of the body.
 * @csspart footer - The page footer region.
 */
export class LandingPageLayoutComponent extends BaseLitElement implements ILandingPageLayoutComponent {
  /** @deprecated Used for compatibility with legacy Forge @customElement decorator. */
  public static [CUSTOM_ELEMENT_NAME_PROPERTY] = LANDING_PAGE_LAYOUT_TAG_NAME;

  public static styles = unsafeCSS(styles);

  /** Controls the body column layout: `two-third` (default), `equal`, `three`, or `single`. */
  @property({ type: String })
  public mode: LandingPageLayoutMode = 'two-third';

  /** Controls the horizontal alignment of the header content: `center` (default) or `left`. */
  @property({ type: String })
  public alignment: LandingPageLayoutAlignment = 'center';

  /** Controls the maximum width of the content area: `normal` (default) or `wide`. */
  @property({ type: String })
  public size: LandingPageLayoutSize = 'normal';

  /** URL of the background image to use on large screens (769px and wider). */
  @property({ type: String, attribute: 'image-url-large' })
  public imageUrlLarge = '';

  /** URL of the background image to use on small screens (768px and narrower). */
  @property({ type: String, attribute: 'image-url-small' })
  public imageUrlSmall = '';

  @queryAssignedNodes({ slot: 'top', flatten: true })
  private readonly _topNodes!: Node[];

  @queryAssignedNodes({ slot: 'announcements', flatten: true })
  private readonly _announcementsNodes!: Node[];

  @queryAssignedNodes({ slot: 'image', flatten: true })
  private readonly _imageNodes!: Node[];

  readonly #internals: ElementInternals;

  constructor() {
    super();
    this.#internals = this.attachInternals();
  }

  public override connectedCallback(): void {
    super.connectedCallback();
    this.#assignImageSlot();
  }

  public override firstUpdated(changedProperties: PropertyValues<this>): void {
    super.firstUpdated(changedProperties);
    this.#updateSlotStates();
  }

  public override willUpdate(changedProperties: PropertyValues<this>): void {
    if (changedProperties.has('mode')) {
      this.#updateModeState();
    }
    if (changedProperties.has('alignment')) {
      this.#updateAlignmentState();
    }
    if (changedProperties.has('size')) {
      this.#updateSizeState();
    }
    if (changedProperties.has('imageUrlLarge') || changedProperties.has('imageUrlSmall')) {
      this.#updateHasImageState();
    }
  }

  public override render(): TemplateResult {
    return html`
      <div class="root" part="root">
        <div class="container" part="container">
          <div class="header" part="header">
            <div class="header-background" aria-hidden="true" part="header-background">
              <slot name="image" @slotchange=${this.#handleSlotChange}>${this.#pictureTemplate}</slot>
            </div>
            <div class="header-body" part="header-body">
              <div class="header-body-left" part="header-body-left">
                <div class="header-welcome" part="header-welcome">
                  <slot name="secondary-title"></slot>
                  <slot name="main-title"></slot>
                </div>
                <div class="header-actions" part="header-actions">
                  <slot name="action"></slot>
                </div>
              </div>
              <div class="header-body-right" part="header-body-right">
                <slot name="announcements" @slotchange=${this.#handleSlotChange}></slot>
              </div>
            </div>
          </div>
          <div class="body" part="body">
            <div class="body-top" part="body-top">
              <slot name="top" @slotchange=${this.#handleSlotChange}></slot>
            </div>
            <div class="body-left" part="body-left">
              <slot name="left"></slot>
            </div>
            <div class="body-center" part="body-center">
              <slot name="center"></slot>
            </div>
            <div class="body-right" part="body-right">
              <slot name="right"></slot>
            </div>
            <div class="body-footer" part="body-footer">
              <slot name="body-footer"></slot>
            </div>
          </div>
        </div>
        <div class="footer" part="footer">
          <slot name="footer"></slot>
        </div>
        <slot class="unassigned" @slotchange=${this.#assignImageSlot}></slot>
      </div>
    `;
  }

  get #pictureTemplate(): TemplateResult | typeof nothing {
    if (!this.imageUrlLarge && !this.imageUrlSmall) {
      return nothing;
    }
    return html`
      <picture class="header-background-picture" part="header-background-picture">
        ${this.imageUrlSmall ? html`<source srcset=${this.imageUrlSmall} media=${LANDING_PAGE_LAYOUT_CONSTANTS.media.SMALL} />` : nothing}
        ${this.imageUrlLarge ? html`<source srcset=${this.imageUrlLarge} media=${LANDING_PAGE_LAYOUT_CONSTANTS.media.LARGE} />` : nothing}
        <img src=${this.imageUrlLarge || this.imageUrlSmall} alt="" />
      </picture>
    `;
  }

  #updateModeState(): void {
    toggleState(this.#internals, 'mode-two-third', this.mode === 'two-third');
    toggleState(this.#internals, 'mode-equal', this.mode === 'equal');
    toggleState(this.#internals, 'mode-three', this.mode === 'three');
    toggleState(this.#internals, 'mode-single', this.mode === 'single');
  }

  #updateAlignmentState(): void {
    toggleState(this.#internals, 'alignment-left', this.alignment === 'left');
    toggleState(this.#internals, 'alignment-center', this.alignment === 'center');
  }

  #updateSizeState(): void {
    toggleState(this.#internals, 'size-wide', this.size === 'wide');
    toggleState(this.#internals, 'size-normal', this.size === 'normal');
  }

  #updateHasImageState(): void {
    const hasImage = !!this.imageUrlLarge || !!this.imageUrlSmall || (this._imageNodes?.length ?? 0) > 0;
    toggleState(this.#internals, 'has-image', hasImage);
  }

  #assignImageSlot = (): void => {
    this.querySelector<HTMLImageElement>(':scope > img:not([slot])')?.setAttribute('slot', 'image');
  };

  #handleSlotChange = (evt: Event): void => {
    const { name } = evt.target as HTMLSlotElement;
    if (SLOT_STATE_SLOTS.includes(name)) {
      this.#updateSlotStates();
    }
  };

  #updateSlotStates(): void {
    toggleState(this.#internals, 'empty-announcements', this._announcementsNodes.length === 0);
    toggleState(this.#internals, 'body-only', this._topNodes.length === 0);
    this.#updateHasImageState();
  }
}

tryDefine(LANDING_PAGE_LAYOUT_TAG_NAME, LandingPageLayoutComponent);
