import '@tylertech/forge/button';
import '@tylertech/forge/divider';
import '@tylertech/forge/dropdown-menu';
import '@tylertech/forge/dropdown-menu/dropdown-menu-group';
import '@tylertech/forge/dropdown-menu/dropdown-menu-item';
import '@tylertech/forge/dropdown-menu/dropdown-menu-item-checkbox';
import '@tylertech/forge/dropdown-menu/dropdown-menu-item-radio';
import '@tylertech/forge/icon-button';
import type { IconButtonComponent } from '@tylertech/forge/icon-button';
import type { TooltipComponent } from '@tylertech/forge/tooltip';
import { labelWithRowName } from '../features/row-meta.js';

export type ActionButtonAttributes = Record<string, string> | ((row: any) => Record<string, string>);

export type ActionButtonMenuContent = ActionButtonMenuItemConfig | ActionButtonMenuGroupConfig | 'divider';

export interface ActionButtonMenuItemConfig extends Omit<ActionButtonConfig, 'type'> {
  type?: 'button' | 'checkbox' | 'radio';
  checked?: boolean | ((row: any) => boolean);
}

export interface ActionButtonMenuGroupConfig {
  label: string;
  items: ActionButtonMenuContent[];
}

export interface ActionButtonClickArgs {
  row: any;
  element: HTMLElement;
  event: Event;
}

export interface ActionButtonConfig {
  text: string | ((row: any) => string);
  icon?: string;
  type?: 'button' | 'icon';
  attributes?: ActionButtonAttributes;
  items?: ActionButtonMenuContent[];
  defaultAction?: boolean;
  onClick?: (args: ActionButtonClickArgs) => void;
}

let menuCount = 0;

const MENU_ITEM_TAG_NAMES = {
  button: 'forge-dropdown-menu-item',
  checkbox: 'forge-dropdown-menu-item-checkbox',
  radio: 'forge-dropdown-menu-item-radio'
} as const;

const resolveText = (text: string | ((row: any) => string), row: any): string => (typeof text === 'function' ? text(row) : text);

const applyAttributes = (element: HTMLElement, attributes: ActionButtonAttributes | undefined, row: any): void => {
  const resolved = typeof attributes === 'function' ? attributes(row) : attributes;
  for (const [key, value] of Object.entries(resolved ?? {})) {
    element.setAttribute(key, value);
  }
};

const createMenuItem = (itemConfig: ActionButtonMenuItemConfig, row: any, radioGroupName: string): HTMLElement => {
  const item = document.createElement(MENU_ITEM_TAG_NAMES[itemConfig.type ?? 'button']);
  item.textContent = resolveText(itemConfig.text, row);
  if (itemConfig.type === 'radio') {
    item.setAttribute('name', radioGroupName);
  }
  if (itemConfig.type === 'checkbox' || itemConfig.type === 'radio') {
    const { checked } = itemConfig;
    (item as HTMLElement & { checked: boolean }).checked = typeof checked === 'function' ? checked(row) : (checked ?? false);
  }
  if (itemConfig.icon) {
    const icon = document.createElement('forge-icon');
    icon.name = itemConfig.icon;
    icon.slot = 'start';
    item.prepend(icon);
  }
  applyAttributes(item, itemConfig.attributes, row);
  item.addEventListener('click', event => itemConfig.onClick?.({ row, element: item, event }));
  if (itemConfig.type !== 'checkbox' && itemConfig.type !== 'radio') {
    itemConfig.items?.forEach(child => item.appendChild(createMenuContent(child, row, radioGroupName)));
  }
  return item;
};

const createMenuGroup = (groupConfig: ActionButtonMenuGroupConfig, row: any, radioGroupName: string): HTMLElement => {
  const group = document.createElement('forge-dropdown-menu-group');
  group.label = groupConfig.label;
  groupConfig.items.forEach(child => group.appendChild(createMenuContent(child, row, radioGroupName)));
  return group;
};

const createMenuContent = (content: ActionButtonMenuContent, row: any, radioGroupName: string): HTMLElement => {
  if (content === 'divider') {
    return document.createElement('forge-divider');
  }
  return 'text' in content ? createMenuItem(content, row, radioGroupName) : createMenuGroup(content, row, radioGroupName);
};

const createMenu = (items: ActionButtonMenuContent[], row: any, trigger: HTMLElement): HTMLElement => {
  const menu = document.createElement('forge-dropdown-menu');
  menu.triggerElement = trigger;
  const radioGroupName = `action-cell-menu-${menuCount++}`;
  items.forEach(content => menu.appendChild(createMenuContent(content, row, radioGroupName)));
  return menu;
};

export function actionCell(config: ActionButtonConfig[]) {
  return ({ row }: { row: any }) => {
    const container = document.createElement('div');
    container.classList.add('action-cell');
    let didSetDefaultAction = false;

    config.forEach(buttonConfig => {
      const button = document.createElement(buttonConfig.type === 'button' ? 'forge-button' : 'forge-icon-button');
      button.type = 'button';
      const textContent = resolveText(buttonConfig.text, row);
      let tooltip: TooltipComponent | undefined;
      if (buttonConfig.type === 'button') {
        button.textContent = textContent;
      } else {
        button.setAttribute('aria-label', textContent);
        (button as IconButtonComponent).shape = 'squared';
        tooltip = document.createElement('forge-tooltip') as TooltipComponent;
        tooltip.textContent = textContent;
        tooltip.type = 'label';
        tooltip.placement = 'top';
        tooltip.anchorElement = button;
      }
      if (buttonConfig.icon) {
        const icon = document.createElement('forge-icon');
        icon.name = buttonConfig.icon;
        icon.slot = buttonConfig.type === 'button' ? 'start' : '';
        button.prepend(icon);
      }
      labelWithRowName(button, row);
      applyAttributes(button, buttonConfig.attributes, row);
      const hasMenu = !!buttonConfig.items?.length;
      if (!hasMenu && buttonConfig.onClick) {
        button.addEventListener('click', event => buttonConfig.onClick?.({ row, element: button, event }));
      }
      if (!didSetDefaultAction && buttonConfig.defaultAction) {
        button.setAttribute('forge-default-action', '');
        didSetDefaultAction = true;
      }
      container.appendChild(button);
      if (tooltip) {
        container.appendChild(tooltip);
      }
      if (hasMenu) {
        container.appendChild(createMenu(buttonConfig.items as ActionButtonMenuContent[], row, button));
      }
    });

    return container;
  };
}
