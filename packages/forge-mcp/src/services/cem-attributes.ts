import { CEMComponentAttribute, CEMComponentDeclaration, CEMComponentMember } from '../types/cem.js';

const NON_SERIALIZABLE_TYPE =
  /=>|\[\]|\{|<|\bobject\b|\bunknown\b|\bany\b|\bfunction\b|\bDate\b|\bElement\b|HTML\w*Element|Builder|Callback|Handler|Listener|Factory|Selector|Formatter/i;
const NULLISH_UNION_MEMBER = /\s*\|\s*(null|undefined)\b/g;

const FORM_ASSOCIATION_MIXIN = 'WithFormAssociation';
const FORM_ASSOCIATED_SUPERCLASSES = new Set(['BaseButton']);
const FORM_ASSOCIATED_ATTRIBUTES: CEMComponentAttribute[] = [
  { name: 'name', description: 'The name used for form submission.' },
  { name: 'form', description: 'The id of the form this element is associated with.' }
];

const toKebabCase = (name: string): string => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

const isSerializableType = (typeText: string): boolean => !NON_SERIALIZABLE_TYPE.test(typeText.replace(NULLISH_UNION_MEMBER, ''));

const isAttributeCandidate = (member: CEMComponentMember): boolean => {
  if (member.kind !== 'field' || member.privacy !== 'public' || member.readonly || /^[_#]/.test(member.name)) {
    return false;
  }
  if ((member as { static?: boolean }).static) {
    return false;
  }
  if (member.attribute) {
    return true;
  }
  return !!member.type?.text && isSerializableType(member.type.text);
};

/**
 * Manifests generated from Lit `@property` declarations only list an attribute when the source has an
 * `@attribute` JSDoc tag, so fields like `forge-badge`'s `theme` and `strong` have no attribute entry.
 * This returns the declared attributes plus those inferred from public fields that can be serialized.
 */
export function getComponentAttributes(component: CEMComponentDeclaration): CEMComponentAttribute[] {
  const attributes = [...(component.attributes ?? [])];
  const known = new Set(attributes.map(a => a.name));

  for (const attribute of [...attributes]) {
    const kebab = toKebabCase(attribute.name);
    if (!known.has(kebab)) {
      known.add(kebab);
      attributes.push({ ...attribute, name: kebab });
    }
  }

  const isFormAssociated =
    component.mixins?.some(mixin => mixin.name === FORM_ASSOCIATION_MIXIN) || FORM_ASSOCIATED_SUPERCLASSES.has(component.superclass?.name ?? '');
  if (isFormAssociated) {
    for (const attribute of FORM_ASSOCIATED_ATTRIBUTES) {
      if (!known.has(attribute.name)) {
        known.add(attribute.name);
        attributes.push(attribute);
      }
    }
  }

  for (const member of component.members ?? []) {
    if (!isAttributeCandidate(member)) {
      continue;
    }
    const name = member.attribute ?? toKebabCase(member.name);
    if (known.has(name)) {
      continue;
    }
    known.add(name);
    attributes.push({ name, type: member.type, description: member.description, default: member.default, fieldName: member.name });
  }

  return attributes;
}
