import { readFileSync } from 'fs';
import { describe, expect, it } from 'vitest';

const readJson = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf-8'));

const flatten = (node, path = [], out = {}) => {
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith('$')) {
      continue;
    }
    const next = [...path, key];
    if ('$value' in child) {
      out[next.join('.')] = child.$value;
    } else {
      flatten(child, next, out);
    }
  }
  return out;
};

const readTokens = name => flatten(readJson(`../tokens/${name}.json`));

const contract = readJson('./fixtures/default-theme-contract.json');

describe('default theme contract', () => {
  it.each(Object.keys(contract))('should keep every existing %s token value unchanged', name => {
    const current = readTokens(name);
    const changed = Object.entries(contract[name])
      .filter(([token, value]) => current[token] !== value)
      .map(([token, value]) => `${token}: ${JSON.stringify(value)} -> ${JSON.stringify(current[token])}`);
    expect(changed).toEqual([]);
  });

  it.each([
    ['theme/next-light', 'theme/light'],
    ['theme/next-dark', 'theme/dark'],
    ['theme/next-typography', 'typography']
  ])('should define every %s token that %s defines', (next, base) => {
    const nextTokens = readTokens(next);
    const missing = Object.keys(readTokens(base)).filter(token => !(token in nextTokens));
    expect(missing).toEqual([]);
  });

  it.each(['theme/light', 'theme/dark', 'typography'])('should not reference the next palette from the default %s tokens', name => {
    const references = Object.entries(readTokens(name))
      .filter(([, value]) => JSON.stringify(value).includes('{color.next'))
      .map(([token]) => token);
    expect(references).toEqual([]);
  });
});
