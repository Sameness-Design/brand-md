import {
  CONTRACT_VERSION,
  SYSTEM_KEYS,
  SYSTEM_TITLES,
  surfaceGlossary,
  systemKeyFor,
  type SystemKey,
} from '@sameness/brand-context-schema';
import { arrayMembers, isRecord, str } from '../php.js';
import { normalizeBlock } from '../normalizer/index.js';
import type { BrandSource } from '../source/types.js';
import { buildFoundation, type FoundationGraph } from './foundation.js';
import { buildSingleBlocks, type SingleBlocks } from './media.js';
import { governableTargets } from './governs.js';
import { validateGraph, type ValidationResult } from './validate.js';

export interface SystemGraph {
  key: string;
  title: string;
  relationship_layer: Record<string, unknown>;
  blocks: Record<string, unknown>[];
}

export interface BrandGraph {
  brand_version: string;
  export_version: string;
  contract_version: string;
  content_scope: string;
  generated_at: string;
  brand: { name: string; description: string | null };
  export: {
    version: string;
    content_scope: string;
    generated_at: string;
    formats: Record<string, string>;
    validation: ValidationResult;
  };
  foundation: FoundationGraph;
  systems: Record<string, SystemGraph>;
  single_blocks: SingleBlocks;
  single_blocks_availability: Record<string, boolean>;
  assets: { folders: Array<{ name: string; count: number }>; items: number };
  vocabularies: { surfaces: ReturnType<typeof surfaceGlossary> };
}

/**
 * The reading order and conflict rules for a system as a whole, above any single
 * block.
 *
 * Only identity and visual carry one. That is inherited from the platform and is
 * a real gap in the contract rather than an omission here — see
 * spec/CHANGELOG.md. Matching the reference matters more than improving on it
 * unilaterally, because a divergence would make the parity claim false.
 */
function systemRelationshipLayer(systemKey: SystemKey): Record<string, unknown> {
  if (systemKey === 'identity') {
    return {
      block_order: [
        'identity.essence',
        'identity.purpose_values',
        'identity.positioning',
        'identity.personality',
        'identity.decisions',
      ],
      resolution_order: [
        'identity.essence (the source premise, mission, vision — everything expresses this)',
        'identity.positioning.we_are_not (competitive frame; resolves conflicts other blocks cannot)',
        'identity.personality.principle_hierarchy (which principle wins when two apply)',
        'identity.purpose_values values',
        'identity.decisions (the governs edges to other systems)',
      ],
      conflict_instruction:
        'When two constraints conflict, the one earlier in resolution_order wins. Use positioning.we_are_not and personality.principle_hierarchy to resolve conflicts other blocks cannot.',
    };
  }

  if (systemKey === 'visual') {
    return {
      block_order: [
        'color.palette',
        'color.combination',
        'color.proportion',
        'color.gradient',
        'color.scales',
      ],
      resolution_order: [
        'color.palette token exact values (the Foundation; everything else references these)',
        'color.combination approved_pairs (a pair must be approved before use)',
        'color.proportion default_set / context set (surface dominance)',
        'color.gradient and color.scales derived tokens (must reference color.palette)',
      ],
      conflict_instruction:
        'When two constraints conflict, the one earlier in resolution_order wins. Derived tokens never override an approved combination or the Foundation palette.',
    };
  }

  return {};
}

/**
 * Push identity decisions down into the blocks they govern, so a consumer
 * reading one block sees the constraints on it without having to walk back up to
 * identity and work out which edges apply.
 *
 * `scope` is `'block'` for whole-block governance, or the governed item's id —
 * `type.typeface#type.display.2` governs exactly one face.
 */
