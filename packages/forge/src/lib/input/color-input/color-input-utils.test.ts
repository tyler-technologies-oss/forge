import { describe, expect, it } from 'vitest';
import { COLOR_INPUT_FORMATS } from './color-input-constants.js';
import { formatColor, parseColor, resolveColorFormat, toRgba } from './color-input-utils.js';

const canvas = document.createElement('canvas');
canvas.width = 1;
canvas.height = 1;
const context = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;

const renderWithBrowser = (css: string): number[] => {
  context.clearRect(0, 0, 1, 1);
  context.fillStyle = '#000';
  context.fillStyle = css;
  context.fillRect(0, 0, 1, 1);
  return Array.from(context.getImageData(0, 0, 1, 1).data.slice(0, 3));
};

const toChannels = (css: string): number[] => {
  const color = parseColor(css);
  if (!color) {
    throw new Error(`Could not parse ${css}`);
  }
  const { r, g, b } = toRgba(color);
  return [r, g, b];
};

const expectClose = (actual: number[], expected: number[], tolerance = 1): void => {
  actual.forEach((channel, index) => expect(Math.abs(channel - expected[index])).toBeLessThanOrEqual(tolerance));
};

const SAMPLE_COLORS = [
  'hsl(210 50% 40%)',
  'hwb(210 20% 30%)',
  'lab(52 40 -30)',
  'lch(52 50 300)',
  'oklab(0.6 0.1 -0.1)',
  'oklch(0.6 0.15 250)',
  'color(display-p3 0.2 0.5 0.8)',
  'color(srgb 0.2 0.5 0.8)',
  'color(srgb-linear 0.1 0.3 0.6)',
  'color(xyz-d50 0.2 0.3 0.4)',
  'color(xyz-d65 0.2 0.3 0.4)',
  'color(xyz 0.2 0.3 0.4)'
];

describe('parseColor', () => {
  it.each(SAMPLE_COLORS)('should resolve %s to the same color as the browser', css => {
    expectClose(toChannels(css), renderWithBrowser(css));
  });

  it('should parse hex colors of every length', () => {
    expect(toChannels('#1a73e8')).toEqual([26, 115, 232]);
    expect(toChannels('#1AE')).toEqual([17, 170, 238]);
    expect(parseColor('#1a73e880')?.a).toBeCloseTo(0.502, 2);
    expect(parseColor('#1ae8')?.a).toBeCloseTo(0.533, 2);
  });

  it('should parse the legacy comma syntax', () => {
    expect(toChannels('rgb(26, 115, 232)')).toEqual([26, 115, 232]);
    expect(parseColor('rgba(26, 115, 232, 0.5)')?.a).toBe(0.5);
    expect(toChannels('hsl(210, 50%, 40%)')).toEqual(toChannels('hsl(210 50% 40%)'));
  });

  it('should parse percentages, hue units, and alpha', () => {
    expect(toChannels('rgb(100% 0% 0%)')).toEqual([255, 0, 0]);
    expect(toChannels('hsl(0.5turn 100% 50%)')).toEqual(toChannels('hsl(180deg 100% 50%)'));
    expect(parseColor('rgb(0 0 0 / 25%)')?.a).toBe(0.25);
  });

  it('should be case and whitespace insensitive', () => {
    expect(toChannels('  RGB( 26   115 232 )  ')).toEqual([26, 115, 232]);
  });

  it('should parse named colors and transparent using the browser', () => {
    expect(toChannels('rebeccapurple')).toEqual([102, 51, 153]);
    expect(parseColor('transparent')?.a).toBe(0);
  });

  it('should parse color-mix using the browser', () => {
    expectClose(toChannels('color-mix(in srgb, red, blue)'), renderWithBrowser('color-mix(in srgb, red, blue)'));
  });

  it.each([
    '',
    'not a color',
    '#12',
    '#12345',
    'rgb(1 2)',
    'rgb(1 2 3 4)',
    'rgb(1, 2, 3 / 0.5)',
    'rgb(a b c)',
    'hsl(0 0 0 0 0)',
    'color(unknown 1 1 1)',
    'color(srgb 1 1)',
    'lab(1 2)'
  ])('should reject %j', text => {
    expect(parseColor(text)).toBeNull();
  });

  it.each(['currentcolor', 'inherit', 'initial', 'var(--color)', 'constructor', 'color(constructor 1 1 1)'])('should not treat %s as a color', text => {
    expect(parseColor(text)).toBeNull();
  });
});

describe('formatColor', () => {
  const color = parseColor('rgb(26 115 232 / 0.5)') as NonNullable<ReturnType<typeof parseColor>>;

  it('should write the supported formats in the modern syntax', () => {
    expect(formatColor(color, 'hex', false)).toBe('#1a73e8');
    expect(formatColor(color, 'rgb', false)).toBe('rgb(26 115 232)');
    expect(formatColor(color, 'hsl', false)).toBe('hsl(214 82% 51%)');
    expect(formatColor(color, 'hwb', false)).toBe('hwb(214 10% 9%)');
    expect(formatColor(color, 'srgb', false)).toBe('color(srgb 0.102 0.451 0.9098)');
  });

  it('should write the alpha channel only when alpha is enabled and the color is translucent', () => {
    expect(formatColor(color, 'hex', true)).toBe('#1a73e880');
    expect(formatColor(color, 'rgb', true)).toBe('rgb(26 115 232 / 0.5)');
    expect(formatColor(color, 'oklch', true)).toMatch(/ \/ 0\.5\)$/);
    expect(formatColor({ ...color, a: 1 }, 'rgb', true)).toBe('rgb(26 115 232)');
  });

  it('should fall back to hex for an unsupported format', () => {
    expect(formatColor(color, 'cmyk', false)).toBe('#1a73e8');
    expect(resolveColorFormat(' RGB ')).toBe('rgb');
    expect(resolveColorFormat('')).toBe('hex');
  });

  it('should clamp colors outside of the sRGB gamut for sRGB formats', () => {
    const wide = parseColor('color(display-p3 0 1 0)') as NonNullable<ReturnType<typeof parseColor>>;
    expect(formatColor(wide, 'hex', false)).toBe('#00ff00');
    expect(formatColor(wide, 'display-p3', false)).toBe('color(display-p3 0 1 0)');
  });

  it('should write achromatic colors with a zero hue', () => {
    const gray = parseColor('#808080') as NonNullable<ReturnType<typeof parseColor>>;
    expect(formatColor(gray, 'hsl', false)).toBe('hsl(0 0% 50%)');
    expect(formatColor(gray, 'lch', false)).toMatch(/^lch\([\d.]+ 0 0\)$/);
    expect(formatColor(gray, 'oklch', false)).toMatch(/^oklch\([\d.]+ 0 0\)$/);
  });

  describe.each([...COLOR_INPUT_FORMATS])('%s', format => {
    it.each(['#1a73e8', '#e8341a', '#7a1ae8', '#cccc33', '#000000', '#ffffff'])('should round trip %s through the browser', hex => {
      const original = parseColor(hex) as NonNullable<ReturnType<typeof parseColor>>;
      const text = formatColor(original, format, true);
      const tolerance = format === 'hsl' || format === 'hwb' ? 3 : 1;
      expectClose(renderWithBrowser(text), toChannels(hex), tolerance);
      expectClose(toChannels(text), toChannels(hex), tolerance);
    });
  });
});
