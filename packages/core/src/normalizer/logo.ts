import {
  arrayMembers,
  compact,
  emptyObject,
  isNumeric,
  isRecord,
  notEmptyString,
  or,
  phpRound,
  slug,
  str,
  toBool,
  toFloat,
  toInt,
} from '../php.js';
import { envelope, type BlockNormalizer } from './envelope.js';

export const logoVariants: BlockNormalizer = (p, provenance) => {
  const variants = arrayMembers(p['formats']).map((f) => ({
    variant_id: str(f['id']),
    token_id: str(f['tokenId'] ?? f['token_id'] ?? f['id']),
    display_name: str(f['name'] ?? f['label'] ?? f['logoName']),
    role: str(f['role']),
    color_mode: str(f['colorMode'] ?? f['color_mode']),
    // Only the background *kind* is brand guidance; a stored preview hex is
    // editor canvas state, never an approved brand colour.
    background: compact({ type: str(f['bgType']) }, notEmptyString),
    usage: compact(
      {
        status: str(f['status']),
        note: str(f['usageNote'] ?? f['note']),
        ai_rule: str(f['aiRule']),
      },
      notEmptyString,
    ),
  }));

  // A variant is only selectable when it binds to a Foundation token and
  // declares its usage status.
  const filled = variants.filter((variant) => {
    const usage = variant.usage;
    const status = Array.isArray(usage) ? '' : (usage['status'] ?? '');

    return variant.token_id !== '' && status !== '';
  }).length;

  return {
    precision_layer: emptyObject(),
    semantic_layer: { variants },
    relationship_layer: {
      preview_container: {
        height_px: isNumeric(p['containerHeight']) ? toInt(p['containerHeight']) : null,
      },
      ai_generation_note:
        'AI image generators cannot reproduce this logo. Generate without the logo; composite the Foundation file in post.',
    },
    ...envelope(
      ['logo', 'variants', 'lockup', 'reversed', 'icon'],
      'The approved logo variants and when each applies. AI must never regenerate the logo — composite the Foundation asset instead.',
      filled,
      Math.max(1, variants.length),
      provenance,
    ),
  };
};

/**
 * Measurement-box insets as fractions of the artwork's own width and height, so
 * they hold at any rendered size. Clamped exactly as the editor clamps them on
 * read — never negative, and never eating more than 95% of either axis — so a
 * half-typed value can never reach an export.
 */
export function clearspaceInsets(raw: unknown): Record<string, number> {
  const box = isRecord(raw) ? raw : {};
  const read = (side: string): number =>
    Math.max(0, Math.min(0.95, isNumeric(box[side]) ? toFloat(box[side]) : 0));

  let top = read('top');
  let bottom = read('bottom');
  let left = read('left');
  let right = read('right');

  if (top + bottom > 0.95) {
    const scale = 0.95 / (top + bottom);
    top *= scale;
    bottom *= scale;
  }
  if (left + right > 0.95) {
    const scale = 0.95 / (left + right);
    left *= scale;
    right *= scale;
  }

  return {
    top: phpRound(top, 3),
    right: phpRound(right, 3),
    bottom: phpRound(bottom, 3),
    left: phpRound(left, 3),
  };
}

export const logoClearspace: BlockNormalizer = (p, provenance) => {
  let items = arrayMembers(p['clearspaces']);

  // A single clearspace may be authored as flat top-level keys — treat that as a
  // one-item list when no `clearspaces` array is set.
  if (items.length === 0 && (isNumeric(p['multiplier']) || str(p['mode']) !== '')) {
    items = [p];
  }

  const clearspaces = items.map((item) => {
    const mode = or(str(item['mode']), 'simple');
    const unitFile = str(item['symbolName']);

    // A unit symbol only participates in the modes that read one, and in custom
    // mode it is optional — without one, custom sizes its unit off the logo
    // height exactly as simple does.
    const usesSymbol =
      (mode === 'detail' || mode === 'custom') &&
      (unitFile !== '' || str(item['symbolSrc']) !== '');
    const isCustom = mode === 'custom';
    const insets = clearspaceInsets(item['refBox']);

    return {
      mode,
      lockup_file: str(item['lockupName'] ?? item['lockupTokenId']),
      unit_file: unitFile,
      unit_dims: {
        w: isNumeric(item['symbolWidth']) ? toFloat(item['symbolWidth']) : null,
        h: isNumeric(item['symbolHeight']) ? toFloat(item['symbolHeight']) : null,
      },
      // Both keys are omitted entirely outside custom mode: absent
      // `measured_from` means the zone grows from the artwork bounds.
      ...(isCustom
        ? {
            measurement_box: {
              insets_normalized: insets,
              note: "The clearspace zone grows outward from this box, not from the artwork bounding box. Insets are fractions of the artwork's own width and height, so they hold at any rendered size. The box changes only where the zone starts — one unit is still rule.basis × rule.multiplier.",
            },
            permitted_overshoot: {
              amount_normalized: insets,
              rule: 'Parts of the logo sit outside the measurement box by design, by up to amount_normalized on each side. They may occupy the clearspace zone and do not violate clearspace. No element outside the logo may enter the zone.',
            },
          }
        : {}),
      // `basis` (how big one unit is) and `measured_from` (which rectangle the
      // zone grows out of) are orthogonal, so custom adds the second rather than
      // inventing a new basis value.
      rule: {
        basis: usesSymbol ? 'symbol_dimensions' : 'logo_height',
        ...(isCustom ? { measured_from: 'measurement_box' } : {}),
        multiplier: isNumeric(item['multiplier']) ? toFloat(item['multiplier']) : null,
        minimum: { digital_px: 12, print_mm: 4 },
      },
      note: str(item['note']),
    };
  });

  return {
    precision_layer: emptyObject(),
    semantic_layer: {
      constraint_type: 'minimum — more acceptable, less never permitted',
    },
    relationship_layer: { clearspaces },
    ...envelope(
      ['logo', 'clearspace', 'exclusion zone', 'padding', 'protected zone'],
      'The minimum exclusion zone(s) around the logo, each as a ratio of the logo/symbol size. Each is a floor — more space is fine, less is never permitted.',
      clearspaces.length > 0 ? 1 : 0,
      1,
      provenance,
      ['logo.variants'],
    ),
  };
};

