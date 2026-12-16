export const INPUT_CONTROL_ID = 'control';
export const INPUT_SUPPORT_TEXT_ID = 'support-text';

export const INPUT_FORWARDED_ARIA_ATTRIBUTES = [
  'description',
  'details',
  'errormessage',
  'expanded',
  'haspopup',
  'keyshortcuts',
  'owns',
  'roledescription'
] as const;

export const INPUT_ARIA_REFERENCE_ATTRIBUTES = ['activedescendant', 'controls', 'describedby', 'labelledby'] as const;

export type InputAriaReferenceAttribute = (typeof INPUT_ARIA_REFERENCE_ATTRIBUTES)[number];

export type InputSize = 'small' | 'medium' | 'large' | 'extra-large';

export type InputLabelPosition = 'block' | 'inline';

export type InputEmphasis = 'default' | 'ghost';
