import {
  colorAccessibility,
  colorFormats,
  hexToRgb,
  hueFamilyFromHex,
  normalizeHex,
} from '../color.js';
import {
  arrayMembers,
  arrList,
  arrMap,
  arrRaw,
  compact,
  emptyObject,
  isNumeric,
  notEmptyValue,
  or,
  phpRound,
  str,
  strList,
  toFloat,
  toInt,
} from '../php.js';
import { envelope, type BlockNormalizer } from './envelope.js';
import {
  attachUnrecognized,
  surfaceList,
  type UnrecognizedApplicability,
} from './applicability.js';

export const colorPalette: BlockNormalizer = (p, provenance) => {
  const precision: Record<string, Record<string, unknown>> = {};
  const semantic: Record<string, unknown> = {};

  for (const color of arrayMembers(p['colors'])) {
    const id = str(color['id'] ?? color['token_id']);
    if (id === '') {
      continue;
    }
    if (color['enabled'] === false) {
      continue;
    }
    const hex = normalizeHex(color['hex']);
    precision[id] = {
      title: str(color['title']),
      role: str(color['role']),
      token_id: id,
      proportion_target: isNumeric(color['proportion']) ? toFloat(color['proportion']) / 100 : null,
      values: hex !== null ? colorFormats(hex) : { hex: null },
      accessibility: hex !== null ? colorAccessibility(hex) : emptyObject(),
    };

    const api = arrMap(color['apiData']);
    if (Object.keys(api).length > 0) {
      semantic[id] = {
        ai_optimised_name: str(api['ai_optimised_name'] ?? api['name']),
        nearest_established_name: str(api['name'] ?? api['nearest_established_name']),
        pantone: str(api['pantone']),
        hue_family: or(str(api['hue_family']), hueFamilyFromHex(hex)),
        perceptual_descriptors: strList(api['perceptual_descriptors']),
        mood_associations: strList(api['mood_associations']),
        // Bare `arr()` in the reference: a map stays a map, anything else
        // becomes `[]` rather than `{}`.
        prompt_fragment: arrRaw(api['prompt_fragment']),
        drift_warnings: arrList(api['drift_warnings']),
      };
    }
  }

  // A palette token needs an actual value and a role to be usable.
  const filled = Object.values(precision).filter((token) => {
    const values = token['values'] as Record<string, unknown>;

    return (values['hex'] ?? null) !== null && token['role'] !== '';
  }).length;

  return {
    precision_layer: { tokens: precision },
    semantic_layer: { tokens: semantic },
    relationship_layer: emptyObject(),
    ...envelope(
      ['color', 'palette', 'brand colors', 'tokens', 'accessibility'],
      'The Foundation palette — the source of every color value. Everything else references these token IDs; never introduce a raw hex outside this block.',
      filled,
      Math.max(1, Object.keys(precision).length),
      provenance,
    ),
  };
};

export const colorProportion: BlockNormalizer = (p, provenance) => {
  const sets: Record<string, unknown> = {};

  for (const item of arrayMembers(p['proportions'])) {
    const id = or(str(item['id']), 'proportion');
    sets[id] = {
      title: str(item['title']),
      description: str(item['description']),
      source: 'color.palette',
      color_proportions: arrMap(item['colorProps']),
      context_overrides: arrList(item['contextOverrides']),
      dont_examples: arrList(item['violations'] ?? item['dont_examples']),
    };
  }

  return {
    precision_layer: { proportions: sets },
    semantic_layer: emptyObject(),
    relationship_layer: emptyObject(),
    ...envelope(
      ['color', 'proportion', 'surface dominance', 'balance'],
      'How much of each token to use per surface. Applies after the palette and any approved combination; never overrides them.',
      Object.keys(sets).length > 0 ? 1 : 0,
      1,
      provenance,
      ['color.palette'],
    ),
  };
};

export const colorCombination: BlockNormalizer = (p, provenance) => {
  const unrecognized: UnrecognizedApplicability[] = [];
  const pairs = arrayMembers(p['pairs']).map((pair) =>
    compact(
      {
        pair_id: str(pair['id']),
        background_ref: str(pair['bgId'] ?? pair['bg'] ?? pair['background_ref']),
        foreground_ref: str(pair['fgId'] ?? pair['fg'] ?? pair['foreground_ref']),
        pair_type: str(pair['pairType'] ?? pair['pair_type']),
        use_case: str(pair['useCase'] ?? pair['use_case']),
        use_cases: surfaceList(
          'use_cases',
          pair['recommendations'] ?? pair['use_cases'],
          unrecognized,
        ),
      },
      notEmptyValue,
    ),
  );

  // A pair is only usable when it names both colour refs. Pairs without them are
  // exactly what the "zero usable pairs" audit kept finding.
  const filled = pairs.filter(
    (pair) =>
      !Array.isArray(pair) &&
      (pair['background_ref'] ?? '') !== '' &&
      (pair['foreground_ref'] ?? '') !== '',
  ).length;

  return attachUnrecognized({
    precision_layer: emptyObject(),
    semantic_layer: emptyObject(),
    relationship_layer: {
      source: 'color.palette',
      approved_pairs: pairs,
    },
    ...envelope(
      ['color', 'combination', 'contrast', 'pairing', 'WCAG'],
      'The approved foreground/background pairs for this brand.',
      filled,
      Math.max(1, pairs.length),
      provenance,
      ['color.palette'],
    ),
  }, unrecognized);
};