export const logoMinimumSize: BlockNormalizer = (p, provenance) => {
  const unit = or(str(p['unit']), 'px');
  const breakpoints = arrayMembers(p['breakpoints']).map((b) =>
    compact(
      {
        label: str(b['label']),
        min_size: {
          value: isNumeric(b['minVal']) ? toFloat(b['minVal']) : null,
          unit,
        },
      },
      notEmptyString,
    ),
  );

  return {
    precision_layer: { unit, breakpoints },
    semantic_layer: {
      fallback: 'If below all thresholds, the logo is not usable at this size.',
    },
    relationship_layer: emptyObject(),
    ...envelope(
      ['logo', 'minimum size', 'legibility', 'small'],
      'The smallest size the logo may render per context. Below the lowest threshold the logo must not be used.',
      breakpoints.length > 0 ? 1 : 0,
      1,
      provenance,
      ['logo.variants'],
    ),
  };
};

export const logoMisuse: BlockNormalizer = (p, provenance) => {
  const rules = [...arrayMembers(p['autoRules']), ...arrayMembers(p['customRules'])].map((r) => {
    const severity = str(r['sev']);

    return {
      violation_type: or(str(r['variant']), slug(str(r['type'] ?? 'violation'))),
      display_label: str(r['type']),
      machine_rule: str(r['machine']),
      human_note: str(r['note']),
      constraint_type: severity === 'forbidden' ? 'prohibited' : or(severity, 'prohibited'),
      enabled: toBool(r['enabled'] ?? true),
    };
  });

  return {
    precision_layer: emptyObject(),
    semantic_layer: emptyObject(),
    relationship_layer: { prohibited_modifications: rules },
    ...envelope(
      ['logo', 'misuse', 'prohibited', 'rules'],
      'What may never be done to the logo. Each rule carries a machine_rule for automated checks and a human_note for explanation.',
      rules.length > 0 ? 1 : 0,
      1,
      provenance,
      ['logo.variants'],
    ),
  };
};

export const logoPartnership: BlockNormalizer = (p, provenance) => {
  const ruleItems = arrayMembers(p['rules']);
  const doArrangements: Array<{ text: string }> = [];
  const dontArrangements: string[] = [];

  for (const rule of ruleItems) {
    const text = str(rule['text']);
    if (text === '') {
      continue;
    }
    if (rule['type'] === 'dont') {
      dontArrangements.push(text);
    } else {
      doArrangements.push({ text });
    }
  }

  const hasContent = ruleItems.length > 0 || str(p['sizingNote']) !== '';

  return {
    precision_layer: emptyObject(),
    semantic_layer: {
      constraint_type: 'co-branding lockup',
      do_arrangements: doArrangements,
      dont_arrangements: dontArrangements,
    },
    relationship_layer: {
      lockup: {
        arrangement: 'horizontal',
        divider: { style: or(str(p['dividerStyle']), 'line') },
        spacing_rule: {
          basis: 'logomark_height',
          multiplier: isNumeric(p['spacingMult']) ? toFloat(p['spacingMult']) : null,
        },
        clearspace: {
          basis: 'logomark_height',
          multiplier: isNumeric(p['clearMult']) ? toFloat(p['clearMult']) : null,
        },
        size_relationship: { text: str(p['sizingNote']) },
      },
    },
    ...envelope(
      ['logo', 'partnership', 'co-branding', 'lockup'],
      'How our logo may lock up with a partner logo. Never merge, recolour, or let the partner mark exceed ours or enter its clearspace.',
      hasContent ? 1 : 0,
      1,
      provenance,
      ['logo.variants'],
    ),
  };
};
