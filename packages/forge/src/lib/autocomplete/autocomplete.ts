import { attachShadowTemplate, coerceBoolean, coerceNumber, customElement, ensureChild, coreProperty } from '@tylertech/forge-core';
import { tylIconArrowDropDown, tylIconCheckBox, tylIconCheckBoxOutlineBlank } from '@tylertech/tyler-icons';
import { DividerComponent } from '../divider/index.js';
import { IconComponent, IconRegistry } from '../icon/index.js';
import { LinearProgressComponent } from '../linear-progress/index.js';
import { ListComponent, ListItemComponent } from '../list/index.js';
import { IListDropdownAware, ListDropdownAware } from '../list-dropdown/list-dropdown-aware.js';
import { PopoverComponent } from '../popover/popover.js';
import { SkeletonComponent } from '../skeleton/index.js';
import { TextFieldComponent } from '../text-field/index.js';
import { AutocompleteAdapter } from './autocomplete-adapter.js';
import {
  AutocompleteEmptyStateBuilder,
  AutocompleteFilterCallback,
  AutocompleteMode,
  AutocompleteOptionBuilder,
  AutocompleteSelectedTextBuilder,
  AUTOCOMPLETE_CONSTANTS,
  IAutocompleteForceFilterOptions,
  IAutocompleteOption,
  IAutocompleteOptionGroup,
  IAutocompleteSelectEventData
} from './autocomplete-constants.js';
import { AutocompleteCore } from './autocomplete-core.js';

import template from './autocomplete.html';
import styles from './autocomplete.scss';

export interface IAutocompleteComponent extends IListDropdownAware {
  mode: `${AutocompleteMode}`;
  multiple: boolean;
  value: any;
  debounce: number;
  filterOnFocus: boolean;
  filterFocusFirst: boolean;
  selectFirstOptionOnBlur: boolean;
  allowUnmatched: boolean;
  matchKey: string | null | undefined;
  popupTarget: string;
  filterText: string;
  filter: AutocompleteFilterCallback | null | undefined;
  optionBuilder: AutocompleteOptionBuilder | null | undefined;
  selectedTextBuilder: AutocompleteSelectedTextBuilder;
  popupElement: HTMLElement | null;
  beforeValueChange: (value: any) => boolean | Promise<boolean>;
  isInitialized: boolean;
  open: boolean;
  emptyMessage: string | null | undefined;
  emptyStateBuilder: AutocompleteEmptyStateBuilder | null | undefined;
  appendOptions(options: IAutocompleteOption[] | IAutocompleteOptionGroup[]): void;
  openDropdown(): void;
  closeDropdown(): void;
  forceFilter(opts?: IAutocompleteForceFilterOptions): void;
}

declare global {
  interface HTMLElementTagNameMap {
    'forge-autocomplete': IAutocompleteComponent;
  }

  interface HTMLElementEventMap {
    'forge-autocomplete-change': CustomEvent<any>;
    'forge-autocomplete-select': CustomEvent<IAutocompleteSelectEventData>;
    'forge-autocomplete-scrolled-bottom': CustomEvent<void>;
  }
}

/**
 * @tag forge-autocomplete
 * @category forms
 *
 * @summary Autocomplete components provide real-time typeahead suggestions as users type in a text field. Use autocompletes to help users quickly find and select from a list of options, improving form usability and data accuracy.
 *
 * @event {CustomEvent<any>} forge-autocomplete-change - Fired when the value changes.
 * @event {CustomEvent<IAutocompleteSelectEventData>} forge-autocomplete-select -  Fired when an option is selected. Only applies when in "stateless" `mode`.
 * @event {CustomEvent<void>} forge-autocomplete-scrolled-bottom - Fired when the dropdown is scrolled to the bottom. Only applies when `observe-scroll` is enabled.
 */
