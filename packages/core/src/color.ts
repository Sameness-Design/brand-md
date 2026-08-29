/**
 * Colour maths, ported from the platform's `SystemBlockNormalizer` — which in
 * turn mirrors the editor's `colorUtils.js`, so the export and the UI agree on
 * every displayed value.
 *
 * Everything here derives from the hex alone. No colour value in an export is
 * ever invented: if the hex will not parse, the field is absent rather than
 * approximated.
 */

import { EMPTY_ARRAY, phpRound, str } from './php.js';

/** Normalize a stored hex (which may omit the leading `#`) to `#RRGGBB`. */
export function normalizeHex(value: unknown): string | null {
  const hex = str(value);

  if (hex === '') {
    return null;
  }

  return hex.startsWith('#') ? hex : `#${hex}`;
}

/** Parse a hex into an `[r, g, b]` triple, or null when it is not 6 digits. */
export function hexToRgb(hex: string): [number, number, number] | null {
  const raw = hex.replace(/^#+/, '');

  if (!/^[0-9a-fA-F]{6}$/.test(raw)) {
    return null;
  }

  return [
    parseInt(raw.slice(0, 2), 16),
    parseInt(raw.slice(2, 4), 16),
    parseInt(raw.slice(4, 6), 16),
  ];
}

export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rf = r / 255;
  const gf = g / 255;
  const bf = b / 255;
  const max = Math.max(rf, gf, bf);
  const min = Math.min(rf, gf, bf);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rf) {
      h = ((gf - bf) / d + (gf < bf ? 6 : 0)) / 6;
    } else if (max === gf) {
      h = ((bf - rf) / d + 2) / 6;
    } else {
      h = ((rf - gf) / d + 4) / 6;
    }
  }

  return [phpRound(h * 360), phpRound(s * 100), phpRound(l * 100)];
}

export function rgbToHsb(r: number, g: number, b: number): [number, number, number] {
  const rf = r / 255;
  const gf = g / 255;
  const bf = b / 255;
  const max = Math.max(rf, gf, bf);
  const min = Math.min(rf, gf, bf);
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  let h = 0;

  if (d !== 0) {
    if (max === rf) {
      // PHP `fmod` truncates toward zero, which `%` also does in JavaScript.
      h = ((gf - bf) / d) % 6;
    } else if (max === gf) {
      h = (bf - rf) / d + 2;
    } else {
      h = (rf - gf) / d + 4;
    }
    h = phpRound(h * 60);
    if (h < 0) {
      h += 360;
    }
  }

  return [Math.trunc(h), phpRound(s * 100), phpRound(max * 100)];
}

export function rgbToCmyk(r: number, g: number, b: number): [number, number, number, number] {
  const rf = r / 255;
  const gf = g / 255;
  const bf = b / 255;
  const k = 1 - Math.max(rf, gf, bf);

  if (k === 1) {
    return [0, 0, 0, 100];
  }

  return [
    phpRound(((1 - rf - k) / (1 - k)) * 100),
    phpRound(((1 - gf - k) / (1 - k)) * 100),
    phpRound(((1 - bf - k) / (1 - k)) * 100),
    phpRound(k * 100),
  ];
}

/**
 * The copy-ready CSS colour formats for a hex. Falls back to just the hex when
 * the value is not a resolvable 6-digit hex.
 */
export function colorFormats(hex: string): Record<string, string | null> {
  const rgb = hexToRgb(hex);

  if (rgb === null) {
    return { hex };
  }

  const [r, g, b] = rgb;
  const [h, s, l] = rgbToHsl(r, g, b);
  const [hh, sb, bb] = rgbToHsb(r, g, b);
  const [c, m, y, k] = rgbToCmyk(r, g, b);

  return {
    hex,
    rgb: `rgb(${r}, ${g}, ${b})`,
    hsl: `hsl(${h}, ${s}%, ${l}%)`,
    hsb: `hsb(${hh}, ${sb}%, ${bb}%)`,
    cmyk: `cmyk(${c}%, ${m}%, ${y}%, ${k}%)`,
  };
}

function relativeLuminance(r: number, g: number, b: number): number {
  const channel = (v: number): number => {
    const c = v / 255;

    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };

  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(
  rgb1: [number, number, number],
  rgb2: [number, number, number],
): number {
  const l1 = relativeLuminance(...rgb1);
  const l2 = relativeLuminance(...rgb2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return phpRound(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

/**
 * WCAG contrast facts derived purely from the hex. `recommended_text_color` is
 * the higher-contrast of black or white for text placed on this colour.
 */
export function colorAccessibility(hex: string): Record<string, unknown> | never[] {
  const rgb = hexToRgb(hex);

  if (rgb === null) {
    return EMPTY_ARRAY;
  }

  const onWhite = contrastRatio(rgb, [255, 255, 255]);
  const onBlack = contrastRatio(rgb, [0, 0, 0]);

  return {
    contrast_on_white: onWhite,
    contrast_on_black: onBlack,
    wcag_aa_on_white: onWhite >= 4.5,
    wcag_aaa_on_white: onWhite >= 7.0,
    wcag_aa_on_black: onBlack >= 4.5,
    recommended_text_color: onBlack >= onWhite ? '#000000' : '#FFFFFF',
  };
}

/**
 * Best-effort hue family bucketed from the HSL wheel, used when no AI semantic
 * layer has supplied one. Low-saturation and near-black/white values read as
 * neutral; dark oranges read as brown.
 */
export function hueFamilyFromHex(hex: string | null): string {
  const rgb = hex !== null ? hexToRgb(hex) : null;

  if (rgb === null) {
    return '';
  }

  const [h, s, l] = rgbToHsl(...rgb);

  if (s <= 12 || l <= 8 || l >= 95) {
    return 'neutral';
  }

  if (h >= 15 && h < 45 && l < 40) {
    return 'brown';
  }

  if (h < 15 || h >= 345) return 'red';
  if (h < 45) return 'orange';
  if (h < 70) return 'yellow';
  if (h < 160) return 'green';
  if (h < 200) return 'cyan';
  if (h < 255) return 'blue';
  if (h < 290) return 'purple';

  return 'magenta';
}
