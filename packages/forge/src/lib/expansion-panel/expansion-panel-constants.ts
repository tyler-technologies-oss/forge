import { COMPONENT_NAME_PREFIX } from '../constants.js';
import { OPEN_ICON_CONSTANTS } from '../open-icon/index.js';

const elementName: keyof HTMLElementTagNameMap = `${COMPONENT_NAME_PREFIX}expansion-panel`;

const observedAttributes = {
  OPEN: 'open',
  ORIENTATION: 'orientation',
  ANIMATION_TYPE: 'animation-type',
  TRIGGER: 'trigger',
  OPEN_ICON: 'open-icon'
};

const attributes = {
  ...observedAttributes,
  OPENING: 'opening'
};

const classes = {
  HIDDEN: 'hidden'
};

const selectors = {
  HEADER: '.header',
  CONTENT: '.content',
  INNER: '.inner',
  HEADER_SLOT: 'slot[name=header]',
  DEFAULT_SLOT: 'slot:not([name])',
  IGNORE: ':is([data-forge-ignore],[forge-ignore])',
  ROLE_BUTTON: '[role=button]',
  OPEN_ICON: `:is([slot=header] ${OPEN_ICON_CONSTANTS.elementName}, ${OPEN_ICON_CONSTANTS.elementName}[slot^=header])`
};

const events = {
  TOGGLE: `${elementName}-toggle`,
  ANIMATION_COMPLETE: `${elementName}-animation-complete`
};

/** @deprecated - These are internal constants that will be removed/moved in the future. Please avoid using them. */
export const EXPANSION_PANEL_CONSTANTS = {
  elementName,
  observedAttributes,
  attributes,
  classes,
  selectors,
  events
};

export type ExpansionPanelOrientation = 'horizontal' | 'vertical';
export type ExpansionPanelAnimationType = 'default' | 'none';
export const emulateUserToggle = Symbol('emulateUserToggle');
