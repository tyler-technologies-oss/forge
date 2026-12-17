import { attachShadowTemplate, coerceBoolean, coerceNumber, customElement, coreProperty } from '@tylertech/forge-core';
import { PopoverAdapter } from './popover-adapter.js';
import {
  IPopoverToggleEventData,
  PopoverAnimationType,
  PopoverPreset,
  PopoverTriggerType,
  POPOVER_CONSTANTS,
  PopoverAnchorAccessibility
} from './popover-constants.js';
import { IPopoverCore, PopoverCore } from './popover-core.js';
import { OverlayComponent, OVERLAY_CONSTANTS } from '../overlay/index.js';
import { IOverlayAware, OverlayAware } from '../overlay/base/overlay-aware.js';
import { coerceStringToArray } from '../core/utils/utils.js';
import { IDismissible, tryDismiss, IDismissibleStackState } from '../core/utils/dismissible-stack.js';

import template from './popover.html';
import styles from './popover.scss';

export interface IPopoverProperties extends IOverlayAware, IDismissible {
  arrow: boolean;
  animationType: PopoverAnimationType;
  triggerType: PopoverTriggerType | PopoverTriggerType[];
  longpressDelay: number;
  persistentHover: boolean;
  hoverDelay: number;
  hoverDismissDelay: number;
  preset: PopoverPreset;
  distinct: string | null;
  anchorAccessibility: PopoverAnchorAccessibility;
}

export interface IPopoverComponent extends IPopoverProperties {
  hideAsync(): Promise<void>;
}

declare global {
  interface HTMLElementTagNameMap {
    'forge-popover': IPopoverComponent;
  }

  interface HTMLElementEventMap {
    'forge-popover-beforetoggle': CustomEvent<IPopoverToggleEventData>;
    'forge-popover-toggle': CustomEvent<IPopoverToggleEventData>;
  }
}