/**
 * Approximate the sRGB midpoint colour between the two stops bracketing 50%.
 * Returns null when fewer than two positioned stops carry a resolvable hex —
 * an approximation nobody can check is worse than no approximation.
 */
export function gradientMidpointNote(stops: unknown, colorSpace: string): string | null {
  const points: Array<{ pos: number; rgb: [number, number, number] }> = [];

  for (const stop of arrayMembers(stops)) {
    const hex = normalizeHex(stop['hex']);
    if (hex === null || !isNumeric(stop['position'])) {
      continue;
    }
    const rgb = hexToRgb(hex);
    if (rgb === null) {
      continue;
    }
    points.push({ pos: toFloat(stop['position']), rgb });
  }

  if (points.length < 2) {
    return null;
  }

  points.sort((a, b) => a.pos - b.pos);
  let lo = points[0]!;
  let hi = points[points.length - 1]!;

  for (let i = 0; i < points.length - 1; i++) {
    if (points[i]!.pos <= 50 && points[i + 1]!.pos >= 50) {
      lo = points[i]!;
      hi = points[i + 1]!;
      break;
    }
  }

  const t = (50 - lo.pos) / Math.max(1, hi.pos - lo.pos);
  const mix = (i: 0 | 1 | 2): number => phpRound(lo.rgb[i] + (hi.rgb[i] - lo.rgb[i]) * t);
  const hex = [mix(0), mix(1), mix(2)]
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();

  return `Approx. midpoint color: #${hex} (sRGB interpolation). Use color_space: ${colorSpace.toLowerCase()} for different midpoint behavior.`;
}

export const colorGradient: BlockNormalizer = (p, provenance) => {
  const precision: Record<string, unknown> = {};
  const semantic: Record<string, unknown> = {};
  const usage: Record<string, unknown> = {};
  const unrecognized: UnrecognizedApplicability[] = [];

  for (const gradient of arrayMembers(p['gradients'])) {
    const id = or(str(gradient['id']), 'gradient');
    const colorSpace = or(str(gradient['colorSpace']), 'sRGB');
    precision[id] = {
      token_id: id,
      name: str(gradient['name']),
      type: or(str(gradient['type']), 'linear'),
      angle: isNumeric(gradient['angle']) ? toInt(gradient['angle']) : null,
      color_space: colorSpace,
      stops: arrList(gradient['stops']),
    };

    // Mood is a comma-separated string in the editor; midpoint_note is derived
    // the same way the source block computes it.
    const mood = str(gradient['mood'])
      .split(',')
      .map((v) => v.trim())
      .filter((v) => v !== '');
    const promptFragment = str(gradient['promptFrag']);
    const negativePrompt = str(gradient['negativePrompt']);
    const midpointNote = gradientMidpointNote(gradient['stops'], colorSpace);
    const note = str(gradient['note']);

    if (
      mood.length > 0 ||
      promptFragment !== '' ||
      negativePrompt !== '' ||
      midpointNote !== null ||
      note !== ''
    ) {
      semantic[id] = compact(
        {
          mood,
          midpoint_note: midpointNote,
          prompt_fragment: promptFragment,
          negative_prompt: negativePrompt,
          note,
        },
        notEmptyValue,
      );
    }

    const appliesTo = surfaceList('applies_to', gradient['applies_to'], unrecognized);
    const excludedFrom = surfaceList('excluded_from', gradient['excluded_from'], unrecognized);

    if (appliesTo.length > 0 || excludedFrom.length > 0) {
      usage[id] = {
        applies_to: appliesTo,
        excluded_from: excludedFrom,
      };
    }
  }

  return attachUnrecognized({
    precision_layer: { gradients: precision },
    semantic_layer: { gradients: semantic },
    relationship_layer: {
      source: 'color.palette',
      gradient_usage: usage,
    },
    ...envelope(
      ['color', 'gradient', 'blend'],
      'Derived gradients. Every stop must reference a color.palette token; gradients never introduce new primitives. gradient_usage lists the surfaces a gradient is approved for (applies_to) and prohibited in (excluded_from); a gradient absent from it is unrestricted.',
      Object.keys(precision).length > 0 ? 1 : 0,
      1,
      provenance,
      ['color.palette'],
    ),
  }, unrecognized);
};

export const colorScales: BlockNormalizer = (p, provenance) => {
  const scales: Record<string, unknown> = {};

  for (const scale of arrayMembers(p['scales'])) {
    const id = or(str(scale['id']), 'scale');
    scales[id] = {
      name: str(scale['name']),
      palette_ref: str(scale['paletteId']),
      steps: arrMap(scale['steps']),
    };
  }

  return {
    precision_layer: { color_scale: scales },
    semantic_layer: emptyObject(),
    relationship_layer: {
      scale_usage_guidance: arrList(p['usageBands']),
    },
    ...envelope(
      ['color', 'scale', 'shades', 'tints', 'ramp'],
      'Derived shade/tint ramps. Primitive scale tokens only; UI semantic aliases belong in a theme layer.',
      Object.keys(scales).length > 0 ? 1 : 0,
      1,
      provenance,
      ['color.palette'],
    ),
  };
};
