import { COLOR_INPUT_DEFAULT_FORMAT, COLOR_INPUT_FORMATS, ColorInputFormat } from './color-input-constants.js';

/** A color in gamma-encoded sRGB. The red, green, and blue channels are 0 to 1 inside of the sRGB gamut, and can fall outside of it for wide-gamut colors. */
export interface Color {
  r: number;
  g: number;
  b: number;
  a: number;
}

type Vec3 = [number, number, number];
type Matrix = readonly [Vec3, Vec3, Vec3];

const SRGB_TO_XYZ_D65: Matrix = [
  [0.41239079926595934, 0.357584339383878, 0.1804807884018343],
  [0.21263900587151027, 0.715168678767756, 0.07219231536073371],
  [0.01933081871559182, 0.11919477979462598, 0.9505321522496607]
];

const XYZ_D65_TO_SRGB: Matrix = [
  [3.2409699419045226, -1.537383177570094, -0.4986107602930034],
  [-0.9692436362808796, 1.8759675015077202, 0.04155505740717559],
  [0.05563007969699366, -0.20397695888897652, 1.0569715142428786]
];

const XYZ_D65_TO_D50: Matrix = [
  [1.0479298208405488, 0.022946793341019088, -0.05019222954313557],
  [0.029627815688159344, 0.990434484573249, -0.01707382502938514],
  [-0.009243058152591178, 0.015055144896577895, 0.7518742899580008]
];

const XYZ_D50_TO_D65: Matrix = [
  [0.9554734527042182, -0.023098536874261423, 0.0632593086610217],
  [-0.028369706963208136, 1.0099954580058226, 0.021041398966943008],
  [0.012314001688319899, -0.020507696433477912, 1.3303659366080753]
];

const DISPLAY_P3_TO_XYZ_D65: Matrix = [
  [0.4865709486482162, 0.26566769316909306, 0.1982172852343625],
  [0.2289745640697488, 0.6917385218365064, 0.079286914093745],
  [0, 0.04511338185890264, 1.043944368900976]
];

const XYZ_D65_TO_DISPLAY_P3: Matrix = [
  [2.493496911941425, -0.9313836179191239, -0.40271078445071684],
  [-0.8294889695615747, 1.7626640603183463, 0.023624685841943577],
  [0.03584583024378447, -0.07617238926804182, 0.9568845240076872]
];

const D50_WHITE: Vec3 = [0.3457 / 0.3585, 1, (1 - 0.3457 - 0.3585) / 0.3585];
const LAB_EPSILON = 216 / 24389;
const LAB_KAPPA = 24389 / 27;
const BYTE_MAX = 255;
const HUE_TURN = 360;
const ALPHA_DECIMALS = 2;
const LAB_PERCENT_BASE = 100;
const LAB_AB_PERCENT_BASE = 125;
const LCH_CHROMA_PERCENT_BASE = 150;
const OKLAB_AB_PERCENT_BASE = 0.4;

const NUMBER_PATTERN = '[+-]?(?:\\d+\\.?\\d*|\\.\\d+)(?:e[+-]?\\d+)?';
const NUMBER = new RegExp(`^${NUMBER_PATTERN}$`);
const HUE = new RegExp(`^(${NUMBER_PATTERN})(deg|grad|rad|turn)?$`);
const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/;
const FUNCTION = /^([a-z]+)\((.*)\)$/s;
const BROWSER_KEYWORD = /^[a-z]+$/;
const NON_COLOR_KEYWORDS = /^(?:currentcolor|inherit|initial|unset|revert|revert-layer)$/;

const multiply = (matrix: Matrix, [x, y, z]: Vec3): Vec3 => [
  matrix[0][0] * x + matrix[0][1] * y + matrix[0][2] * z,
  matrix[1][0] * x + matrix[1][1] * y + matrix[1][2] * z,
  matrix[2][0] * x + matrix[2][1] * y + matrix[2][2] * z
];

const mapVec3 = ([x, y, z]: Vec3, fn: (value: number) => number): Vec3 => [fn(x), fn(y), fn(z)];

