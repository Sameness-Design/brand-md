/**
 * Maps a flat, authored block payload into the export contract shape: the
 * three-layer model (precision / semantic / relationship) plus the universal
 * envelope.
 *
 * A block type with no normalizer registered here is returned untouched, its
 * flat `payload` carried through as-is. That is deliberate and load-bearing: it
 * is what lets a brand author a block the standard has not formalised yet
 * without the build rejecting it, and it is why consumers detect a raw payload
 * by the presence of the `payload` key.
 */

import type { BlockNormalizer, NormalizedBlock, SourceBlock } from './envelope.js';
import {
  identityDecisions,
  identityEssence,
  identityPersonality,
  identityPositioning,
  identityPurposeValues,
} from './identity.js';
import {
  toneModulation,
  toneSamples,
  voiceAudience,
  voiceDimensions,
  voiceIdentity,
} from './voice.js';
import {
  motionFoundation,
  motionPrinciples,
  motionPromptFragments,
  motionSafety,
} from './motion.js';
import {
  colorCombination,
  colorGradient,
  colorPalette,
  colorProportion,
  colorScales,
} from './color.js';
import {
  typeGuardrails,
  typeHierarchy,
  typeScale,
  typeSpecimen,
  typeStyles,
  typeTypeface,
} from './type.js';
import {
  logoClearspace,
  logoMinimumSize,
  logoMisuse,
  logoPartnership,
  logoVariants,
} from './logo.js';

export const NORMALIZERS: Record<string, BlockNormalizer> = {
  // identity system
  'identity.essence': identityEssence,
  'identity.purpose_values': identityPurposeValues,
  'identity.positioning': identityPositioning,
  'identity.personality': identityPersonality,
  'identity.decisions': identityDecisions,

  // voice system
  'voice.identity': voiceIdentity,
  'voice.dimensions': voiceDimensions,
  'tone.modulation': toneModulation,
  'tone.samples': toneSamples,
  'voice.audience': voiceAudience,

  // motion system
  'motion.principles': motionPrinciples,
  'motion.foundation': motionFoundation,
  'motion.safety.rules': motionSafety,
  'motion.prompt_fragments': motionPromptFragments,

  // visual guide: colour
  'color.palette': colorPalette,
  'color.proportion': colorProportion,
  'color.combination': colorCombination,
  'color.gradient': colorGradient,
  'color.scales': colorScales,

  // visual guide: typography
  'type.typeface': typeTypeface,
  'type.scale': typeScale,
  'type.styles': typeStyles,
  'type.guardrails': typeGuardrails,
  'type.hierarchy': typeHierarchy,
  'type.specimen': typeSpecimen,

  // visual guide: logo
  'logo.variants': logoVariants,
  'logo.clearspace': logoClearspace,
  'logo.minimum_size': logoMinimumSize,
  'logo.misuse': logoMisuse,
  'logo.partnership': logoPartnership,
};

export function supportsBlockType(blockType: string): boolean {
  return blockType in NORMALIZERS;
}

/**
 * Return the block in export shape. Supported blocks are expanded into the
 * three-layer + envelope contract; unsupported blocks keep their flat payload.
 */
export function normalizeBlock(block: SourceBlock): NormalizedBlock {
  const normalizer = NORMALIZERS[block.block_type];

  if (normalizer === undefined) {
    return { ...block };
  }

  return {
    id: block.id,
    block_type: block.block_type,
    page: block.page,
    provenance: block.provenance,
    ...normalizer(block.payload, block.provenance),
  };
}

export * from './envelope.js';
export { gradientMidpointNote } from './color.js';
export { clearspaceInsets } from './logo.js';
