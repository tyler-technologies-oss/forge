import { mkdtempSync, readFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { compileString } from 'sass';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { build } from '../scripts/build.js';

const outputDir = mkdtempSync(join(tmpdir(), 'forge-tokens-sass-'));
const compile = source => compileString(source, { loadPaths: [outputDir], style: 'expanded' }).css;
const collapseWhitespace = css => css.replace(/\s+/g, ' ');

describe('sass', () => {
  beforeAll(async () => {
    await build(outputDir);
  });

  afterAll(() => {
    rmSync(outputDir, { recursive: true, force: true });
  });

  describe('theme', () => {
    it('should create a variable reference with the token value as the fallback', () => {
      const css = compile(`@use 'theme'; .a { color: theme.variable(primary); }`);
      expect(css).toContain('color: var(--forge-theme-primary, #3f51b5);');
    });

    it('should fall back to the closest legacy token for a token that only the radix theme defines', () => {
      const css = compile(`@use 'theme'; .a { color: theme.variable(border-neutral-subtle); }`);
      expect(css).toContain('color: var(--forge-theme-border-neutral-subtle, var(--forge-theme-outline-low, #9e9e9e));');
    });

    it('should fall back to a literal value for a radix-only token without a legacy equivalent', () => {
      const css = compile(`@use 'theme'; .a { color: theme.variable(categorical-indigo); background: theme.variable(surface-transparent); }`);
      expect(css).toContain('color: var(--forge-theme-categorical-indigo, #3f51b5);');
      expect(css).toContain('background: var(--forge-theme-surface-transparent, transparent);');
    });

    it('should use the custom prefix for radix-only tokens and their fallbacks', () => {
      const css = compile(`@use 'theme'; .a { color: theme.variable(text-critical, custom); }`);
      expect(css).toContain('color: var(--custom-theme-text-critical, var(--custom-theme-error, #b00020));');
    });

    it('should provide radix-only tokens', () => {
      const css = compile(`@use 'theme'; .a { @include theme.provide((border-neutral-subtle: red, primary: blue)); }`);
      expect(css).toContain('--forge-theme-border-neutral-subtle: red;');
      expect(css).toContain('--forge-theme-primary: blue;');
    });

    it('should throw when providing an unknown token', () => {
      expect(() => compile(`@use 'theme'; .a { @include theme.provide((border-danger-default: red)); }`)).toThrow(/Invalid token/);
    });

    it.each(['radix-light', 'radix-dark'])('should have a fallback for every token defined by the %s theme', name => {
      const { theme } = JSON.parse(readFileSync(`tokens/theme/${name}.json`, 'utf-8'));
      const tokens = Object.keys(theme).filter(token => !token.startsWith('$'));
      const declarations = tokens.map(token => `--#{'${token}'}: #{theme.variable(${token})};`).join('\n');
      const css = compile(`@use 'theme'; .a { ${declarations} }`);
      tokens.forEach(token => expect(css).toContain(`--${token}: var(--forge-theme-${token}, `));
    });

    it('should only fall back to legacy tokens that exist', () => {
      const css = compile(`
        @use 'sass:map';
        @use 'theme/tokens';
        @each $token, $legacy in tokens.$legacy-tokens {
          .#{$token} { --exists: #{map.has-key(tokens.$tokens, $legacy)}; }
        }
      `);
      expect(css).not.toContain('--exists: false');
    });

    it('should emit custom properties for the light theme', () => {
      const css = compile(`@use 'theme'; :root { @include theme.properties; }`);
      expect(css).toContain('--forge-theme-primary: #3f51b5;');
      expect(css).toContain('--forge-theme-text-high: rgba(0, 0, 0, 0.87);');
    });

    it('should emit custom properties for the dark theme', () => {
      const css = compile(`@use 'theme'; :root { @include theme.properties-dark; }`);
      expect(css).toContain('--forge-theme-surface: #2c2c2c;');
      expect(css).toContain('--forge-theme-text-high: rgba(255, 255, 255, 0.87);');
    });

    it('should resolve token references to the referenced token value', () => {
      const css = compile(`@use 'theme'; :root { @include theme.properties; }`);
      expect(css).toContain(
        '--forge-theme-surface-bright-shadow: 0px 3px 1px -2px rgba(0, 0, 0, 0.2), 0px 2px 2px 0px rgba(0, 0, 0, 0.14), 0px 1px 5px 0px rgba(0, 0, 0, 0.12);'
      );
    });

    it('should emit color emphasis custom properties', () => {
      const css = compile(`@use 'theme'; :root { @include theme.color-emphasis-properties; }`);
      expect(css).toContain('--forge-color-emphasis-highest: 0.87;');
    });

    it('should get a color emphasis value by name', () => {
      const css = compile(`@use 'theme'; .a { opacity: theme.emphasis(high); }`);
      expect(css).toContain('opacity: 0.65;');
    });

    it('should generate utility classes for each token', () => {
      const css = compile(`@use 'theme'; @include theme.classes;`);
      expect(css).toContain('.forge-color--primary');
      expect(css).toContain('.forge-background--primary');
    });

    it('should throw for an invalid token', () => {
      expect(() => compile(`@use 'theme'; .a { color: theme.variable(not-a-token); }`)).toThrow(/Invalid theme token/);
    });
  });

  describe('color palette', () => {
    it('should expose palette colors as variables', () => {
      const css = compile(`@use 'color-palette'; .a { color: color-palette.$indigo-500; background: color-palette.$white; }`);
      expect(css).toContain('color: #3f51b5;');
      expect(css).toContain('background: #ffffff;');
    });
  });

  describe('color emphasis', () => {
    it('should get an emphasis level as a percentage', () => {
      const css = compile(`@use 'color-emphasis'; .a { width: color-emphasis.value(medium); }`);
      expect(css).toContain('width: 54%;');
    });
  });

  describe('animation', () => {
    it('should emit custom properties', () => {
      const css = compile(`@use 'animation'; :root { @include animation.properties; }`);
      expect(css).toContain('--forge-animation-duration-short1: 50ms;');
      expect(css).toContain('--forge-animation-easing-standard: cubic-bezier(0.23, 1, 0.32, 1);');
    });
  });

  describe('border', () => {
    it('should create a variable reference', () => {
      const css = compile(`@use 'border'; .a { border-width: border.variable(thin); }`);
      expect(css).toContain('border-width: var(--forge-border-thin, 1px);');
    });
  });

  describe('shape', () => {
    it('should create a radius that scales with the shape factor', () => {
      const css = compile(`@use 'shape'; .a { @include shape.radius(medium); }`);
      expect(css).toContain('border-radius: calc(var(--forge-shape-medium, 4px) * var(--forge-shape-factor, 1));');
    });
  });

  describe('spacing', () => {
    it('should get a spacing value', () => {
      const css = compile(`@use 'spacing'; .a { margin: spacing.value(large); }`);
      expect(css).toContain('margin: 24px;');
    });

    it('should create a variable reference', () => {
      const css = compile(`@use 'spacing'; .a { margin: spacing.variable(medium); }`);
      expect(css).toContain('margin: var(--forge-spacing-medium, 16px);');
    });
  });

  describe('elevation', () => {
    it('should set a box shadow', () => {
      const css = compile(`@use 'elevation'; .a { @include elevation.box-shadow(1); }`);
      expect(css).toContain('box-shadow: 0px 2px 1px -1px rgba(0, 0, 0, 0.2), 0px 1px 1px 0px rgba(0, 0, 0, 0.14), 0px 1px 3px 0px rgba(0, 0, 0, 0.12);');
    });

    it('should set a z-index', () => {
      const css = compile(`@use 'elevation'; .a { @include elevation.z-index(dialog); }`);
      expect(css).toContain('z-index: var(--forge-z-index-dialog, 8);');
    });
  });

  describe('typography', () => {
    it('should emit the styles for a typography token', () => {
      const css = collapseWhitespace(compile(`@use 'typography'; .a { @include typography.style(body2); }`));
      expect(css).toContain('font-weight: var(--forge-typography-body2-font-weight, 400);');
      expect(css).toContain(
        'font-size: var(--forge-typography-body2-font-size, calc(var(--forge-typography-font-size, 1rem) * var(--forge-typography-body-font-size-scale, 1)));'
      );
    });

    it('should share scale custom properties between styles in the same family', () => {
      const css = collapseWhitespace(compile(`@use 'typography'; .a { @include typography.style(body1); } .b { @include typography.style(kbd); }`));
      expect(css).toContain('var(--forge-typography-body-font-size-scale, 0.875)');
      expect(css).toContain('var(--forge-typography-label-font-size-scale, 0.75)');
    });

    it('should not scale a line height that is not numeric', () => {
      const css = compile(`@use 'typography'; .a { @include typography.style(button); }`);
      expect(css).toContain('line-height: var(--forge-typography-button-line-height, normal);');
    });

    it('should throw for an invalid style', () => {
      expect(() => compile(`@use 'typography'; .a { @include typography.style(not-a-style); }`)).toThrow(/Invalid typography style/);
    });
  });

  describe('token utils', () => {
    it('should compute the dependent colors of a theme color', () => {
      const css = compile(
        `@use 'sass:map'; @use 'theme/token-utils'; $theme: token-utils.get-color-theme(test, #3f51b5, #ffffff); .a { color: map.get($theme, on-test); }`
      );
      expect(css).toContain('color: #ffffff;');
    });
  });

  describe('radix color palette', () => {
    it('should expose the light palette colors as variables', () => {
      const css = compile(`@use 'radix-color-palette' as palette; .a { color: palette.$indigo-9; }`);
      expect(css).toMatch(/color: oklch\(/);
    });

    it('should expose the dark palette colors as variables', () => {
      const css = compile(`@use 'radix-color-palette-dark' as palette; .a { color: palette.$indigo-9; }`);
      expect(css).toMatch(/color: oklch\(/);
    });
  });

  describe('radix theme', () => {
    it('should emit custom properties for the radix light theme', () => {
      const css = compile(`@use 'radix-theme'; :root { @include radix-theme.properties; }`);
      expect(css).toContain('--forge-theme-primary:');
      expect(css).toContain('--forge-theme-control-bg:');
      expect(css).toContain('--forge-theme-primary-container-maximum:');
    });

    it('should emit custom properties for the radix dark theme', () => {
      const css = compile(`@use 'radix-theme'; :root { @include radix-theme.properties-dark; }`);
      expect(css).toContain('--forge-theme-primary:');
      expect(css).toContain('--forge-theme-control-bg:');
    });

    it('should not change the default theme', () => {
      const css = compile(`@use 'theme'; :root { @include theme.properties; }`);
      expect(css).toContain('--forge-theme-primary: #3f51b5;');
      expect(css).not.toContain('--forge-theme-control-bg:');
    });
  });

  describe('generated files', () => {
    it('should be marked as generated', () => {
      expect(readFileSync(join(outputDir, 'tokens/_theme-light.scss'), 'utf-8')).toContain('generated by Style Dictionary');
    });
  });
});