const srgbToLinear = (value: number): number => {
  const magnitude = Math.abs(value);
  return magnitude <= 0.04045 ? value / 12.92 : Math.sign(value) * ((magnitude + 0.055) / 1.055) ** 2.4;
};

const linearToSrgb = (value: number): number => {
  const magnitude = Math.abs(value);
  return magnitude <= 0.0031308 ? value * 12.92 : Math.sign(value) * (1.055 * magnitude ** (1 / 2.4) - 0.055);
};

const labToXyzD50 = (lightness: number, a: number, b: number): Vec3 => {
  const fy = (lightness + 16) / 116;
  const fx = a / 500 + fy;
  const fz = fy - b / 200;
  const x = fx ** 3 > LAB_EPSILON ? fx ** 3 : (116 * fx - 16) / LAB_KAPPA;
  const y = lightness > LAB_KAPPA * LAB_EPSILON ? fy ** 3 : lightness / LAB_KAPPA;
  const z = fz ** 3 > LAB_EPSILON ? fz ** 3 : (116 * fz - 16) / LAB_KAPPA;
  return [x * D50_WHITE[0], y * D50_WHITE[1], z * D50_WHITE[2]];
};

const xyzD50ToLab = (xyz: Vec3): Vec3 => {
  const [fx, fy, fz] = xyz.map((value, index) => {
    const t = value / D50_WHITE[index];
    return t > LAB_EPSILON ? Math.cbrt(t) : (LAB_KAPPA * t + 16) / 116;
  });
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
};

const oklabToLinearSrgb = (lightness: number, a: number, b: number): Vec3 => {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  ];
};

const linearSrgbToOklab = ([r, g, b]: Vec3): Vec3 => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  ];
};

interface ColorSpace {
  decode(values: Vec3): Vec3;
  encode(linearSrgb: Vec3): Vec3;
}

const COLOR_SPACES = new Map<string, ColorSpace>(
  Object.entries({
    srgb: {
      decode: values => mapVec3(values, srgbToLinear),
      encode: values => mapVec3(values, linearToSrgb)
    },
    'srgb-linear': {
      decode: values => values,
      encode: values => values
    },
    'display-p3': {
      decode: values => multiply(XYZ_D65_TO_SRGB, multiply(DISPLAY_P3_TO_XYZ_D65, mapVec3(values, srgbToLinear))),
      encode: values => mapVec3(multiply(XYZ_D65_TO_DISPLAY_P3, multiply(SRGB_TO_XYZ_D65, values)), linearToSrgb)
    },
    'xyz-d65': {
      decode: values => multiply(XYZ_D65_TO_SRGB, values),
      encode: values => multiply(SRGB_TO_XYZ_D65, values)
    },
    'xyz-d50': {
      decode: values => multiply(XYZ_D65_TO_SRGB, multiply(XYZ_D50_TO_D65, values)),
      encode: values => multiply(XYZ_D65_TO_D50, multiply(SRGB_TO_XYZ_D65, values))
    }
  })
);
COLOR_SPACES.set('xyz', COLOR_SPACES.get('xyz-d65') as ColorSpace);

const xyzD50ToSrgb = (xyz: Vec3): Vec3 => mapVec3(multiply(XYZ_D65_TO_SRGB, multiply(XYZ_D50_TO_D65, xyz)), linearToSrgb);

const srgbToXyzD50 = (linear: Vec3): Vec3 => multiply(XYZ_D65_TO_D50, multiply(SRGB_TO_XYZ_D65, linear));

const toLinearSrgb = ({ r, g, b }: Color): Vec3 => [srgbToLinear(r), srgbToLinear(g), srgbToLinear(b)];

const clamp = (value: number, min = 0, max = 1): number => Math.min(max, Math.max(min, value));

const normalizeHue = (hue: number): number => ((hue % HUE_TURN) + HUE_TURN) % HUE_TURN;

const parseHexColor = (text: string): Color | null => {
  if (!HEX.test(text)) {
    return null;
  }
  const digits = text.slice(1);
  const expanded = digits.length <= 4 ? [...digits].map(digit => `${digit}${digit}`).join('') : digits;
  const [r, g, b, a = BYTE_MAX] = expanded.match(/../g)?.map(pair => parseInt(pair, 16)) ?? [];
  return { r: r / BYTE_MAX, g: g / BYTE_MAX, b: b / BYTE_MAX, a: a / BYTE_MAX };
};