function stampGovernance(
  systems: Record<string, SystemGraph>,
  singleBlocks: SingleBlocks,
): void {
  const decisionsBlock = systems['identity']?.blocks.find(
    (b) => b['block_type'] === 'identity.decisions',
  );
  const relationship = isRecord(decisionsBlock?.['relationship_layer'])
    ? decisionsBlock['relationship_layer']
    : {};
  const decisions = arrayMembers(relationship['decisions']);

  if (decisions.length === 0) {
    return;
  }

  const edges = new Map<string, Array<Record<string, string>>>();

  for (const decision of decisions) {
    for (const address of Array.isArray(decision['governs']) ? decision['governs'] : []) {
      const [base, item] = String(address).split('#', 2);
      const list = edges.get(base!) ?? [];
      list.push({
        decision: str(decision['title']),
        because: str(decision['because']),
        scope: item !== undefined && item !== '' ? item : 'block',
      });
      edges.set(base!, list);
    }
  }

  for (const system of Object.values(systems)) {
    for (const block of system.blocks) {
      const blockType = String(block['block_type'] ?? '');
      const applicable = edges.get(blockType);

      if (blockType === 'identity.decisions' || applicable === undefined) {
        continue;
      }

      const layer = isRecord(block['relationship_layer']) ? block['relationship_layer'] : {};
      block['relationship_layer'] = { ...layer, governed_by: applicable };
    }
  }

  for (const [kind, nodes] of Object.entries(singleBlocks)) {
    const kindEdges = edges.get(kind);
    if (kindEdges === undefined) {
      continue;
    }

    for (const node of nodes) {
      const semantic = isRecord(node['semantic_layer']) ? node['semantic_layer'] : {};
      const styleIds = arrayMembers(semantic['styles']).map((s) => str(s['id']));
      const applicable = kindEdges.filter(
        (edge) => edge['scope'] === 'block' || styleIds.includes(edge['scope']!),
      );

      if (applicable.length > 0) {
        const layer = isRecord(node['relationship_layer']) ? node['relationship_layer'] : {};
        node['relationship_layer'] = { ...layer, governed_by: applicable };
      }
    }
  }
}

function summariseAssets(source: BrandSource): BrandGraph['assets'] {
  const folders = new Map<string, number>();

  for (const asset of source.assets) {
    folders.set(asset.folder, (folders.get(asset.folder) ?? 0) + 1);
  }

  return {
    folders: [...folders.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    items: source.assets.length,
  };
}

export interface AssembleOptions {
  /** Overrides the generated timestamp, so golden-file tests stay stable. */
  generatedAt?: string;
}

/**
 * Assemble the source into the export graph every renderer reads.
 *
 * The graph itself is not a published output — `brand.md` and
 * `design-tokens.json` are. It exists so both renderers see exactly the same
 * resolved brand, which is the only way they can never disagree.
 */
export function assembleGraph(source: BrandSource, options: AssembleOptions = {}): BrandGraph {
  const generatedAt = options.generatedAt ?? new Date().toISOString();
  const foundation = buildFoundation(source);
  const singleBlocks = buildSingleBlocks(source.media);

  const systems: Record<string, SystemGraph> = {};

  for (const key of SYSTEM_KEYS) {
    const blocks = source.blocks
      .filter((b) => systemKeyFor(b.block_type) === key)
      .map((b) => normalizeBlock(b));

    if (blocks.length === 0) {
      continue;
    }

    systems[key] = {
      key,
      title: SYSTEM_TITLES[key],
      relationship_layer: systemRelationshipLayer(key),
      blocks,
    };
  }

  stampGovernance(systems, singleBlocks);

  const graph: BrandGraph = {
    brand_version: '1.0.0',
    export_version: '1.0',
    contract_version: CONTRACT_VERSION,
    content_scope: 'full',
    generated_at: generatedAt,
    brand: source.brand,
    export: {
      version: '1.0',
      content_scope: 'full',
      generated_at: generatedAt,
      formats: {},
      validation: { status: 'clean', checked_at: generatedAt, issues: [] },
    },
    foundation,
    systems,
    single_blocks: singleBlocks,
    single_blocks_availability: Object.fromEntries(
      Object.entries(singleBlocks).map(([kind, blocks]) => [kind, blocks.length > 0]),
    ),
    assets: summariseAssets(source),
    vocabularies: { surfaces: surfaceGlossary() },
  };

  graph.export.validation = validateGraph(
    graph,
    governableTargets(source, singleBlocks),
    generatedAt,
  );

  return graph;
}
