import {
  arrayMembers,
  arrList,
  arrMap,
  compact,
  emptyObject,
  isNumeric,
  isRecord,
  notEmptyString,
  or,
  str,
  strList,
  toBool,
  toFloat,
  toInt,
} from '../php.js';
import { envelope, type BlockNormalizer } from './envelope.js';
import {
  attachUnrecognized,
  surfaceList,
  vocabularyList,
  type UnrecognizedApplicability,
} from './applicability.js';

function px(value: number): string {
  return `${value.toFixed(4).replace(/0+$/, '').replace(/\.$/, '')}px`;
}

function letterSpacingPx(tracking: string, fontSize: number): string | null {
  const authored = tracking.trim();
  if (authored === '') {
    return null;
  }

  const em = authored.match(/^(-?[\d.]+)\s*em$/i);
  if (em) {
    return px(Number(em[1]) * fontSize);
  }

  const pixels = authored.match(/^(-?[\d.]+)\s*px$/i);
  if (pixels) {
    return px(Number(pixels[1]));
  }

  return isNumeric(authored) ? px(toFloat(authored)) : null;
}

function unitlessLineHeight(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  const authored = typeof value === 'string' ? value.trim() : '';
  if (authored === '') {
    return null;
  }

  const percent = authored.match(/^([\d.]+)\s*%$/);
  if (percent) {
    return Math.round((Number(percent[1]) / 100) * 10_000) / 10_000;
  }

  return isNumeric(authored) ? toFloat(authored) : null;
}

function typographyComposite(style: Record<string, unknown>): {
  value: Record<string, unknown>;
  defaulted: string[];
  letter_spacing_em: string | null;
} {
  const defaulted: string[] = [];
  let fontFamily = str(style['faceFamily']);
  let fontSize = isNumeric(style['sizePx']) ? toFloat(style['sizePx']) : null;
  let fontWeight = isNumeric(style['weight']) ? toInt(style['weight']) : null;

  if (fontFamily === '') {
    fontFamily = 'sans-serif';
    defaulted.push('fontFamily');
  }
  if (fontSize === null) {
    fontSize = 16;
    defaulted.push('fontSize');
  }
  if (fontWeight === null) {
    fontWeight = 400;
    defaulted.push('fontWeight');
  }

  const authoredTracking = str(style['tracking']);
  let letterSpacing = letterSpacingPx(authoredTracking, fontSize);
  if (letterSpacing === null) {
    letterSpacing = '0px';
    defaulted.push('letterSpacing');
  }

  let lineHeight = unitlessLineHeight(style['lineHeight']);
  if (lineHeight === null) {
    lineHeight = 1.4;
    defaulted.push('lineHeight');
  }

  return {
    value: {
      fontFamily,
      fontSize: px(fontSize),
      fontWeight,
      letterSpacing,
      lineHeight,
    },
    defaulted,
    letter_spacing_em: authoredTracking.endsWith('em') ? authoredTracking : null,
  };
}

export const typeTypeface: BlockNormalizer = (p, provenance) => {
  const typefaces: Record<string, unknown> = {};

  for (const face of arrayMembers(p['faces'])) {
    const token = str(face['tokenId'] ?? face['id']);
    if (token === '') {
      continue;
    }
    typefaces[token] = {
      $type: 'fontFamily',
      $value: str(face['family']),
      $extensions: {
        sameness: {
          face_id: str(face['id']),
          font_value: str(face['fontValue'] ?? face['font_value']),
          weights_available: arrList(face['weights']),
          fallback_stack: strList(face['fallback']),
          family_tokens: arrayMembers(face['tokens']).map((t) => str(t['tokenId'])),
          // The canonical AI semantic layer is `semantic`, not `semantic_layer`.
          semantic: {
            classification: str(face['classification']),
            mood_keywords: strList(face['moods']),
            visual_traits: arrMap(face['visualTraits']),
            style_reference_fonts: arrList(face['styleRefs']),
            prompt_fragments: compact(
              {
                llm: str(face['promptLLM']),
                code_assistant: str(face['promptCode']),
                image_generation: str(face['promptImg']),
                image_generation_negative: str(face['promptNeg']),
              },
              notEmptyString,
            ),
          },
        },
      },
    };
  }

  return {
    precision_layer: { typefaces },
    semantic_layer: emptyObject(),
    relationship_layer: emptyObject(),
    ...envelope(
      ['typography', 'typeface', 'font', 'family'],
      'The typeface families (T1). Pairing is authoritative only via T5 hierarchy.',
      Object.keys(typefaces).length > 0 ? 1 : 0,
      1,
      provenance,
    ),
  };
};

