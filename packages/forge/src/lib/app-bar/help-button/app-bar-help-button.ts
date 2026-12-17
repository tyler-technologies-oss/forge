import { customElement, attachLightTemplate, coreProperty } from '@tylertech/forge-core';
import { tylIconHelp } from '@tylertech/tyler-icons';
import { IMenuOption, MenuComponent } from '../../menu/index.js';
import { AppBarHelpButtonAdapter } from './app-bar-help-button-adapter.js';
import { AppBarHelpButtonCore } from './app-bar-help-button-core.js';
import { APP_BAR_HELP_BUTTON_CONSTANTS } from './app-bar-help-button-constants.js';
import { IconButtonComponent } from '../../icon-button/index.js';
import { TooltipComponent } from '../../tooltip/index.js';
import { IconRegistry } from '../../icon/index.js';
import { BaseComponent, IBaseComponent } from '../../core/base/base-component.js';

import template from './app-bar-help-button.html';

/** @deprecated Use a `forge-icon-button` wrapped in a `forge-menu` instead. */
export interface IAppBarHelpButtonComponent extends IBaseComponent {
  options: IMenuOption[];
  icon: string;
  tooltipText: string;
}

declare global {
  interface HTMLElementTagNameMap {
    'forge-app-bar-help-button': IAppBarHelpButtonComponent;
  }
}

/**
 * @tag forge-app-bar-help-button
 *
 * @deprecated Use a `forge-icon-button` wrapped in a `forge-menu` in the app bar's `end` slot instead. This component will be removed in a future version.
 *
 * @summary A help button component with a predefined help icon that displays a dropdown menu when clicked, designed for use in an app bar's end slot.
 *
 * @property {IMenuOption[]} [options=[]] - The menu options to display when the button is clicked
 * @property {string} [icon=help] - The name of an alternative icon to display.
 * @property {string} [tooltipText="Help"] - The tooltip text, which is also the button's accessible name.
 *
 * @attribute {string} [icon=help] - The name of an alternative icon to display.
 * @attribute {string} [tooltip-text="Help"] - The tooltip text, which is also the button's accessible name.
 * @attribute {string} [aria-label] - The aria-label to apply to the button.
 * @attribute {string} [aria-labelledby] - The id of an element to use as the aria-labelledby attribute.
 *
 * @event {CustomEvent<IMenuSelectEventData>} forge-menu-select - Bubbles up the menu select from the internal menu component.
 */
@customElement({
  name: APP_BAR_HELP_BUTTON_CONSTANTS.elementName,
  dependencies: [MenuComponent, IconButtonComponent, TooltipComponent]
})
export class AppBarHelpButtonComponent extends BaseComponent implements IAppBarHelpButtonComponent {
  public static get observedAttributes(): string[] {
    return [APP_BAR_HELP_BUTTON_CONSTANTS.attributes.ICON, APP_BAR_HELP_BUTTON_CONSTANTS.attributes.TOOLTIP_TEXT];
  }

  private _core: AppBarHelpButtonCore;

  constructor() {
    super();
    IconRegistry.define(tylIconHelp);
    this._core = new AppBarHelpButtonCore(new AppBarHelpButtonAdapter(this));
  }

  public initializedCallback(): void {
    attachLightTemplate(this, template);
  }

  public connectedCallback(): void {
    this._core.initialize();
  }

  public disconnectedCallback(): void {
    this._core.destroy();
  }

  public attributeChangedCallback(name: string, oldValue: string, newValue: string): void {
    switch (name) {
      case APP_BAR_HELP_BUTTON_CONSTANTS.attributes.ICON:
        this.icon = newValue;
        break;
      case APP_BAR_HELP_BUTTON_CONSTANTS.attributes.TOOLTIP_TEXT:
        this.tooltipText = newValue;
        break;
    }
  }

  @coreProperty()
  declare public options: IMenuOption[];

  @coreProperty()
  declare public icon: string;

  @coreProperty()
  declare public tooltipText: string;
}
