import { COMPONENT_NAME_PREFIX } from '../../constants.js';

const elementName: keyof HTMLElementTagNameMap = `${COMPONENT_NAME_PREFIX}app-bar-help-button`;

const attributes = {
  ICON: 'icon',
  TOOLTIP_TEXT: 'tooltip-text'
};

const defaults = {
  ICON: 'help',
  TOOLTIP_TEXT: 'Help'
};

const forwardedAttributes = ['aria-label', 'aria-labelledby'];

export const APP_BAR_HELP_BUTTON_CONSTANTS = {
  elementName,
  attributes,
  forwardedAttributes,
  defaults
};
