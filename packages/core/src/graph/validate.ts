import { arrayMembers, isRecord, str } from '../php.js';
import { unresolvedGovernsRefs } from './governs.js';
import type { BrandGraph } from './assemble.js';

export interface ValidationIssue {
  type: string;
  block: string;
  ref: string | null;
  message: string;
}

export interface ValidationResult {
  status: 'clean' | 'issues';
  checked_at: string;
  issues: ValidationIssue[];
}

/**
 * Build-time integrity lint.
 *
 * The point is not to block a build — a brand mid-authoring is a normal state.
 * The point is that a broken reference reaches the reader as a stated gap
 * instead of a value it will silently trust. An agent told "this colour pair
 * references a token that does not exist" asks; an agent handed a dangling ref
 * invents.
 */
function issue(
  type: string,
  block: string,
  ref: string | null,
  message: string,
): ValidationIssue {
  return { type, block, ref, message };
}

/** A map or list inside a block layer, as an array of its members. */
function layerItems(
  block: Record<string, unknown>,
  layer: string,
  key: string,
): Array<[string, Record<string, unknown>]> {
  const container = block[layer];

  if (!isRecord(container)) {
    return [];
  }

  const items = container[key];

  if (Array.isArray(items)) {
    return items
      .map((v, i) => [String(i), v] as [string, unknown])
      .filter((entry): entry is [string, Record<string, unknown>] => isRecord(entry[1]));
  }

  if (!isRecord(items)) {
    return [];
  }

  return Object.entries(items).filter(
    (entry): entry is [string, Record<string, unknown>] => isRecord(entry[1]),
  );
}

function allBlocks(graph: BrandGraph): Record<string, unknown>[] {
  return Object.values(graph.systems).flatMap((system) => system.blocks);
}

/** The keys of a map inside one block type's precision layer, across systems. */
function precisionKeys(graph: BrandGraph, blockType: string, mapKey: string): string[] {
  const keys = allBlocks(graph)
    .filter((block) => block['block_type'] === blockType)
    .flatMap((block) => layerItems(block, 'precision_layer', mapKey).map(([key]) => key));

  return [...new Set(keys)];
}

/**
 * Palette token ids: the `color.palette` precision tokens plus the Foundation
 * colour token ids, because a pair may legitimately name either.
 */
function paletteTokenIds(graph: BrandGraph): string[] {
  const foundationIds = graph.foundation.colors.map((c) => String(c['token_id'] ?? ''));

  return [...new Set([...foundationIds, ...precisionKeys(graph, 'color.palette', 'tokens')])].filter(
    (id) => id !== '',
  );
}

