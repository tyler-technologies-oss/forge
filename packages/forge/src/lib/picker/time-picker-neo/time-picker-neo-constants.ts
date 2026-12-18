import { createContext } from '@lit/context';
import { COMPONENT_NAME_PREFIX } from '../../constants.js';
import type { OverlayPlacement } from '../../overlay/overlay-constants.js';

export const TIME_PICKER_NEO_TAG_NAME: keyof HTMLElementTagNameMap = `${COMPONENT_NAME_PREFIX}time-picker-neo`;

export const TIME_PICKER_NEO_DEFAULT_MIN = '00:00';
export const TIME_PICKER_NEO_DEFAULT_MAX = '23:59:59';
export const TIME_PICKER_NEO_DEFAULT_STEP = 1800;
export const TIME_PICKER_NEO_DEFAULT_FORMAT = 'h:mm a';
export const TIME_PICKER_NEO_DEFAULT_PLACEMENT: OverlayPlacement = 'bottom-start';
export const TIME_PICKER_NEO_MAX_OPTIONS = 5000;
export const TIME_PICKER_NEO_NOW_LABEL = 'Now';
export const TIME_PICKER_NEO_NOW_ATTRIBUTE = 'data-now';
export const TIME_PICKER_NEO_BAD_INPUT_MESSAGE = 'Please enter a valid time.';
export const TIME_PICKER_NEO_TOGGLE_EVENT = 'forge-time-picker-neo-toggle';

export const SECONDS_PER_MINUTE = 60;
export const SECONDS_PER_HOUR = 3600;
export const SECONDS_PER_DAY = 86400;

/** A time of day as a `HH:mm` or `HH:mm:ss` string (24-hour), or a `Date` whose time of day is used. */
export type TimePickerNeoTime = string | Date;

export interface TimePickerNeoToggleEventData {
  newState: 'open' | 'closed';
  oldState: 'open' | 'closed';
}

/** The settings that a time input shares with a time picker in its `picker` slot. */
export interface TimePickerNeoInputConfig {
  min: TimePickerNeoTime | null;
  max: TimePickerNeoTime | null;
  step: number | null;
  format: string;
}

export const TIME_PICKER_NEO_INPUT_CONFIG = createContext<TimePickerNeoInputConfig>('forge-time-picker-neo-input-config');
