import { describe, it, expect } from 'vitest';
import { getComponentAttributes } from './cem-attributes.js';
import { CEMComponentDeclaration } from '../types/cem.js';

const component = (overrides: Partial<CEMComponentDeclaration>): CEMComponentDeclaration => ({
  kind: 'class',
  name: 'TestComponent',
  tagName: 'forge-test',
  customElement: true,
  ...overrides
});

const names = (declaration: CEMComponentDeclaration): string[] => getComponentAttributes(declaration).map(a => a.name);

describe('getComponentAttributes', () => {
  it('should infer attributes from primitive public fields when the manifest lists none', () => {
    const result = names(
      component({
        members: [
          { kind: 'field', name: 'theme', privacy: 'public', type: { text: 'BadgeTheme' }, default: "'default'" },
          { kind: 'field', name: 'strong', privacy: 'public', type: { text: 'boolean' } },
          { kind: 'field', name: 'fullWidth', privacy: 'public', type: { text: 'boolean' } }
        ]
      })
    );

    expect(result).toEqual(expect.arrayContaining(['theme', 'strong', 'full-width']));
  });

  it('should not infer attributes from object, element, function or readonly fields', () => {
    const result = names(
      component({
        members: [
          { kind: 'field', name: 'anchorElement', privacy: 'public', type: { text: 'HTMLElement | null' } },
          { kind: 'field', name: 'options', privacy: 'public', type: { text: 'Option[]' } },
          { kind: 'field', name: 'builder', privacy: 'public', type: { text: '(value: string) => string' } },
          { kind: 'field', name: 'form', privacy: 'public', type: { text: 'string' }, readonly: true },
          { kind: 'field', name: '_hidden', privacy: 'public', type: { text: 'string' } },
          { kind: 'field', name: 'secret', privacy: 'private', type: { text: 'string' } }
        ]
      })
    );

    expect(result).toEqual([]);
  });

  it('should keep declared attributes and add a kebab-case alias for camelCase declared names', () => {
    const result = names(component({ attributes: [{ name: 'animationType' }, { name: 'open' }] }));

    expect(result).toEqual(expect.arrayContaining(['animationType', 'animation-type', 'open']));
  });

  it('should accept name and form on components with form association', () => {
    expect(names(component({ mixins: [{ name: 'WithFormAssociation', module: '' }] }))).toEqual(expect.arrayContaining(['name', 'form']));
    expect(names(component({ superclass: { name: 'BaseButton', module: '' } }))).toEqual(expect.arrayContaining(['name', 'form']));
    expect(names(component({}))).not.toContain('name');
  });
});
