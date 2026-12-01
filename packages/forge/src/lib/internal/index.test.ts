import { describe, expect, it } from 'vitest';
import * as internal from './index.js';

describe('internal entry', () => {
  it('should export the internals first-party packages depend on when imported', () => {
    expect(Object.keys(internal).sort()).toEqual([
      'BaseLitElement',
      'FormFieldComponentDelegate',
      'createFocusGroupRef',
      'createToggleElement',
      'focusGroup',
      'hideWhenEmpty',
      'isSameDate',
      'locateElementById',
      'parseDateString',
      'setDefaultAria',
      'toggleState',
      'tryCoerceTimeString'
    ]);
  });
});
