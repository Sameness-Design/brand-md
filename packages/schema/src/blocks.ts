import { BLOCK_REGISTRY, type BlockCategory, type BlockDefinition } from './blocks.data.js';

export { BLOCK_REGISTRY };
export type { BlockCategory, BlockDefinition };

/**
 * The four brand systems, in the order they appear in every export. Mirrors
 * `Guide::SYSTEM_KEY_ORDER` on the platform — changing it reorders brand.md.
 */
export const SYSTEM_KEYS = ['identity', 'verbal', 'visual', 'motion'] as const;

export type SystemKey = (typeof SYSTEM_KEYS)[number];

export const SYSTEM_TITLES: Record<SystemKey, string> = {
  identity: 'Identity Guide',
  verbal: 'Verbal Guide',
  visual: 'Visual Guide',
  motion: 'Motion Guide',
};

/** Every block type stored as structured brand data, in registry order. */
export const SYSTEM_BLOCK_TYPES: string[] = Object.entries(BLOCK_REGISTRY)
  .filter(([, def]) => def.category === 'system')
  .map(([type]) => type);

export function blockDefinition(blockType: string): BlockDefinition | undefined {
  return BLOCK_REGISTRY[blockType];
}

/**
 * The human label used for a block's heading. Falls back to the raw key, which
 * is how an unregistered block type still renders something readable.
 */
export function blockLabel(blockType: string): string {
  return BLOCK_REGISTRY[blockType]?.label ?? blockType;
}

/** Which system a block belongs to, or null when it is not a system block. */
export function systemKeyFor(blockType: string): SystemKey | null {
  const def = BLOCK_REGISTRY[blockType];
  if (!def || def.category !== 'system') {
    return null;
  }
  const affinity = def.guide_affinity[0];

  return affinity && (SYSTEM_KEYS as readonly string[]).includes(affinity)
    ? (affinity as SystemKey)
    : null;
}

/** System block types belonging to a system, in registry order. */
export function blockTypesForSystem(systemKey: SystemKey): string[] {
  return SYSTEM_BLOCK_TYPES.filter((type) => systemKeyFor(type) === systemKey);
}

/**
 * A source file is named after its block type verbatim — `visual/color.palette.yml`
 * holds `color.palette`, `motion/motion.safety.rules.yml` holds
 * `motion.safety.rules`. There is no mapping table and no transformation, so a
 * block type added to the registry needs nothing else to become authorable.
 *
 * The directory is organisational only. It is checked against `systemKeyFor()`
 * and a mismatch is reported as a warning, never an error — a brand that keeps
 * every file in one folder still compiles.
 */
export function fileStemFor(blockType: string): string {
  return blockType;
}

export function blockTypeForFileStem(stem: string): string | null {
  return stem in BLOCK_REGISTRY ? stem : null;
}
