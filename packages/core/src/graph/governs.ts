import { arrayMembers, str } from '../php.js';
import type { BrandSource } from '../source/types.js';
import type { SingleBlocks } from './media.js';

/**
 * The curated set of brand-meaningful targets an Identity Decision may govern.
 *
 * Every entry is hand-picked. The point is that a brand story connects to a
 * typeface or the palette, never to a colour-scale step or a clearspace rule —
 * offering the full block graph would let anyone wire a decision to something no
 * human would ever call a brand decision.
 *
 * Four modes:
 * - `block`: the block itself is the target.
 * - `items`: expands into the brand's individual items; falls back to the block
 *   when the brand has none yet.
 * - `items-only`: expands into items and disappears entirely when there are none.
 * - `block-and-items`: both altitudes are legitimate targets.
 */
const GOVERNABLE_TARGETS: Array<{
  group: string;
  address: string;
  label: string;
  mode: 'block' | 'items' | 'items-only' | 'block-and-items';
}> = [
  { group: 'Identity', address: 'identity.essence', label: 'Essence', mode: 'block' },
  { group: 'Identity', address: 'identity.purpose_values', label: 'Purpose & Values', mode: 'block' },
  { group: 'Identity', address: 'identity.positioning', label: 'Positioning', mode: 'block' },
  { group: 'Identity', address: 'identity.personality', label: 'Personality', mode: 'block' },
  { group: 'Voice', address: 'voice.identity', label: 'Voice Identity', mode: 'block' },
  { group: 'Voice', address: 'tone.modulation', label: 'Tone Modulation', mode: 'block' },
  { group: 'Voice', address: 'voice.dimensions', label: 'Voice Dimensions', mode: 'block' },
  { group: 'Voice', address: 'voice.audience', label: 'Audience', mode: 'block' },
  { group: 'Color', address: 'color.palette', label: 'Palette', mode: 'block-and-items' },
  { group: 'Color', address: 'color.proportion', label: 'Proportion', mode: 'block' },
  { group: 'Color', address: 'color.combination', label: 'Combination', mode: 'block' },
  { group: 'Color', address: 'color.gradient', label: 'Gradients', mode: 'block' },
  { group: 'Typography', address: 'type.typeface', label: 'Typefaces', mode: 'items' },
  { group: 'Typography', address: 'type.hierarchy', label: 'Hierarchy', mode: 'block' },
  { group: 'Logo', address: 'logo.variants', label: 'Foundation logos', mode: 'items-only' },
  { group: 'Motion', address: 'motion.principles', label: 'Motion Principles', mode: 'block' },
  { group: 'Imagery', address: 'imagery_styles', label: 'Imagery Styles', mode: 'items-only' },
];

function itemsFor(
  address: string,
  source: BrandSource,
  singleBlocks: SingleBlocks,
): Array<{ id: string; label: string }> {
  switch (address) {
    case 'color.palette':
      // Foundation colours are the palette's source of truth — the block payload
      // only layers per-token flags on top of them.
      return source.foundation.colors.map((c) => ({ id: c.token_id, label: c.display_name }));

    case 'type.typeface': {
      const block = source.blocks.find((b) => b.block_type === 'type.typeface');

      return arrayMembers(block?.payload['faces'])
        .map((face) => ({
          id: str(face['tokenId'] ?? face['id']),
          label: str(face['family']) || str(face['tokenId'] ?? face['id']),
        }))
        .filter((f) => f.id !== '');
    }

    case 'logo.variants':
      return source.foundation.logos.map((l) => ({ id: l.token_id, label: l.display_name }));

    case 'imagery_styles':
      return singleBlocks.imagery_styles.flatMap((node) => {
        const styles = (node['semantic_layer'] as Record<string, unknown>)['styles'];

        return arrayMembers(styles).map((s) => ({
          id: str(s['id']),
          label: str(s['name']) || str(s['id']),
        }));
      });

    default:
      return [];
  }
}

/** Flat key => label map of every governable target for this brand. */
export function governableTargets(
  source: BrandSource,
  singleBlocks: SingleBlocks,
): Record<string, string> {
  const flat: Record<string, string> = {};

  for (const target of GOVERNABLE_TARGETS) {
    if (target.mode === 'block') {
      flat[target.address] = target.label;
      continue;
    }

    const items = itemsFor(target.address, source, singleBlocks);

    if (items.length === 0) {
      if (target.mode !== 'items-only') {
        flat[target.address] = target.label;
      }
      continue;
    }

    if (target.mode === 'block-and-items') {
      flat[target.address] = target.label;
    }

    for (const item of items) {
      flat[`${target.address}#${item.id}`] = item.label;
    }
  }

  return flat;
}

/**
 * The `governs` keys that resolve to nothing — dangling edges, or real-but-
 * uncurated block addresses that curation excludes.
 */
export function unresolvedGovernsRefs(
  keys: unknown[],
  valid: Record<string, string>,
): string[] {
  const unresolved = keys.filter(
    (key): key is string => typeof key === 'string' && key !== '' && !(key in valid),
  );

  return [...new Set(unresolved)];
}
