import { BLOCK_REGISTRY } from './blocks.data.js';

/**
 * The core profile: the part of the standard this toolkit scaffolds and teaches.
 *
 * Every block in the registry still compiles — a brand exported from a full
 * authoring platform round-trips unchanged. The profile decides what `init`
 * creates and what the agent prompt pack walks you through, nothing more.
 *
 * The line is: **things a person can answer in conversation**. You know your
 * colours, your fonts, your logo files, your mission and how you sound. You do
 * not *know* your type scale or your tint ramps — you build those on a canvas,
 * adjusting until they look right. That is design work, and a text file is the
 * wrong place to do it.
 */
export const CORE_PROFILE: string[] = [
  // Identity — all conversation.
  'identity.essence',
  'identity.purpose_values',
  'identity.positioning',
  'identity.personality',
  // Written last: it names the blocks it governs, so those have to exist first.
  'identity.decisions',

  // Voice — all conversation, and the group that makes a generated file feel
  // like the brand rather than merely look like it.
  'voice.identity',
  'voice.dimensions',
  'tone.modulation',
  'tone.samples',
  'voice.audience',

  // Colour — the values you have, how much of each, and which pairs are allowed.
  'color.palette',
  'color.proportion',
  'color.combination',

  // Logo — which mark, how small it may go, what may never be done to it.
  'logo.variants',
  'logo.minimum_size',
  'logo.misuse',

  // Type — the families and the written rules. The scale and style system is
  // design work; see EXCLUDED_FROM_CORE.
  'type.typeface',
  'type.guardrails',

  // Motion — why motion exists here, the numbers if you have them, and what
  // happens for people who have turned motion off.
  'motion.principles',
  'motion.foundation',
  'motion.safety.rules',
];

/**
 * Why each remaining block sits outside the core profile.
 *
 * Recorded rather than implied, so nobody adds one back on the reasonable-
 * sounding grounds that it "would be easy to support" — for most of these the
 * problem is not the format, it is that the answer cannot be arrived at in a
 * conversation.
 */
export const EXCLUDED_FROM_CORE: Record<string, string> = {
  'color.gradient':
    'Multi-stop positions are tuned by eye. A gradient nobody looked at is a guess.',
  'color.scales':
    'Tint and shade ramps are generated and then adjusted on a canvas, not recalled.',
  'type.scale': 'A size ramp is built and tested at real sizes, not stated from memory.',
  'type.styles': 'Named styles derive from a scale that the core profile does not define.',
  'type.hierarchy': 'Ordered stacks reference styles the core profile does not define.',
  'type.specimen': 'Presentation only; the authoritative tokens live in type.typeface.',
  'logo.clearspace':
    'Simple mode is one number and works, but custom mode needs measurements off the artwork. A block that is only half supported is worse than one that is absent.',
  'logo.partnership':
    'Fully authorable, but held back so the logo story stays coherent: the core profile covers which mark to use, not how marks sit together in space.',
  'motion.prompt_fragments':
    'Prompt scaffolding for generating motion is well past what a core profile should promise.',
  'color.photography':
    'Not a real block. Registered in the platform registry with no editor node and no export logic.',
};

export function isCoreBlock(blockType: string): boolean {
  return CORE_PROFILE.includes(blockType);
}

/** Every system block outside the core profile, with the reason it is excluded. */
export function extendedBlocks(): Array<{ blockType: string; reason: string }> {
  return Object.entries(BLOCK_REGISTRY)
    .filter(([type, def]) => def.category === 'system' && !isCoreBlock(type))
    .map(([blockType]) => ({
      blockType,
      reason: EXCLUDED_FROM_CORE[blockType] ?? 'Authored in a visual editor.',
    }));
}