export const typeScale: BlockNormalizer = (p, provenance) => {
  const scale: Record<string, unknown> = {};

  for (const step of arrayMembers(p['steps'])) {
    const token = str(step['id']);
    if (token === '') {
      continue;
    }
    const px = isNumeric(step['px']) ? toInt(step['px']) : null;
    const mob = isNumeric(step['mob']) ? toInt(step['mob']) : null;
    const tab = isNumeric(step['tab']) ? toInt(step['tab']) : null;
    scale[token] = {
      $type: 'dimension',
      $value: px !== null ? `${px}px` : null,
      $description: str(step['usage']),
      $extensions: {
        sameness: {
          responsive: {
            mobile: mob !== null ? `${mob}px` : null,
            tablet: tab !== null ? `${tab}px` : null,
            desktop: px !== null ? `${px}px` : null,
          },
          is_base: toBool(step['isBase'] ?? false),
        },
      },
    };
  }

  return {
    precision_layer: {
      scale,
      scale_config: {
        mode: str(p['scaleMode']),
        base: isNumeric(p['scaleBase']) ? toInt(p['scaleBase']) : null,
        ratio: str(p['scaleRatio']),
      },
    },
    semantic_layer: emptyObject(),
    relationship_layer: emptyObject(),
    ...envelope(
      ['typography', 'scale', 'size', 'dimension'],
      'The type size ramp (T2) as DTCG dimension tokens with responsive values. Reference these token IDs; do not hardcode px.',
      Object.keys(scale).length > 0 ? 1 : 0,
      1,
      provenance,
    ),
  };
};

export const typeStyles: BlockNormalizer = (p, provenance) => {
  const styles: Record<string, unknown> = {};
  const unrecognized: UnrecognizedApplicability[] = [];

  for (const style of arrayMembers(p['styles'])) {
    const token = str(style['styleId'] ?? style['id']);
    if (token === '') {
      continue;
    }
    const composite = typographyComposite(style);
    styles[token] = {
      $type: 'typography',
      // `$value` carries literals only. `faceRef` and `sizeRef` are internal
      // token IDs, and DTCG has one syntax for pointing at another token —
      // "{group.name}" — which these are not: a face ref reads "type.body.1"
      // while the same token sits at "typography.body.1" in design-tokens.json,
      // and a size ref names a type.scale step that has no token tree at all.
      // The resolved family and pixel size go here; the refs are kept below for
      // anything that wants to follow them.
      $value: composite.value,
      $extensions: {
        sameness: {
          name: str(style['name']),
          previous_ids: strList(style['previousIds']),
          role: vocabularyList('roles', 'role', style['role'], unrecognized)[0] ?? '',
          text_case: str(style['textCase']),
          defaulted: composite.defaulted,
          letter_spacing_em: composite.letter_spacing_em,
          applies_to: surfaceList('applies_to', style['applies_to'], unrecognized),
          excluded_from: surfaceList('excluded_from', style['excluded_from'], unrecognized),
          // Named as `type.typeface` names them, so one family reads the same
          // whichever block exported it.
          font_value: str(style['fontValue']),
          fallback_stack: strList(style['fallback']),
          family_token: str(style['faceRef']),
          typeface_ref: null,
          size_token: str(style['sizeRef']),
          unlinked_size_token: null,
          size_px: isNumeric(style['sizePx']) ? toInt(style['sizePx']) : null,
          mobile_px: isNumeric(style['mobPx']) ? toInt(style['mobPx']) : null,
          sample: str(style['sample']),
        },
      },
    };
  }

  return attachUnrecognized({
    precision_layer: { styles },
    semantic_layer: emptyObject(),
    relationship_layer: emptyObject(),
    ...envelope(
      ['typography', 'styles', 'text styles', 'heading', 'body'],
      'Named type styles (T3). applies_to lists approved contexts and excluded_from the prohibited ones; unlisted contexts are undefined — ask before use.',
      Object.keys(styles).length > 0 ? 1 : 0,
      1,
      provenance,
      ['type.typeface', 'type.scale'],
    ),
  }, unrecognized);
};

