import { consume } from '@lit/context';
import { tryDefine } from '@tylertech/forge-core';
import { tylIconCheckBox, tylIconCheckBoxOutlineBlank, tylIconDragHorizontal, tylIconIndeterminateCheckBox } from '@tylertech/tyler-icons';
import { LitElement, PropertyValues, TemplateResult, html, nothing, unsafeCSS } from 'lit';
import { property, query, queryAssignedNodes, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { styleMap } from 'lit/directives/style-map.js';
import { setDefaultAria } from '../../core/utils/a11y-utils.js';
import { prefersReducedMotion } from '../../core/utils/feature-detection.js';
import { hideWhenEmpty } from '../../core/utils/lit-utils.js';
import { toggleState } from '../../core/utils/utils.js';
import { IconRegistry } from '../../icon/index.js';
import { ITreeContext, TREE_CONTEXT } from '../tree/index.js';
import { getLevel, indeterminate } from '../tree-utils.js';

import '../../icon/index.js';
import '../../open-icon/index.js';

import styles from './tree-item.scss';

const REORDER_KEY_SHORTCUTS = 'Alt+ArrowUp Alt+ArrowDown';

export type TreeItemCheckboxIcon = 'check_box_outline_blank' | 'check_box' | 'indeterminate_check_box';
const TREE_ITEM_ANIMATING_CLASS = 'animating';

export type TreeItemUpdateReason = 'added' | 'deselected' | 'opened' | 'removed' | 'selected';

/**
 * @tag forge-tree-item
 *
 * @dependency forge-circular-progress
 * @dependency forge-icon
 * @dependency forge-open-icon
 *
 * @event {CustomEvent<unknown>} forge-tree-item-select - Dispatched when the user selects a tree item.
 * @event {CustomEvent<void>} forge-tree-item-open - Dispatched when the user opens a tree item.
 * @event {CustomEvent<void>} forge-tree-item-close - Dispatched when the user closes a tree item.
 *
 * @csspart drag-handle - The drag handle icon shown when the tree is reorderable.
 *
 * @cssproperty --forge-tree-item-dense-font-size - The font size of the item header when the tree is dense.
 * @cssproperty --forge-tree-item-dense-icon-size - The size of the icons and open icon when the tree is dense.
 * @cssproperty --forge-tree-item-dense-min-block-size - The minimum block size of the item header when the tree is dense.
 * @cssproperty --forge-tree-item-drag-handle-color - The color of the drag handle icon.
 * @cssproperty --forge-tree-item-drop-indicator-color - The color of the line shown where a dragged item will be dropped.
 * @cssproperty --forge-tree-item-drop-indicator-size - The thickness of the drop indicator line.
 * @cssproperty --forge-tree-item-expand-duration - The duration of the children opening and closing, and of the default expand icon turning. Keyboard opening and closing doesn't animate.
 * @cssproperty --forge-tree-item-expand-easing - The easing of the children opening and closing.
 */
export class TreeItemComponent extends LitElement {
  public static styles = unsafeCSS(styles);

  static {
    // Oxc drops symbol keys on decorated class fields, so this can't use the `@property` decorator
    this.createProperty(indeterminate, { attribute: false });
  }

  /**
   * The value of the tree item.
   * @default undefined
   * @attribute
   */
  @property() public value: unknown;

  /**
   * Whether the tree item is selected.
   * @default false
   * @attribute
   */
  @property({ type: Boolean }) public selected = false;

  /**
   * Whether the tree item is expanded.
   * @default false
   * @attribute
   */
  @property({ type: Boolean }) public open = false;

  /**
   * Whether the tree item supports lazy loading.
   * @default false
   * @attribute
   */
  @property({ type: Boolean }) public lazy = false;

  /**
   * Whether the tree item is disabled.
   * @default false
   * @attribute
   */
  @property({ type: Boolean }) public disabled = false;

  /**
   * Whether opening the tree item is disabled.
   * @default false
   * @attribute
   */
  @property({ type: Boolean, attribute: 'open-disabled' }) public openDisabled = false;

  /**
   * Whether the selected value is indeterminate. This is a symbol property to avoid being set from
   * outside the library.
   * @ignore
   * @default false
   */
  public [indeterminate] = false;

  /**
   * The depth of the tree item within the tree's hierarchy.
   */
  public get level(): number {
    return this._level;
  }

  /**
   * Whether the tree item has no child items.
   */
  public get leaf(): boolean {
    return !this._children.length && !this.lazy;
  }

  /**
   * Whether the selected value is indeterminate.
   */
  public get indeterminate(): boolean {
    return this[indeterminate];
  }

  @state() @consume({ context: TREE_CONTEXT, subscribe: true }) private _treeContext?: ITreeContext;

  @state() private _level = 0;
  @state() private _leaf = true;
  @state() private _loading = false;
  @state() private _hasSlottedExpandIcon = false;
  @state() private _hasSlottedCollapseIcon = false;
  @state() private _checkboxIcon: TreeItemCheckboxIcon = 'check_box_outline_blank';

  @queryAssignedNodes({ slot: 'children', flatten: true }) private _children!: NodeListOf<HTMLElement>;
  @query('.children') private _childrenElement?: HTMLElement;

  private _childrenAnimationId = 0;

  private _internals: ElementInternals;

  // This is used to avoid dispatching a deselected update event when the tree item is first rendered.
  private _hasBeenSelected = false;

  constructor() {
    super();
    this._internals = this.attachInternals();
    IconRegistry.define([tylIconCheckBox, tylIconCheckBoxOutlineBlank, tylIconDragHorizontal, tylIconIndeterminateCheckBox]);
  }

  public connectedCallback(): void {
    super.connectedCallback();
    setDefaultAria(this, this._internals, { role: 'treeitem' });
    this.tabIndex = -1;
    this._level = getLevel(this);
    this._slotInParent();
    this._detectChildren();
    this._dispatchUpdate('added');
  }

  public disconnectedCallback(): void {
    super.disconnectedCallback();
    this._dispatchUpdate('removed');
  }

  public willUpdate(changedProperties: PropertyValues<this>): void {
    changedProperties.forEach((_, prop) => {
      switch (prop) {
        case 'selected':
          this._setSelected();
          this._checkboxIcon = this.indeterminate ? 'indeterminate_check_box' : this.selected ? 'check_box' : 'check_box_outline_blank';
          break;
        case indeterminate:
          toggleState(this._internals, 'indeterminate', this.indeterminate);
          this._checkboxIcon = this.indeterminate ? 'indeterminate_check_box' : this.selected ? 'check_box' : 'check_box_outline_blank';
          break;
        case 'open':
          this._setOpen();
          break;
        case 'lazy':
          this._loading = this.lazy;
          this._detectChildren();
          this._setOpen();
          break;
        case 'loading':
          this._setLoading();
          break;
        case 'disabled':
          this._setDisabled();
          break;
        case 'openDisabled':
          this._setOpenDisabled();
          break;
      }
    });

    // Keep track of changed properties within the tree's context object.
    const contextKey: any = '_treeContext';
    const modeChanged = changedProperties.has(contextKey) && changedProperties.get(contextKey)?.mode !== this._treeContext?.mode;
    const rootDisabledChanged = changedProperties.has(contextKey) && changedProperties.get(contextKey)?.disabled !== this._treeContext?.disabled;
    const rootExpandIconChanged = changedProperties.has(contextKey) && changedProperties.get(contextKey)?.expandIcon !== this._treeContext?.expandIcon;
    const rootCollapseIconChanged = changedProperties.has(contextKey) && changedProperties.get(contextKey)?.collapseIcon !== this._treeContext?.collapseIcon;
    const rootReorderableChanged = changedProperties.has(contextKey) && !!changedProperties.get(contextKey)?.reorderable !== !!this._treeContext?.reorderable;

    if (rootReorderableChanged) {
      this._setKeyShortcuts();
    }
    if (modeChanged) {
      this._setDisabled();
      this._setMode();
      this._setOpen();
    }
    if (rootExpandIconChanged) {
      this._setIconFromContext('expand');
    }
    if (rootCollapseIconChanged) {
      this._setIconFromContext('collapse');
    }
    if (rootDisabledChanged) {
      this._setDisabled();
    }
  }

  public render(): TemplateResult {
    // An item can individually disabled or inherit the disabled state from the tree.
    const disabled = this.disabled || !!this._treeContext?.disabled;

    // An item is interactive if a click anywhere in the header can select or open it. Interactive
    // items show a pointer cursor.
    const interactive = !this._treeContext
      ? false
      : this._treeContext.mode === 'off'
        ? !this._leaf && !this.openDisabled
        : this._treeContext.mode === 'leaf'
          ? (this._leaf && !disabled) || (!this._leaf && !this.openDisabled)
          : !disabled;

    // The header state layer is removed when the item is not interactive.
    const hideHeaderStateLayer = !interactive;

    return html`
      <div
        part="root"
        class=${classMap({ 'forge-tree-item': true, interactive, disabled, dense: !!this._treeContext?.dense, 'open-disabled': this.openDisabled })}
        style=${styleMap({ '--_tree-item-level': this.level })}>
        <div part="header" class="header">
          ${!this._leaf ? this._expandIconTemplate() : html`<span class="leaf-spacer"></span>`}
          ${this._treeContext?.mode === 'multiple'
            ? html`<forge-icon id="checkbox" class="checkbox" part="checkbox" .name="${this._checkboxIcon}"></forge-icon>`
            : nothing}
          ${this._treeContext?.reorderable
            ? html`<forge-icon
                class="drag-handle"
                part="drag-handle"
                name="drag_horizontal"
                aria-hidden="true"
                draggable=${disabled ? 'false' : 'true'}></forge-icon>`
            : nothing}
          <div class="start" ${hideWhenEmpty()}>
            <slot name="start"></slot>
          </div>
          <div class="content" part="content">
            <slot></slot>
          </div>
          <div class="end" ${hideWhenEmpty()}>
            <slot name="end"></slot>
          </div>
          ${hideHeaderStateLayer ? nothing : html`<forge-state-layer></forge-state-layer>`}
          <forge-focus-indicator target=":host" focus-mode="focus" inward></forge-focus-indicator>
        </div>
        <div role="group" class="children" part="children">
          <div class="children-content">
            <div class="children-header" part="children-header">
              <slot name="children-header"></slot>
            </div>
            <slot name="children" @slotchange="${this._detectChildren}"></slot>
            <div class="children-footer" part="children-footer">
              <slot name="children-footer"></slot>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private _expandIconTemplate(): TemplateResult {
    // When an item is not interactive the expand icon may still be enabled and should show its
    // own state layer.
    const showStateLayer =
      this._treeContext &&
      this._treeContext.mode !== 'leaf' &&
      this._treeContext.mode !== 'off' &&
      (this.disabled || this._treeContext.disabled) &&
      !this.openDisabled;

    if (this._loading) {
      return html`
        <span part="expand-icon" class="expand-icon" aria-hidden="true">
          <forge-circular-progress class="loading" part="loading-indicator"></forge-circular-progress>
        </span>
      `;
    }

    // The default expand icon is shown when no custom expand or collapse icons are provided.
    const showDefaultIcon = !this._hasSlottedExpandIcon && !this._hasSlottedCollapseIcon;

    return html`
      <span
        part="expand-icon"
        class=${classMap({
          'expand-icon': true,
          'has-custom-expand-icon': this._hasSlottedExpandIcon,
          'has-custom-collapse-icon': this._hasSlottedCollapseIcon
        })}
        aria-hidden="true"
        @slotchange="${this._detectSlottedExpandOrCollapseIcon}">
        ${showDefaultIcon
          ? html`<forge-open-icon class="default-expand-icon" orientation="horizontal" rotation="half" .open="${this.open}"></forge-open-icon>`
          : nothing}
        <slot name="expand-icon">
          <slot name="context-expand-icon"></slot>
        </slot>
        <slot name="collapse-icon">
          <slot name="context-collapse-icon"></slot>
        </slot>
        ${showStateLayer ? html`<forge-state-layer></forge-state-layer>` : nothing}
      </span>
    `;
  }

  private _slotInParent(): void {
    const parent = this.parentElement;
    if (parent?.tagName.toLowerCase() === 'forge-tree-item') {
      this.slot = 'children';
    } else if (this.slot === 'children') {
      this.removeAttribute('slot');
    }
  }

  private _detectChildren(): void {
    this._leaf = this.leaf;
    this._setOpen();
    toggleState(this._internals, 'leaf', this._leaf);
  }

  private _detectSlottedExpandOrCollapseIcon(evt: Event): void {
    const slot = evt.target as HTMLSlotElement;
    const assignedElements = slot.assignedElements();

    if (slot.name === 'expand-icon' || slot.name === 'context-expand-icon') {
      this._hasSlottedExpandIcon = !!assignedElements.length;
    } else if (slot.name === 'collapse-icon' || slot.name === 'context-collapse-icon') {
      this._hasSlottedCollapseIcon = !!assignedElements.length;
    }
  }

  private _setIconFromContext(icon: 'expand' | 'collapse'): void {
    if (!this._treeContext) {
      return;
    }

    // Remove any old icons in this slot
    const oldIcons = Array.from(this.children).filter(el => el.slot === `context-${icon}-icon`);
    oldIcons.forEach(i => i.remove());

    // Add the new icon if it exists
    const newIcon = this._treeContext[`${icon}Icon`];
    if (newIcon) {
      this.append(newIcon.cloneNode(true));
    }
  }

  private _setDisabled(): void {
    const disabled = this.disabled || !!this._treeContext?.disabled;
    setDefaultAria(this, this._internals, { ariaDisabled: disabled ? 'true' : 'false' });
    toggleState(this._internals, 'disabled', disabled);
    this._setKeyShortcuts();
  }

  private _setKeyShortcuts(): void {
    const reorderable = !!this._treeContext?.reorderable && !this.disabled && !this._treeContext?.disabled;
    setDefaultAria(this, this._internals, { ariaKeyShortcuts: reorderable ? REORDER_KEY_SHORTCUTS : null });
  }

  private _setLoading(): void {
    setDefaultAria(this, this._internals, { ariaBusy: this._loading ? 'true' : 'false' });
  }

  private _setMode(): void {
    setDefaultAria(this, this._internals, {
      ariaSelected: !this._treeContext || this._treeContext.mode === 'off' ? null : this.selected ? 'true' : 'false'
    });
  }

  private _setOpen(): void {
    setDefaultAria(this, this._internals, {
      ariaExpanded: this.leaf || this.openDisabled ? null : this.open ? 'true' : 'false'
    });
    const isOpen = !this.leaf && this.open;
    const animate = isOpen !== this._internals.states.has('open') && this._canAnimateChildren();
    if (animate) {
      this._startChildrenAnimation();
    }
    toggleState(this._internals, 'open', isOpen);
    if (animate) {
      this._finishChildrenAnimation();
    }
    if (this.open) {
      this._dispatchUpdate('opened');
    }
  }

  /**
   * Children animate when opened or closed by pointer or from code, but not from the keyboard (when the item
   * has visible focus), on the first render, or when the user prefers reduced motion.
   */
  private _canAnimateChildren(): boolean {
    return this.hasUpdated && !!this._childrenElement && !this.matches(':focus-visible') && !prefersReducedMotion();
  }

  private _startChildrenAnimation(): void {
    this._childrenAnimationId++;
    this._childrenElement?.classList.add(TREE_ITEM_ANIMATING_CLASS);
    // Lay out the starting size before the open state changes, so the change transitions from it
    this._childrenElement?.getBoundingClientRect();
  }

  private async _finishChildrenAnimation(): Promise<void> {
    const element = this._childrenElement;
    if (!element) {
      return;
    }
    const animationId = this._childrenAnimationId;
    const transitions = element.getAnimations().filter(animation => animation instanceof CSSTransition);
    await Promise.allSettled(transitions.map(transition => transition.finished));
    if (animationId === this._childrenAnimationId) {
      element.classList.remove(TREE_ITEM_ANIMATING_CLASS);
    }
  }

  private _setOpenDisabled(): void {
    setDefaultAria(this, this._internals, { ariaExpanded: this.leaf || this.openDisabled ? null : this.open ? 'true' : 'false' });
  }

  private _setSelected(): void {
    if (!this._hasBeenSelected && this.selected) {
      this._hasBeenSelected = true;
    }
    setDefaultAria(this, this._internals, { ariaSelected: !this._treeContext || this._treeContext.mode === 'off' ? null : this.selected ? 'true' : 'false' });
    toggleState(this._internals, 'selected', this.selected);
    if (this._hasBeenSelected) {
      this._dispatchUpdate(this.selected ? 'selected' : 'deselected');
    }
  }

  private _dispatchUpdate(reason: TreeItemUpdateReason): void {
    this.dispatchEvent(new CustomEvent('forge-tree-item-update', { bubbles: true, detail: { reason } }));
  }
}

tryDefine('forge-tree-item', TreeItemComponent);

declare global {
  interface HTMLElementTagNameMap {
    'forge-tree-item': TreeItemComponent;
  }
}
