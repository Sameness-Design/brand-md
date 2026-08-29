/**
 * PHP value semantics, reproduced exactly.
 *
 * The reference implementation of this contract is PHP, and its coercion rules
 * leak into the output: `(object) []` serialises as `{}` while `array_filter()`
 * that removes everything serialises as `[]`. A consumer written against the
 * platform's JSON will trip on the difference, so these helpers keep the two
 * apart rather than smoothing them over.
 */

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

/** An empty PHP array, which `json_encode` renders as `[]`, not `{}`. */
export const EMPTY_ARRAY: never[] = [];

/** `(object) []` — an empty PHP object, which renders as `{}`. */
export function emptyObject(): Record<string, never> {
  return {};
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** PHP `is_array()` — true for both lists and maps. */
export function isPhpArray(value: unknown): value is unknown[] | Record<string, unknown> {
  return Array.isArray(value) || isRecord(value);
}

/** PHP `is_numeric()` — numbers, and strings that parse cleanly as numbers. */
export function isNumeric(value: unknown): boolean {
  if (typeof value === 'number') {
    return Number.isFinite(value);
  }
  if (typeof value !== 'string') {
    return false;
  }
  const trimmed = value.trim();

  return trimmed !== '' && Number.isFinite(Number(trimmed));
}

/** PHP `(int)` — truncates toward zero, non-numeric becomes 0. */
export function toInt(value: unknown): number {
  if (!isNumeric(value)) {
    return 0;
  }
  return Math.trunc(Number(value));
}

/** PHP `(float)` — non-numeric becomes 0.0. */
export function toFloat(value: unknown): number {
  return isNumeric(value) ? Number(value) : 0;
}

/** PHP `(bool)` — the falsy set is `false, 0, 0.0, '', '0', [], null`. */
export function toBool(value: unknown): boolean {
  if (typeof value === 'string') {
    return value !== '' && value !== '0';
  }
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  if (isRecord(value)) {
    return Object.keys(value).length > 0;
  }
  return Boolean(value);
}

/**
 * PHP `round()` — half away from zero, unlike `Math.round()` which rounds half
 * toward positive infinity. The two disagree only on negative halves, which is
 * exactly the kind of difference that shows up once in production and never in
 * a test.
 */
export function phpRound(value: number, precision = 0): number {
  const factor = 10 ** precision;
  const scaled = value * factor;
  const rounded = scaled < 0 ? -Math.round(-scaled) : Math.round(scaled);

  return rounded / factor;
}

/** PHP `trim()` on a string value; anything else becomes `''`. */
export function str(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** The trimmed, non-empty string members of a list (drops non-strings and blanks). */
export function strList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((v) => (typeof v === 'string' ? v.trim() : '')).filter((v) => v !== '');
}

/** PHP `is_array($v) ? $v : []`, normalised to a list. */
export function arrList(value: unknown): unknown[] {
  if (Array.isArray(value)) {
    return value;
  }
  if (isRecord(value)) {
    return Object.values(value);
  }
  return [];
}

/** PHP `is_array($v) ? $v : []`, normalised to a map. */
export function arrMap(value: unknown): Record<string, unknown> {
  if (isRecord(value)) {
    return value;
  }
  if (Array.isArray(value)) {
    return { ...value };
  }
  return {};
}

/**
 * PHP `is_array($v) ? $v : []` with the shape left alone — a map stays a map and
 * renders as `{}`, anything else becomes the empty array and renders as `[]`.
 * Use this wherever the PHP calls bare `arr()` without an `(object)` cast.
 */
export function arrRaw(value: unknown): unknown[] | Record<string, unknown> {
  return isPhpArray(value) ? value : EMPTY_ARRAY;
}

/** The members of a list that are themselves arrays — PHP `array_filter($x, 'is_array')`. */
export function arrayMembers(value: unknown): Record<string, unknown>[] {
  return arrList(value).filter(isRecord);
}

/**
 * PHP `array_filter()` over a map: keys whose values fail the predicate are
 * dropped, and a map that loses every key becomes `[]` rather than `{}`.
 * Reproducing that is the whole point of this function.
 */
export function compact(
  entries: Record<string, unknown>,
  keep: (value: unknown) => boolean = (v) => toBool(v),
): Record<string, unknown> | never[] {
  const out: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(entries)) {
    if (keep(value)) {
      out[key] = value;
    }
  }

  return Object.keys(out).length === 0 ? EMPTY_ARRAY : out;
}

/** The `!== ''` predicate used throughout the normalizer. */
export const notEmptyString = (v: unknown): boolean => v !== '';

/** The `!== '' && !== []` predicate used by the colour combination normalizer. */
export const notEmptyValue = (v: unknown): boolean =>
  v !== '' && !(Array.isArray(v) && v.length === 0);

/** PHP `?:` — falls back when the left side is falsy, not merely null. */
export function or<T>(value: string, fallback: T): string | T {
  return value !== '' ? value : fallback;
}

/**
 * Stable, lowercase key from a display name, for map-keyed contract shapes.
 *
 * Note the fallback: an empty input returns `'channel'`, not `''`. That looks
 * like a bug in the platform and is load-bearing — a misuse rule with a blank
 * type keys off `'channel'` in the shipped export, so changing it here would
 * break parity, not fix it.
 */
export function slug(value: string): string {
  const slugged = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

  return slugged === '' ? 'channel' : slugged;
}
