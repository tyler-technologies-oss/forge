import { customElement, attachShadowTemplate, coreProperty, coerceBoolean } from '@tylertech/forge-core';
import { BaseComponent, IBaseComponent } from '../../core/base/base-component.js';
import { ListAdapter } from './list-adapter.js';
import { ListCore } from './list-core.js';
import { LIST_CONSTANTS } from './list-constants.js';
import { ListItemComponent } from '../list-item/index.js';
import { setDefaultAria } from '../../constants.js';
import { WithElementInternals } from '../../core/mixins/internals/with-element-internals.js';
import { WithDefaultAria } from '../../core/mixins/internals/with-default-aria.js';

import template from './list.html';
import styles from './list.scss';

export interface IListProperties<T = unknown> {
  dense: boolean;
  indented: boolean;
  selectedValue: T;
  twoLine: boolean;
  threeLine: boolean;
  wrap: boolean;
  noninteractive: boolean;
  multicolumn: boolean;
}

export interface IListComponent<T = unknown> extends IListProperties<T>, IBaseComponent {}

declare global {
  interface HTMLElementTagNameMap {
    'forge-list': IListComponent;
  }
}

/**
 * @tag forge-list
 * @category data
 *
 * @summary Lists are vertically oriented groups of related content that allow users to select or view one or more items from a set.
 *
 * @csspart root - The component's root container element.
 *
 * @slot - The default/unnamed slot for child list items.
 *
 * @cssproperty --forge-list-container-color - The background color of the list surface.
 * @cssproperty --forge-list-spacing - The spacing between the list items.
 * @cssproperty --forge-list-column-width - The minimum width of each column when the list is in multicolumn mode.
 * @cssproperty --forge-list-column-spacing - The spacing between columns when the list is in multicolumn mode.
 *
 * @property {boolean} [dense=false] - Whether the list has all dense items or not.
 * @property {boolean} [indented=false] - Whether the list items within this list are indented. Default is false.
 * @property {unknown | unknown[]} selectedValue - The selected list item value(s).
 * @property {boolean} [twoLine=false] - Whether the list has all two-line items or not.
 * @property {boolean} [threeLine=false] - Whether the list has all three-line items or not.
 * @property {boolean} [wrap=false] - Whether the list has all items that wrap their text or not.
 * @property {boolean} [noninteractive=false] - Controls whether the list items will automatically attach themselves to interactive slotted elements or not.
 * @property {boolean} [multicolumn=false] - Whether the list displays items in multiple columns using a responsive grid layout.
 *
 * @attribute {boolean} [dense=false] - Whether the list has all dense items or not.
 * @attribute {string} selected-value - The selected list item value(s).
 * @attribute {boolean} [indented=false] - Whether the list items within this list are indented. Default is false.
 * @attribute {boolean} [two-line=false] - Whether the list has all two-line items or not.
 * @attribute {boolean} [three-line=false] - Whether the list has all three-line items or not.
 * @attribute {boolean} [wrap=false] - Whether the list has all items that wrap their text or not.
 * @attribute {boolean} [navlist=false] - Controls whether the list is styled a navigation list or not.
 * @attribute {boolean} [noninteractive=false] - Controls whether the list items will automatically attach themselves to interactive slotted elements or not.
 * @attribute {boolean} [multicolumn=false] - Whether the list displays items in multiple columns using a responsive grid layout.
 *
 * @cssclass forge-list - The list container element.
 * @cssclass forge-list--dense - Applies a dense style to the list items.
 * @cssclass forge-list--navlist - Applies a navigation style to the list items. Use this when placed in a drawer or other side-navigation.
 * @cssclass forge-list--two-line - Applies a two-line style to the list items.
 * @cssclass forge-list--three-line - Applies a three-line style to the list items.
 * @cssclass forge-list--indented - Indents the list items.
 * @cssclass forge-list--wrap - Wraps the text of the list items.
 * @cssclass forge-list--disabled - Applies a disabled style to the list items.
 * @cssclass forge-list--multicolumn - Applies a responsive multi-column grid layout to the list.
 */
@customElement({
  name: LIST_CONSTANTS.elementName,
  dependencies: [ListItemComponent]
})
export class ListComponent extends WithElementInternals(WithDefaultAria(BaseComponent)) implements IListComponent {
  public static get observedAttributes(): string[] {
    return Object.values(LIST_CONSTANTS.observedAttributes);
  }

  private _core: ListCore;

  constructor() {
    super();
    attachShadowTemplate(this, template, styles);
    this._core = new ListCore(new ListAdapter(this));
  }

  public connectedCallback(): void {
    this[setDefaultAria]({ role: 'list' }, { setAttribute: !this.hasAttribute('role') });
    this._core.initialize();
  }

  public attributeChangedCallback(name: string, oldValue: string, newValue: string): void {
    switch (name) {
      case LIST_CONSTANTS.attributes.DENSE:
        this.dense = coerceBoolean(newValue);
        break;
      case LIST_CONSTANTS.attributes.INDENTED:
        this.indented = coerceBoolean(newValue);
        break;
      case LIST_CONSTANTS.attributes.SELECTED_VALUE:
        this.selectedValue = newValue;
        break;
      case LIST_CONSTANTS.attributes.TWO_LINE:
        this.twoLine = coerceBoolean(newValue);
        break;
      case LIST_CONSTANTS.attributes.THREE_LINE:
        this.threeLine = coerceBoolean(newValue);
        break;
      case LIST_CONSTANTS.attributes.WRAP:
        this.wrap = coerceBoolean(newValue);
        break;
      case LIST_CONSTANTS.attributes.NONINTERACTIVE:
        this.noninteractive = coerceBoolean(newValue);
        break;
      case LIST_CONSTANTS.attributes.MULTICOLUMN:
        this.multicolumn = coerceBoolean(newValue);
        break;
    }
  }

  @coreProperty()
  declare public dense: boolean;

  @coreProperty()
  declare public indented: boolean;

  @coreProperty()
  declare public selectedValue: any;

  @coreProperty()
  declare public twoLine: boolean;

  @coreProperty()
  declare public threeLine: boolean;

  @coreProperty()
  declare public wrap: boolean;

  @coreProperty()
  declare public noninteractive: boolean;

  @coreProperty()
  declare public multicolumn: boolean;
}
