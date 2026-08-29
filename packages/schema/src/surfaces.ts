import { SURFACE_CONFIG, type SurfaceDefault, type SurfaceSpec } from './surfaces.data.js';

export { SURFACE_CONFIG };
export type { SurfaceConfig, SurfaceDefault, SurfaceDeliverable, SurfaceSpec } from './surfaces.data.js';

const byKey = new Map(SURFACE_CONFIG.defaults.map((s) => [s.key, s]));

function resolve(value: string): string {
  const key = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

  return SURFACE_CONFIG.aliases[key] ?? key;
}

/** Canonical surface keys, in canonical order. */
export function surfaceKeys(): string[] {
  return SURFACE_CONFIG.defaults.map((s) => s.key);
}

/** Surfaces relevant to a media type, in canonical order. Pass null for all. */
export function surfacesForMedia(media?: string | null): SurfaceDefault[] {
  return SURFACE_CONFIG.defaults.filter((s) => !media || s.media.includes(media));
}

export function surfaceLabel(key: string): string {
  return byKey.get(resolve(key))?.label ?? key;
}

export function surfaceHint(key: string): string {
  return byKey.get(resolve(key))?.hint ?? '';
}

export function isKnownSurface(key: string): boolean {
  return byKey.has(resolve(key));
}

/**
 * Keep only known keys (resolving aliases), de-duplicated, in canonical order.
 * Pass a media type to also drop keys not applicable to that medium.
 *
 * Always run user-authored surface values through this: it is what keeps
 * `applies_to` lists clean enough for a consumer to match against.
 */
export function normalizeSurfaces(values: unknown, media?: string | null): string[] {
  const set = new Set((Array.isArray(values) ? values : []).map((v) => resolve(String(v))));
  const pool = media ? surfacesForMedia(media).map((s) => s.key) : surfaceKeys();

  return pool.filter((k) => set.has(k));
}

/** The deliverable spec for a surface, or null when it has none. */
export function surfaceSpec(key: string): SurfaceSpec | null {
  return SURFACE_CONFIG.specs[resolve(key)] ?? null;
}

export interface SurfaceGlossary {
  description: string;
  values: Array<Record<string, unknown>>;
  aliases: Record<string, string>;
}

/**
 * Served glossary shape for the `vocabularies.surfaces` node of the assembled
 * graph. Surfaces with a deliverable spec carry it inline so consumers never
 * guess output sizes.
 */
export function surfaceGlossary(): SurfaceGlossary {
  return {
    description:
      'Canonical brand surfaces an image/video/audio style can target. Match a requested placement to a block via relationship_layer.applies_to. Surfaces with a spec carry exact deliverable dimensions and safe zones — use them instead of guessing sizes.',
    values: SURFACE_CONFIG.defaults.map((s) => {
      const spec = surfaceSpec(s.key);
      const entry: Record<string, unknown> = {
        key: s.key,
        label: s.label,
        hint: s.hint,
        media: s.media,
      };
      if (spec !== null) {
        entry['spec'] = spec;
      }
      return entry;
    }),
    aliases: SURFACE_CONFIG.aliases,
  };
}