/**
 * @tag forge-popover
 *
 * @summary Popovers are used to show content in an element that is rendered above all other content on the page. Use popovers to display additional information or actions related to a specific element. Popovers are typically triggered by user interaction, such as clicking a button or hovering over an element.
 *
 * @dependency forge-overlay
 *
 * @property {boolean} [arrow=false] - Whether or not the popover should render an arrow.
 * @property {PopoverAnimationType} [animationType="zoom"] - The animation type to use for the popover. Valid values are `'none'`, `'fade'`, `'slide'`, and `'zoom'` (default).
 * @property {PopoverTriggerType | PopoverTriggerType[]} [triggerType="click"] - The trigger type(s) to use for the popover. Valid values are `'click'` (default), `'hover'`, `'focus'`, and `'longpress'`. Multiple can be specified.
 * @property {number} [longpressDelay=500] - The delay in milliseconds before a longpress event is detected.
 * @property {boolean} [persistentHover=false] - Whether or not the popover should remain open when the user hovers outside the popover.
 * @property {number} [hoverDismissDelay=500] - The delay in milliseconds before the popover is dismissed when the user hovers outside of the popover.
 * @property {number} [hoverDelay=0] - The delay in milliseconds before the popover is shown.
 * @property {PopoverPreset} [preset="popover"] - The preset to use for the popover.
 * @property {string | null} [distinct=null] - Enforces that this popover should be the only one open with the same unique value.
 * @property {PopoverAnchorAccessibility} [anchorAccessibility="auto"] - Controls whether the popover manages accessibility attributes on the anchor element.
 *
 * @globalconfig placement
 * @globalconfig animationType
 * @globalconfig positionStrategy
 * @globalconfig shift
 * @globalconfig hide
 * @globalconfig flip
 * @globalconfig boundaryElement
 * @globalconfig fallbackPlacements
 * @globalconfig persistent
 * @globalconfig arrow
 *
 * @attribute {boolean} [arrow=false] - Whether or not the popover should render an arrow.
 * @attribute {PopoverAnimationType} [animation-type="zoom"] - The animation type to use for the popover. Valid values are `'none'`, `'fade'`, `'slide'`, and `'zoom'` (default).
 * @attribute {string} [trigger-type="click"] - The trigger type(s) to use for the popover. Valid values are `'click'` (default), `'hover'`, `'focus'`, and `'longpress'`. Multiple can be specified.
 * @attribute {number} [longpress-delay=500] - The delay in milliseconds before a longpress event is detected.
 * @attribute {boolean} [persistent-hover=false] - Whether or not the popover should remain open when the user hovers outside the popover.
 * @attribute {number} [hover-dismiss-delay=500] - The delay in milliseconds before the popover is dismissed when the user hovers outside of the popover.
 * @attribute {number} [hover-delay=0] - The delay in milliseconds before the popover is shown.
 * @attribute {PopoverPreset} [preset="popover"] - The preset to use for the popover.
 * @attribute {string | null} [distinct=null] - Enforces that this popover should be the only one open with the same unique value.
 * @attribute {PopoverAnchorAccessibility} [anchor-accessibility="auto"] - Controls whether the popover manages accessibility attributes on the anchor element.
 *
 * @event {CustomEvent<IPopoverToggleEventData>} forge-popover-beforetoggle - Dispatches before the popover is toggled, and is cancelable.
 * @event {CustomEvent<IPopoverToggleEventData>} forge-popover-toggle - Dispatches after the popover is toggled.
 *
 * @cssproperty --forge-popover-background - The background color of the popover surface.
 * @cssproperty --forge-popover-border-radius - The border radius of the popover surface.
 * @cssproperty --forge-popover-box-shadow - The box shadow of the popover surface.
 * @cssproperty --forge-popover-ring-width - The width of the ring drawn outside the popover surface.
 * @cssproperty --forge-popover-ring-color - The color of the ring drawn outside the popover surface.
 * @cssproperty --forge-popover-border-width - The border width of the popover surface.
 * @cssproperty --forge-popover-border-style - The border style of the popover surface.
 * @cssproperty --forge-popover-border-color - The border color of the popover surface.
 * @cssproperty --forge-popover-width - The width of the popover surface. Defaults to `auto`.
 * @cssproperty --forge-popover-height - The height of the popover surface. Defaults to `auto`.
 * @cssproperty --forge-popover-min-width - The minimum width of the popover surface. Defaults to `none`.
 * @cssproperty --forge-popover-max-width - The maximum width of the popover surface. Defaults to `none`.
 * @cssproperty --forge-popover-min-height - The minimum height of the popover surface. Defaults to `none`.
 * @cssproperty --forge-popover-max-height - The maximum height of the popover surface. Defaults to `none`.
 * @cssproperty --forge-popover-arrow-size - The size of the arrow.
 * @cssproperty --forge-popover-arrow-height - The height of the arrow.
 * @cssproperty --forge-popover-arrow-width - The width of the arrow.
 * @cssproperty --forge-popover-arrow-background-color - The background color of the arrow. Defaults to the background color of the popover surface.
 * @cssproperty --forge-popover-arrow-top-rotation - The rotation of the arrow when the popover is placed on the top.
 * @cssproperty --forge-popover-arrow-right-rotation - The rotation of the arrow when the popover is placed on the right.
 * @cssproperty --forge-popover-arrow-bottom-rotation - The rotation of the arrow when the popover is placed on the bottom.
 * @cssproperty --forge-popover-arrow-left-rotation - The rotation of the arrow when the popover is placed on the left.
 * @cssproperty --forge-popover-arrow-border-width - The border width of the popover surface and arrow when an arrow is applied.
 * @cssproperty --forge-popover-arrow-ring-width - The ring width of the popover surface and arrow when an arrow is applied. Defaults to the ring width.
 * @cssproperty --forge-popover-arrow-clip-path - The clip path to use for the arrow element.
 * @cssproperty --forge-popover-animation-enter-duration - The duration of every enter animation, unless a type-specific token is set.
 * @cssproperty --forge-popover-animation-enter-timing - The timing function of every enter animation, unless a type-specific token is set.
 * @cssproperty --forge-popover-animation-exit-duration - The duration of every exit animation, unless a type-specific token is set.
 * @cssproperty --forge-popover-animation-exit-timing - The timing function of every exit animation, unless a type-specific token is set.
 * @cssproperty --forge-popover-zoom-enter-duration - The duration of the zoom enter animation.
 * @cssproperty --forge-popover-zoom-enter-timing - The timing function of the zoom enter animation.
 * @cssproperty --forge-popover-zoom-exit-duration - The duration of the zoom exit animation.
 * @cssproperty --forge-popover-zoom-exit-timing - The timing function of the zoom exit animation.
 * @cssproperty --forge-popover-slide-enter-duration - The duration of the slide enter animation.
 * @cssproperty --forge-popover-slide-enter-timing - The timing function of the slide enter animation.
 * @cssproperty --forge-popover-slide-exit-duration - The duration of the slide exit animation.
 * @cssproperty --forge-popover-slide-exit-timing - The timing function of the slide exit animation.
 * @cssproperty --forge-popover-slide-offset - The distance the slide animation starts from.
 * @cssproperty --forge-popover-fade-enter-duration - The duration of the fade enter animation.
 * @cssproperty --forge-popover-fade-enter-timing - The timing function of the fade enter animation.
 * @cssproperty --forge-popover-fade-exit-duration - The duration of the fade exit animation.
 * @cssproperty --forge-popover-fade-exit-timing - The timing function of the fade exit animation.
 * @cssproperty --forge-popover-position-block-start - The `block-start` position of the popover.
 * @cssproperty --forge-popover-position-block-end - The `block-end` position of the popover.
 * @cssproperty --forge-popover-position-inline-start - The `inline-start` position of the popover.
 * @cssproperty --forge-popover-position-inline-end - The `inline-end` position of the popover.
 * @cssproperty --forge-popover-preset-dropdown-max-height - The maximum height of the popover when using `preset="dropdown"`. Defaults to `256px`.
 * @cssproperty --forge-popover-preset-dropdown-overflow - The overflow behavior of the popover when using `preset="dropdown"`. Defaults to `auto visible` (vertical scrolling only).
 *
 * @slot - The content to render inside the popover.
 *
 * @csspart overlay - The overlay root element.
 * @csspart surface - The surface container element for the slotted content.
 */
