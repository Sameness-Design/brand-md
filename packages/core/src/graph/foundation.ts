import { extname } from 'node:path';
import { hueFamilyFromHex, normalizeHex } from '../color.js';
import { arrMap, arrayMembers, isRecord, str, strList } from '../php.js';
import type { BrandSource } from '../source/types.js';
import type { SourceBlock } from '../normalizer/envelope.js';

export interface FoundationGraph {
  colors: Record<string, unknown>[];
  types: Record<string, unknown>[];
  logos: Record<string, unknown>[];
  motions: Record<string, unknown>[];
}

function extensionOf(path: string | null | undefined): string | null {
  if (!path) {
    return null;
  }
  const ext = extname(path).replace('.', '').toLowerCase();

  return ext === '' ? null : ext;
}

/**
 * The AI semantic layer of each palette colour, keyed by token id, read from the
 * brand's `color.palette` block.
 *
 * Foundation holds the hex; the palette block holds what the hex *means*. A
 * consumer reading `foundation.colors` should get both, or it gets a number with
 * no way to use it in a prompt.
 */
function paletteSemanticsByTokenId(blocks: SourceBlock[]): Record<string, unknown> {
  const block = blocks.find((b) => b.block_type === 'color.palette');
  const semantics: Record<string, unknown> = {};

  for (const color of arrayMembers(block?.payload['colors'])) {
    const id = str(color['id']);
    const api = arrMap(color['apiData']);

    if (id === '' || Object.keys(api).length === 0) {
      continue;
    }

    const hex = normalizeHex(color['hex']);

    semantics[id] = {
      name: str(api['ai_optimised_name'] ?? api['name']),
      pantone: str(api['pantone']),
      hue_family: str(api['hue_family']) || hueFamilyFromHex(hex),
      descriptors: strList(api['perceptual_descriptors']),
      mood: strList(api['mood_associations']),
      prompt_fragment: isRecord(api['prompt_fragment']) ? api['prompt_fragment'] : null,
      drift_warnings: Array.isArray(api['drift_warnings']) ? api['drift_warnings'] : [],
      use_cases: [],
    };
  }

  return semantics;
}

export function buildFoundation(source: BrandSource): FoundationGraph {
  const semantics = paletteSemanticsByTokenId(source.blocks);

  return {
    colors: source.foundation.colors.map((c) => ({
      token_id: c.token_id,
      display_name: c.display_name,
      role: c.role,
      group_name: c.group_name ?? null,
      precision_layer: { hex: c.hex },
      semantic_layer: semantics[c.token_id] ?? {
        use_cases: [],
        descriptors: [],
        prompt_fragment: null,
      },
      relationship_layer: { pairing_rules: [] },
    })),

    types: source.foundation.types.map((t) => ({
      token_id: t.token_id,
      display_name: t.display_name,
      // `role` is the primary; `roles` is every role the token fills.
      role: t.role ?? t.roles?.[0] ?? '',
      roles: t.roles ?? (t.role ? [t.role] : []),
      group_name: t.group_name ?? null,
      precision_layer: {
        // On the platform this is an internal selector resolved at export time.
        // Authored source names the family directly, so the two collapse.
        font_value: t.font_family,
        font_family: t.font_family,
        font_files: (t.font_files ?? []).map((f) => ({
          url: f.path,
          font_weight: f.weight,
          font_style: f.style,
          format: extensionOf(f.path),
        })),
        weight: t.weight,
        style: t.style,
        asset_url: t.font_files?.[0]?.path ?? null,
      },
      semantic_layer: { use_case: null, ai_description: null, comparable_fonts: [] },
      relationship_layer: { pairing_logic: null, paired_with: [] },
    })),

    logos: source.foundation.logos.map((l) => ({
      token_id: l.token_id,
      display_name: l.display_name,
      role: l.role,
      color_mode: l.color_mode,
      group_name: l.group_name ?? null,
      precision_layer: {
        asset_url: l.asset_path ?? null,
        format: extensionOf(l.asset_path),
      },
      semantic_layer: { usage_rules: [], minimum_size: [], generation_guidance: null },
      relationship_layer: { selection_logic: [] },
    })),

    motions: source.foundation.motions.map((m) => ({
      token_id: m.token_id,
      display_name: m.display_name,
      role: m.role,
      precision_layer: {
        duration_ms: m.value_ms,
        easing_cubic_bezier: [m.x1, m.y1, m.x2, m.y2],
        css_value: `cubic-bezier(${m.x1},${m.y1},${m.x2},${m.y2})`,
      },
      semantic_layer: { description: m.description ?? null, use_case: null },
      relationship_layer: [],
    })),
  };
}