@customElement({
  name: AUTOCOMPLETE_CONSTANTS.elementName,
  dependencies: [
    TextFieldComponent,
    PopoverComponent,
    ListComponent,
    ListItemComponent,
    DividerComponent,
    SkeletonComponent,
    LinearProgressComponent,
    IconComponent
  ]
})
export class AutocompleteComponent extends ListDropdownAware implements IAutocompleteComponent {
  public static get observedAttributes(): string[] {
    return [
      ...ListDropdownAware.observedAttributes,
      AUTOCOMPLETE_CONSTANTS.attributes.MODE,
      AUTOCOMPLETE_CONSTANTS.attributes.MULTIPLE,
      AUTOCOMPLETE_CONSTANTS.attributes.DEBOUNCE,
      AUTOCOMPLETE_CONSTANTS.attributes.FILTER_ON_FOCUS,
      AUTOCOMPLETE_CONSTANTS.attributes.FILTER_FOCUS_FIRST,
      AUTOCOMPLETE_CONSTANTS.attributes.SELECT_FIRST_OPTION_ON_BLUR,
      AUTOCOMPLETE_CONSTANTS.attributes.ALLOW_UNMATCHED,
      AUTOCOMPLETE_CONSTANTS.attributes.POPUP_TARGET,
      AUTOCOMPLETE_CONSTANTS.attributes.OPEN,
      AUTOCOMPLETE_CONSTANTS.attributes.MATCH_KEY,
      AUTOCOMPLETE_CONSTANTS.attributes.FILTER_TEXT,
      AUTOCOMPLETE_CONSTANTS.attributes.EMPTY_MESSAGE
    ];
  }

  private _core: AutocompleteCore;

  constructor() {
    super();
    IconRegistry.define([tylIconArrowDropDown, tylIconCheckBox, tylIconCheckBoxOutlineBlank]);
    attachShadowTemplate(this, template, styles);
    this._core = new AutocompleteCore(new AutocompleteAdapter(this));
  }

  public connectedCallback(): void {
    if (this.querySelector(AUTOCOMPLETE_CONSTANTS.selectors.INPUT)) {
      this._core.initialize();
    } else {
      ensureChild(this, AUTOCOMPLETE_CONSTANTS.selectors.INPUT).then(() => this._core.initialize());
    }
  }

  public disconnectedCallback(): void {
    this._core.destroy();
  }

  public attributeChangedCallback(name: string, oldValue: string, newValue: string): void {
    super.attributeChangedCallback(name, oldValue, newValue);
    switch (name) {
      case AUTOCOMPLETE_CONSTANTS.attributes.MODE:
        this.mode = newValue as AutocompleteMode;
        break;
      case AUTOCOMPLETE_CONSTANTS.attributes.MULTIPLE:
        this.multiple = coerceBoolean(newValue);
        break;
      case AUTOCOMPLETE_CONSTANTS.attributes.DEBOUNCE:
        this.debounce = coerceNumber(newValue);
        break;
      case AUTOCOMPLETE_CONSTANTS.attributes.FILTER_ON_FOCUS:
        this.filterOnFocus = coerceBoolean(newValue);
        break;
      case AUTOCOMPLETE_CONSTANTS.attributes.FILTER_FOCUS_FIRST:
        this.filterFocusFirst = coerceBoolean(newValue);
        break;
      case AUTOCOMPLETE_CONSTANTS.attributes.SELECT_FIRST_OPTION_ON_BLUR:
        this.selectFirstOptionOnBlur = coerceBoolean(newValue);
        break;
      case AUTOCOMPLETE_CONSTANTS.attributes.ALLOW_UNMATCHED:
        this.allowUnmatched = coerceBoolean(newValue);
        break;
      case AUTOCOMPLETE_CONSTANTS.attributes.POPUP_TARGET:
        this.popupTarget = newValue;
        break;
      case AUTOCOMPLETE_CONSTANTS.attributes.OPEN:
        this.open = coerceBoolean(newValue);
        break;
      case AUTOCOMPLETE_CONSTANTS.attributes.MATCH_KEY:
        this.matchKey = newValue;
        break;
      case AUTOCOMPLETE_CONSTANTS.attributes.FILTER_TEXT:
        this.filterText = newValue;
        break;
      case AUTOCOMPLETE_CONSTANTS.attributes.EMPTY_MESSAGE:
        this.emptyMessage = newValue !== null ? newValue || AUTOCOMPLETE_CONSTANTS.strings.DEFAULT_EMPTY_MESSAGE : null;
        break;
    }
  }

  /**
   * Gets/sets the interaction mode.
   * @default 'default'
   * @attribute
   */
  @coreProperty()
  declare public mode: `${AutocompleteMode}`;

  /**
   * Gets/sets the multi-select state.
   * @default false
   * @attribute
   */
  @coreProperty()
  declare public multiple: boolean;