const resolveNumber = (token: string | undefined, percentBase: number): number | null => {
  if (token === undefined) {
    return null;
  }
  if (token === 'none') {
    return 0;
  }
  if (token.endsWith('%')) {
    const percent = token.slice(0, -1);
    return NUMBER.test(percent) ? (Number(percent) / 100) * percentBase : null;
  }
  return NUMBER.test(token) ? Number(token) : null;
};

const resolveHue = (token: string | undefined): number | null => {
  if (token === undefined) {
    return null;
  }
  if (token === 'none') {
    return 0;
  }
  const match = HUE.exec(token);
  if (!match) {
    return null;
  }
  const value = Number(match[1]);
  switch (match[2]) {
    case 'grad':
      return value * 0.9;
    case 'rad':
      return (value * 180) / Math.PI;
    case 'turn':
      return value * HUE_TURN;
    default:
      return value;
  }
};

interface FunctionArguments {
  components: string[];
  alpha: string | undefined;
}

const splitArguments = (body: string, allowLegacy: boolean): FunctionArguments | null => {
  const parts = body.split('/');
  if (parts.length > 2) {
    return null;
  }
  const [main, alpha] = parts;
  if (main.includes(',')) {
    if (!allowLegacy || alpha !== undefined) {
      return null;
    }
    const tokens = main.split(',').map(token => token.trim());
    return tokens.length === 4 ? { components: tokens.slice(0, 3), alpha: tokens[3] } : { components: tokens, alpha: undefined };
  }
  if (alpha !== undefined && !alpha.trim()) {
    return null;
  }
  return { components: main.trim().split(/\s+/), alpha: alpha?.trim() };
};

