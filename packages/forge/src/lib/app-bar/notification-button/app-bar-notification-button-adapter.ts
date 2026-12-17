import { getLightElement, toggleAttribute } from '@tylertech/forge-core';
import { IBadgeComponent } from '../../badge/index.js';
import { BaseAdapter, IBaseAdapter } from '../../core/base/base-adapter.js';
import { forwardAttributes } from '../../core/utils/reflect-utils.js';
import { ICON_CONSTANTS, IIconComponent } from '../../icon/index.js';
import { ITooltipComponent, TOOLTIP_CONSTANTS } from '../../tooltip/index.js';
import { type IconButtonComponent } from '../../icon-button/icon-button.js';
import { ICON_BUTTON_CONSTANTS } from '../../icon-button/icon-button-constants.js';
import { IAppBarNotificationButtonComponent } from './app-bar-notification-button.js';
import { APP_BAR_NOTIFICATION_BUTTON_CONSTANTS } from './app-bar-notification-button-constants.js';

export interface IAppBarNotificationButtonAdapter extends IBaseAdapter {
  initialize(): void;
  destroy(): void;
  setIcon(icon: string): void;
  setCount(value: string | number | null | undefined): void;
  setBadgeType(dot: boolean): void;
  setBadgeTheme(theme: string): void;
  setBadgeVisible(isVisible: boolean): void;
  setTooltipText(value: string): void;
}

export class AppBarNotificationButtonAdapter extends BaseAdapter<IAppBarNotificationButtonComponent> implements IAppBarNotificationButtonAdapter {
  private _iconButtonElement: IconButtonComponent;
  private _badgeElement: IBadgeComponent;
  private _iconElement: IIconComponent;
  private _tooltipElement: ITooltipComponent;
  private _forwardObserver?: MutationObserver;

  constructor(component: IAppBarNotificationButtonComponent) {
    super(component);
  }

  public setIcon(icon: string): void {
    this._iconElement.name = icon;
  }

  public initialize(): void {
    this._iconButtonElement = getLightElement(this._component, ICON_BUTTON_CONSTANTS.elementName) as IconButtonComponent;
    this._badgeElement = getLightElement(this._component, 'forge-badge') as IBadgeComponent;
    this._iconElement = getLightElement(this._component, ICON_CONSTANTS.elementName) as IIconComponent;
    this._tooltipElement = getLightElement(this._component, TOOLTIP_CONSTANTS.elementName) as ITooltipComponent;

    const originalAriaLabelledby = this._iconButtonElement.getAttribute('aria-labelledby');

    this._forwardObserver = forwardAttributes(this._component, APP_BAR_NOTIFICATION_BUTTON_CONSTANTS.forwardedAttributes, (name, value) => {
      if (name === 'aria-labelledby' && !value) {
        value = originalAriaLabelledby;
      }
      toggleAttribute(this._iconButtonElement, !!value, name, value ?? undefined);
    });
  }

  public destroy(): void {
    this._forwardObserver?.disconnect();
    this._forwardObserver = undefined;
  }

  public setCount(value: number | string): void {
    this._badgeElement.textContent = value != null ? String(value) : '';
  }

  public setBadgeType(dot: boolean): void {
    this._badgeElement.dot = dot;
  }

  public setBadgeTheme(theme: string): void {
    toggleAttribute(this._badgeElement, !!theme, 'theme', theme);
  }

  public setBadgeVisible(isVisible: boolean): void {
    this._badgeElement.hide = !isVisible;
  }

  public setTooltipText(value: string): void {
    this._tooltipElement.textContent = value;
  }
}
