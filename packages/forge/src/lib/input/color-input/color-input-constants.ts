export const COLOR_INPUT_TAG_NAME: keyof HTMLElementTagNameMap = 'forge-color-input';

export const COLOR_INPUT_DEFAULT_FORMAT = 'hex';

export const COLOR_INPUT_PICKER_LABEL = 'Choose color';

export const COLOR_INPUT_PICKER_TAG_NAME = 'forge-color-picker';

export const COLOR_INPUT_PICKER_CHANGE_EVENT = 'forge-color-picker-change';

export const COLOR_INPUT_FORMATS = [
  'hex',
  'rgb',
  'hsl',
  'hwb',
  'lab',
  'lch',
  'oklab',
  'oklch',
  'srgb',
  'srgb-linear',
  'display-p3',
  'xyz',
  'xyz-d50',
  'xyz-d65'
] as const;

export type ColorInputFormat = (typeof COLOR_INPUT_FORMATS)[number];