const hslToSrgb = (hue: number, saturation: number, lightness: number): Vec3 => {
  const chroma = saturation * Math.min(lightness, 1 - lightness);
  const channel = (offset: number): number => {
    const k = (offset + normalizeHue(hue) / 30) % 12;
    return lightness - chroma * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [channel(0), channel(8), channel(4)];
};

const hwbToSrgb = (hue: number, whiteness: number, blackness: number): Vec3 => {
  if (whiteness + blackness >= 1) {
    const gray = whiteness / (whiteness + blackness);
    return [gray, gray, gray];
  }
  const [r, g, b] = hslToSrgb(hue, 1, 0.5);
  const scale = 1 - whiteness - blackness;
  return [r * scale + whiteness, g * scale + whiteness, b * scale + whiteness];
};

const polarToRectangular = (chroma: number, hue: number): [number, number] => {
  const radians = (normalizeHue(hue) * Math.PI) / 180;
  return [chroma * Math.cos(radians), chroma * Math.sin(radians)];
};

const buildColor = (rgb: Vec3, alphaToken: string | undefined): Color | null => {
  const alpha = alphaToken === undefined ? 1 : resolveNumber(alphaToken, 1);
  return alpha === null ? null : { r: rgb[0], g: rgb[1], b: rgb[2], a: clamp(alpha) };
};

const parseFunction = (name: string, body: string): Color | null => {
  const legacy = ['rgb', 'rgba', 'hsl', 'hsla'].includes(name);
  const args = splitArguments(body, legacy);
  if (!args) {
    return null;
  }
  const { components, alpha } = args;

  if (name === 'color') {
    const space = COLOR_SPACES.get(components[0]);
    const values = components.slice(1).map(token => resolveNumber(token, 1));
    if (!space || values.length !== 3 || values.some(value => value === null)) {
      return null;
    }
    return buildColor(mapVec3(space.decode(values as Vec3), linearToSrgb), alpha);
  }

  if (components.length !== 3) {
    return null;
  }
  const [first, second, third] = components;

  switch (name) {
    case 'rgb':
    case 'rgba': {
      const channels = components.map(token => resolveNumber(token, BYTE_MAX));
      return channels.some(value => value === null)
        ? null
        : buildColor(
            mapVec3(channels as Vec3, value => value / BYTE_MAX),
            alpha
          );
    }
    case 'hsl':
    case 'hsla':
    case 'hwb': {
      const hue = resolveHue(first);
      const x = resolveNumber(second, 100);
      const y = resolveNumber(third, 100);
      if (hue === null || x === null || y === null) {
        return null;
      }
      return buildColor(name === 'hwb' ? hwbToSrgb(hue, x / 100, y / 100) : hslToSrgb(hue, clamp(x / 100), clamp(y / 100)), alpha);
    }
    case 'lab': {
      const lightness = resolveNumber(first, LAB_PERCENT_BASE);
      const a = resolveNumber(second, LAB_AB_PERCENT_BASE);
      const b = resolveNumber(third, LAB_AB_PERCENT_BASE);
      return lightness === null || a === null || b === null ? null : buildColor(xyzD50ToSrgb(labToXyzD50(lightness, a, b)), alpha);
    }
    case 'lch': {
      const lightness = resolveNumber(first, LAB_PERCENT_BASE);
      const chroma = resolveNumber(second, LCH_CHROMA_PERCENT_BASE);
      const hue = resolveHue(third);
      if (lightness === null || chroma === null || hue === null) {
        return null;
      }
      const [a, b] = polarToRectangular(chroma, hue);
      return buildColor(xyzD50ToSrgb(labToXyzD50(lightness, a, b)), alpha);
    }
    case 'oklab': {
      const lightness = resolveNumber(first, 1);
      const a = resolveNumber(second, OKLAB_AB_PERCENT_BASE);
      const b = resolveNumber(third, OKLAB_AB_PERCENT_BASE);
      return lightness === null || a === null || b === null ? null : buildColor(mapVec3(oklabToLinearSrgb(lightness, a, b), linearToSrgb), alpha);
    }
    case 'oklch': {
      const lightness = resolveNumber(first, 1);
      const chroma = resolveNumber(second, OKLAB_AB_PERCENT_BASE);
      const hue = resolveHue(third);
      if (lightness === null || chroma === null || hue === null) {
        return null;
      }
      const [a, b] = polarToRectangular(chroma, hue);
      return buildColor(mapVec3(oklabToLinearSrgb(lightness, a, b), linearToSrgb), alpha);
    }
    default:
      return null;
  }
};

const parseSyntax = (text: string): Color | null => {
  if (text.startsWith('#')) {
    return parseHexColor(text);
  }
  const match = FUNCTION.exec(text);
  return match ? parseFunction(match[1], match[2]) : null;
};

const parseWithBrowser = (text: string): Color | null => {
  const isKeyword = BROWSER_KEYWORD.test(text) && !NON_COLOR_KEYWORDS.test(text);
  if (!(isKeyword || text.startsWith('color-mix(')) || typeof document === 'undefined' || !document.body || !CSS.supports('color', text)) {
    return null;
  }
  const probe = document.createElement('span');
  probe.style.color = text;
  document.body.append(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  return parseSyntax(resolved.trim().toLowerCase());
};

/**
 * Parses a CSS color: a hex color, one of the color functions (`rgb()`, `hsl()`, `hwb()`, `lab()`, `lch()`, `oklab()`, `oklch()`, `color()`),
 * a named color, `transparent`, or `color-mix()`. Returns `null` for text that is not a color.
 */
export const parseColor = (text: string): Color | null => {
  const normalized = text.trim().toLowerCase();
  if (!normalized) {
    return null;
  }
  return parseSyntax(normalized) ?? parseWithBrowser(normalized);
};

/** Whether `format` is one of the formats that a color can be written in. */
export const isColorInputFormat = (format: string): format is ColorInputFormat => (COLOR_INPUT_FORMATS as readonly string[]).includes(format);

/** Normalizes `format`, falling back to the default when it is not a supported format. */
export const resolveColorFormat = (format: string): ColorInputFormat => {
  const normalized = format.trim().toLowerCase();
  return isColorInputFormat(normalized) ? normalized : (COLOR_INPUT_DEFAULT_FORMAT as ColorInputFormat);
};

/** The color as 8-bit red, green, and blue channels clamped to the sRGB gamut, and an alpha of 0 to 1. */
export const toRgba = (color: Color): { r: number; g: number; b: number; a: number } => ({
  r: Math.round(clamp(color.r) * BYTE_MAX),
  g: Math.round(clamp(color.g) * BYTE_MAX),
  b: Math.round(clamp(color.b) * BYTE_MAX),
  a: clamp(color.a)
});

const round = (value: number, places: number): string => `${Number(value.toFixed(places))}`;

const toHsl = (color: Color): { h: number; s: number; l: number; w: number; b: number } => {
  const r = clamp(color.r);
  const g = clamp(color.g);
  const b = clamp(color.b);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const l = (max + min) / 2;
  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (delta !== 0) {
    if (max === r) {
      h = (g - b) / delta + (g < b ? 6 : 0);
    } else if (max === g) {
      h = (b - r) / delta + 2;
    } else {
      h = (r - g) / delta + 4;
    }
  }
  return { h: h * 60, s, l, w: min, b: 1 - max };
};

const toPolar = (a: number, b: number, places: number): [string, string] => {
  const chroma = round(Math.hypot(a, b), places);
  const hue = Number(chroma) === 0 ? 0 : normalizeHue((Math.atan2(b, a) * 180) / Math.PI);
  return [chroma, round(hue, 2)];
};

/**
 * Writes a color as text in a CSS color format, using the modern space-separated syntax. The alpha channel is only written when `alpha` is
 * `true` and the color is not fully opaque. Colors outside of the sRGB gamut are clamped for the `hex`, `rgb`, `hsl`, and `hwb` formats.
 * @param color The color to write.
 * @param format One of `COLOR_INPUT_FORMATS`. Anything else is written as the default format.
 * @param alpha Whether to write the alpha channel.
 */
export const formatColor = (color: Color, format: string, alpha: boolean): string => {
  const resolved = resolveColorFormat(format);
  const suffix = alpha && color.a < 1 ? ` / ${round(clamp(color.a), ALPHA_DECIMALS)}` : '';
  const linear = toLinearSrgb(color);

  switch (resolved) {
    case 'hex': {
      const { r, g, b, a } = toRgba(color);
      const channels = [r, g, b, ...(alpha && a < 1 ? [Math.round(a * BYTE_MAX)] : [])];
      return `#${channels.map(channel => channel.toString(16).padStart(2, '0')).join('')}`;
    }
    case 'rgb': {
      const { r, g, b } = toRgba(color);
      return `rgb(${r} ${g} ${b}${suffix})`;
    }
    case 'hsl': {
      const { h, s, l } = toHsl(color);
      return `hsl(${round(h, 0)} ${round(s * 100, 0)}% ${round(l * 100, 0)}%${suffix})`;
    }
    case 'hwb': {
      const { h, w, b } = toHsl(color);
      return `hwb(${round(h, 0)} ${round(w * 100, 0)}% ${round(b * 100, 0)}%${suffix})`;
    }
    case 'lab': {
      const [l, a, b] = xyzD50ToLab(srgbToXyzD50(linear));
      return `lab(${round(l, 2)} ${round(a, 2)} ${round(b, 2)}${suffix})`;
    }
    case 'lch': {
      const [l, a, b] = xyzD50ToLab(srgbToXyzD50(linear));
      const [chroma, hue] = toPolar(a, b, 2);
      return `lch(${round(l, 2)} ${chroma} ${hue}${suffix})`;
    }
    case 'oklab': {
      const [l, a, b] = linearSrgbToOklab(linear);
      return `oklab(${round(l, 4)} ${round(a, 4)} ${round(b, 4)}${suffix})`;
    }
    case 'oklch': {
      const [l, a, b] = linearSrgbToOklab(linear);
      const [chroma, hue] = toPolar(a, b, 4);
      return `oklch(${round(l, 4)} ${chroma} ${hue}${suffix})`;
    }
    default: {
      const values = (COLOR_SPACES.get(resolved) as ColorSpace).encode(linear);
      return `color(${resolved} ${values.map(value => round(value, 4)).join(' ')}${suffix})`;
    }
  }
};