export const typeGuardrails: BlockNormalizer = (p, provenance) => {
  const rules = arrayMembers(p['rules']).map((rule) => ({
    id: str(rule['id']),
    enabled: toBool(rule['enabled'] ?? true),
    priority: str(rule['priority']),
    enforcement: str(rule['enforcement']),
    title: str(rule['title']),
    description: str(rule['description']),
  }));

  return {
    precision_layer: emptyObject(),
    semantic_layer: emptyObject(),
    relationship_layer: { rules },
    ...envelope(
      ['typography', 'guardrails', 'rules', 'misuse'],
      'Typography rules (T4) an AI evaluates before applying type. priority is required|recommended|optional; enforcement is mechanical|semantic.',
      rules.length > 0 ? 1 : 0,
      1,
      provenance,
      ['type.typeface', 'type.scale', 'type.styles', 'type.hierarchy'],
    ),
  };
};

export const typeHierarchy: BlockNormalizer = (p, provenance) => {
  const hierarchy: Record<string, unknown> = {};
  const unrecognized: UnrecognizedApplicability[] = [];

  for (const set of arrayMembers(p['sets'])) {
    const token = or(str(set['id']), 'set');
    const levels = arrList(set['levels']);
    hierarchy[token] = {
      $type: 'other',
      $value: str(set['name']),
      $extensions: {
        sameness: {
          contexts: vocabularyList('intents', 'contexts', set['contexts'], unrecognized),
          ordered_stack: levels.map((level, i) => {
            const l = isRecord(level) ? level : {};

            return {
              position: i + 1,
              style_ref: str(l['styleRef'] ?? l['styleId']),
              style_name: str(l['styleName']),
            };
          }),
          dont_examples: arrayMembers(set['dont_examples']).map((d) => ({
            label: str(d['label']),
            description: str(d['description'] ?? d['desc']),
          })),
          body: str(set['body']),
        },
      },
    };
  }

  return attachUnrecognized({
    precision_layer: { hierarchy },
    semantic_layer: emptyObject(),
    relationship_layer: emptyObject(),
    ...envelope(
      ['typography', 'hierarchy', 'stack', 'pairing'],
      'Curated hierarchy sets (T5) per context. The typefaces co-occurring here are the only authoritative pairings; do not infer new ones.',
      Object.keys(hierarchy).length > 0 ? 1 : 0,
      1,
      provenance,
      ['type.styles'],
    ),
  }, unrecognized);
};

export const typeSpecimen: BlockNormalizer = (p, provenance) => {
  const tokens = arrayMembers(p['featuredTokens']).map((t) => ({
    token_id: str(t['tokenId']),
    source_face_id: str(t['sourceFaceId']),
    typeface_ref: null,
    family: str(t['family']),
    label: str(t['label']),
    fallback_stack: strList(t['fallback']),
    weights_available: arrList(t['weights']),
  }));

  return {
    precision_layer: { featured_tokens: tokens },
    semantic_layer: {
      active_token_id: str(p['activeTokenId']),
      active_glyph: str(p['activeGlyph']),
    },
    relationship_layer: emptyObject(),
    ...envelope(
      ['typography', 'specimen', 'showcase'],
      'Featured typefaces for display (T6). Presentation only — the authoritative tokens live in type.typeface.',
      tokens.length > 0 ? 1 : 0,
      1,
      provenance,
      ['type.typeface'],
    ),
  };
};