export function validateGraph(
  graph: BrandGraph,
  governableTargets: Record<string, string>,
  checkedAt: string,
): ValidationResult {
  const issues: ValidationIssue[] = [];

  const paletteTokens = paletteTokenIds(graph);
  const typefaceTokens = precisionKeys(graph, 'type.typeface', 'typefaces');
  const scaleTokens = precisionKeys(graph, 'type.scale', 'scale');
  const styleTokens = precisionKeys(graph, 'type.styles', 'styles');
  const imageryDnaIds = graph.single_blocks.imagery.map((node) => String(node['id'] ?? ''));

  for (const block of allBlocks(graph)) {
    const blockType = String(block['block_type'] ?? '');

    if (blockType === 'color.combination') {
      for (const [, pair] of layerItems(block, 'relationship_layer', 'approved_pairs')) {
        for (const side of ['background_ref', 'foreground_ref'] as const) {
          const ref = str(pair[side]);

          if (ref === '') {
            issues.push(
              issue(
                'missing_color_ref',
                blockType,
                null,
                `Approved pair ${str(pair['pair_id']) || '?'} names no ${side} — the pair is not applicable.`,
              ),
            );
          } else if (paletteTokens.length > 0 && !paletteTokens.includes(ref)) {
            issues.push(
              issue(
                'unresolved_color_ref',
                blockType,
                ref,
                `Approved pair references unknown palette token \`${ref}\`.`,
              ),
            );
          }
        }
      }
    }

    if (blockType === 'color.scales') {
      for (const [, scale] of layerItems(block, 'precision_layer', 'color_scale')) {
        const ref = str(scale['palette_ref']);

        if (ref !== '' && paletteTokens.length > 0 && !paletteTokens.includes(ref)) {
          issues.push(
            issue(
              'unresolved_color_ref',
              blockType,
              ref,
              `Color scale references unknown palette token \`${ref}\`.`,
            ),
          );
        }
      }
    }

    if (blockType === 'type.styles') {
      for (const [styleId, style] of layerItems(block, 'precision_layer', 'styles')) {
        // The refs live in `$extensions`, not `$value`: a DTCG value is a
        // literal family and size, so following the link means reading the
        // tokens the style was built from.
        const extensions = isRecord(style['$extensions']) ? style['$extensions'] : {};
        const sameness = isRecord(extensions['sameness']) ? extensions['sameness'] : {};
        const family = str(sameness['family_token']);
        const size = str(sameness['size_token']);

        if (family !== '' && typefaceTokens.length > 0 && !typefaceTokens.includes(family)) {
          issues.push(
            issue(
              'unresolved_type_ref',
              blockType,
              family,
              `Type style \`${styleId}\` references undefined typeface token \`${family}\`.`,
            ),
          );
        }

        if (size !== '' && scaleTokens.length > 0 && !scaleTokens.includes(size)) {
          issues.push(
            issue(
              'unresolved_type_ref',
              blockType,
              size,
              `Type style \`${styleId}\` references undefined scale token \`${size}\`.`,
            ),
          );
        }
      }
    }

    if (blockType === 'type.hierarchy') {
      for (const [setId, set] of layerItems(block, 'precision_layer', 'hierarchy')) {
        const extensions = isRecord(set['$extensions']) ? set['$extensions'] : {};
        const sameness = isRecord(extensions['sameness']) ? extensions['sameness'] : {};

        for (const level of arrayMembers(sameness['ordered_stack'])) {
          const ref = str(level['style_ref']);

          if (ref !== '' && styleTokens.length > 0 && !styleTokens.includes(ref)) {
            issues.push(
              issue(
                'unresolved_type_ref',
                blockType,
                ref,
                `Hierarchy set \`${setId}\` references undefined type style \`${ref}\`.`,
              ),
            );
          }
        }
      }
    }

    if (blockType === 'identity.decisions') {
      const relationship = isRecord(block['relationship_layer'])
        ? block['relationship_layer']
        : {};
      const governsKeys = arrayMembers(relationship['decisions']).flatMap((decision) =>
        Array.isArray(decision['governs']) ? decision['governs'] : [],
      );

      const unresolved = unresolvedGovernsRefs(governsKeys, governableTargets);

      // Replace the normalizer's placeholder empty list with the truth. The
      // normalizer cannot compute this: it sees one block, not the brand.
      (relationship as Record<string, unknown>)['unresolved_governs_refs'] = unresolved;

      for (const ref of unresolved) {
        issues.push(
          issue(
            'unresolved_governs_ref',
            blockType,
            ref,
            `Identity decision governs \`${ref}\`, which resolves to no known block.`,
          ),
        );
      }
    }
  }

  for (const node of graph.single_blocks.imagery_styles) {
    const semantic = isRecord(node['semantic_layer']) ? node['semantic_layer'] : {};

    for (const style of arrayMembers(semantic['styles'])) {
      const ref = str(style['image_dna_ref']);

      if (ref !== '' && !imageryDnaIds.includes(ref)) {
        issues.push(
          issue(
            'unresolved_image_dna_ref',
            String(node['id'] ?? 'imagery_styles'),
            ref,
            `Imagery style \`${str(style['name']) || str(style['id'])}\` references unknown Image DNA \`${ref}\` — it is not executable.`,
          ),
        );
      }
    }
  }

  return {
    status: issues.length === 0 ? 'clean' : 'issues',
    checked_at: checkedAt,
    issues,
  };
}
