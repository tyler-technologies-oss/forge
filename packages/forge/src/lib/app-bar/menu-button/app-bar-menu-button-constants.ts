import { COMPONENT_NAME_PREFIX } from '../../constants.js';

const elementName: keyof HTMLElementTagNameMap = `${COMPONENT_NAME_PREFIX}app-bar-menu-button`;

const observedAttributes = {
  ICON: 'icon',
  EXPANDED: 'expanded',
  CONTROLS: 'controls',
  HAS_POPUP: 'has-popup',
  TOOLTIP_TEXT: 'tooltip-text'
};

const attributes = {
  ...observedAttributes
};

const defaults = {
  TOOLTIP_TEXT: 'Menu'
};

const forwardedAttributes = ['aria-label', 'aria-labelledby'];

export const APP_BAR_MENU_BUTTON_CONSTANTS = {
  elementName,
  observedAttributes,
  attributes,
  defaults,
  forwardedAttributes
};