@customElement({
  name: POPOVER_CONSTANTS.elementName,
  dependencies: [OverlayComponent]
})
export class PopoverComponent extends OverlayAware<IPopoverCore> implements IPopoverComponent {
  public static get observedAttributes(): string[] {
    return [...Object.values(OVERLAY_CONSTANTS.observedAttributes), ...Object.values(POPOVER_CONSTANTS.observedAttributes)];
  }

  public [tryDismiss](state: IDismissibleStackState): boolean {
    return this._core.dispatchBeforeToggleEvent(state);
  }

  constructor() {
    super();
    attachShadowTemplate(this, template, styles);
    this._core = new PopoverCore(new PopoverAdapter(this));
  }

  public connectedCallback(): void {
    this._core.initialize();
  }

  public disconnectedCallback(): void {
    this._core.destroy();
  }

  public attributeChangedCallback(name: string, oldValue: string, newValue: string): void {
    switch (name) {
      case POPOVER_CONSTANTS.observedAttributes.ARROW:
        this.arrow = coerceBoolean(newValue);
        return;
      case POPOVER_CONSTANTS.observedAttributes.ANIMATION_TYPE:
        this.animationType = newValue as PopoverAnimationType;
        return;
      case POPOVER_CONSTANTS.observedAttributes.TRIGGER_TYPE:
        this.triggerType = newValue?.trim() ? coerceStringToArray<PopoverTriggerType>(newValue) : POPOVER_CONSTANTS.defaults.TRIGGER_TYPE;
        return;
      case POPOVER_CONSTANTS.observedAttributes.LONGPRESS_DELAY:
        this.longpressDelay = coerceNumber(newValue);
        return;
      case POPOVER_CONSTANTS.observedAttributes.PERSISTENT_HOVER:
        this.persistentHover = coerceBoolean(newValue);
        return;
      case POPOVER_CONSTANTS.observedAttributes.HOVER_DELAY:
        this.hoverDelay = coerceNumber(newValue);
        return;
      case POPOVER_CONSTANTS.observedAttributes.HOVER_DISMISS_DELAY:
        this.hoverDismissDelay = coerceNumber(newValue);
        return;
      case POPOVER_CONSTANTS.observedAttributes.PRESET:
        this.preset = newValue as PopoverPreset;
        return;
      case POPOVER_CONSTANTS.observedAttributes.DISTINCT:
        this.distinct = newValue;
        return;
      case POPOVER_CONSTANTS.observedAttributes.ANCHOR_ACCESSIBILITY:
        this.anchorAccessibility = (newValue as PopoverAnchorAccessibility) || POPOVER_CONSTANTS.defaults.ANCHOR_ACCESSIBILITY;
        return;
    }
    super.attributeChangedCallback(name, oldValue, newValue);
  }

  @coreProperty()
  declare public arrow: boolean;

  @coreProperty()
  declare public animationType: PopoverAnimationType;

  @coreProperty()
  declare public triggerType: PopoverTriggerType | PopoverTriggerType[];

  @coreProperty()
  declare public longpressDelay: number;

  @coreProperty()
  declare public persistentHover: boolean;

  @coreProperty()
  declare public hoverDelay: number;

  @coreProperty()
  declare public hoverDismissDelay: number;

  @coreProperty()
  declare public preset: PopoverPreset;

  @coreProperty()
  declare public distinct: string | null;

  @coreProperty()
  declare public anchorAccessibility: PopoverAnchorAccessibility;

  /**
   * Hides the popover, and returns a `Promise` that resolves when the hide animation is complete.
   */
  public hideAsync(): Promise<void> {
    return this._core.hideAsync();
  }
}