  /**
   * Gets/sets the value.
   */
  @coreProperty()
  declare public value: any;

  /**
   * Gets/sets the debounce delay (milliseconds) for keyboard events.
   * @default 500
   * @attribute
   */
  @coreProperty()
  declare public debounce: number;

  /**
   * Gets/sets filter on focus settings which controls whether the dropdown displays automatically when focused.
   * @default true
   * @attribute filter-on-focus
   */
  @coreProperty()
  declare public filterOnFocus: boolean;

  /**
   * Gets/sets whether the first option in the dropdown will be focused automatically when opened or not.
   * @default true
   * @attribute filter-focus-first
   */
  @coreProperty()
  declare public filterFocusFirst: boolean;

  /**
   * Determines whether the first available option should be selected automatically when blurring mid-filter.
   * @default false
   * @attribute select-first-option-on-blur
   */
  @coreProperty()
  declare public selectFirstOptionOnBlur: boolean;

  /**
   * Controls whether unmatched text entered by the user will stay visible an option in the dropdown is not found.
   * @default false
   * @attribute allow-unmatched
   */
  @coreProperty()
  declare public allowUnmatched: boolean;

  /**
   * Gets/sets the selector that will be used to find an element to attach the popup to. Defaults to the input element.
   * @attribute popup-target
   */
  @coreProperty()
  declare public popupTarget: string;

  /**
   * Gets/sets the filter text.
   *
   * Setting the filter text only applies when allowUnmatched is enabled.
   */
  @coreProperty()
  declare public filterText: string;

  /** Sets the option builder callback that will be executed when building the option list in the dropdown. */
  @coreProperty()
  declare public optionBuilder: AutocompleteOptionBuilder | null | undefined;

  /**
   * Sets the filter callback that will be executed when fetching options for the autocomplete dropdown.
   *
   * The callback is also invoked to resolve the display label for an already-selected value (e.g. on initialization, or via `forceFilter()`) by calling it with an empty `filterText` and the current `value` as its second argument. Implementations must handle this case by returning the matching option(s) for `value`, or the selected text will fail to resolve and appear blank.
   */
  @coreProperty()
  declare public filter: AutocompleteFilterCallback | null | undefined;

  /** Sets the selected text builder callback that will be executed when getting the selected text. */
  @coreProperty()
  declare public selectedTextBuilder: AutocompleteSelectedTextBuilder;

  /**
   * Controls the open state of the dropdown.
   * @default false
   * @attribute
   */
  @coreProperty()
  declare public open: boolean;

  /**
   * Gets/sets the property key to match the value to an option.
   * @attribute match-key
   */
  @coreProperty()
  declare public matchKey: string | null | undefined;

  /**
   * Returns whether the component has been initialized or not yet.
   * @readonly
   */
  @coreProperty({ set: false })
  declare public isInitialized: boolean;

  /**
   * Gets the currently active popup element when the dropdown is open.
   * @readonly
   */
  @coreProperty({ set: false })
  declare public popupElement: HTMLElement | null;

  /** Sets the callback to be executed when the user selects an option, before the UI is updated to allow for validation. */
  @coreProperty()
  declare public beforeValueChange: (value: any) => boolean | Promise<boolean>;

  /**
   * Gets/sets the message displayed when the filter returns no results.
   * @attribute empty-message
   */
  @coreProperty()
  declare public emptyMessage: string | null | undefined;

  /** Sets the callback to build custom empty state content when the filter returns no results. */
  @coreProperty()
  declare public emptyStateBuilder: AutocompleteEmptyStateBuilder | null | undefined;

  /** Adds options to the dropdown while it is open. Has no effect if the dropdown is closed.  */
  public appendOptions(options: IAutocompleteOption[] | IAutocompleteOptionGroup[]): void {
    this._core.appendOptions(options);
  }

  /** Opens the dropdown. */
  public openDropdown(): void {
    this.open = true;
  }

  /** Closes the dropdown. */
  public closeDropdown(): void {
    this.open = false;
  }

  /**
   * Forces the filter callback to be executed to update the current selection state with new options.
   *
   * This invokes the `filter` callback with the current `value` (and an empty filter text) so it can resolve and return the matching option(s), allowing the selected text to be updated to their label.
   */
  public forceFilter(opts: IAutocompleteForceFilterOptions = { preserveValue: false }): void {
    this._core.forceFilter(opts);
  }
}
