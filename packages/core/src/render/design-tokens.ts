import { isRecord } from '../php.js';
import type { BrandGraph } from '../graph/assemble.js';

/**
 * Renders `design-tokens.json` in DTCG format.
 *
 * One inherited limitation worth stating rather than hiding: tokens are built
 * from Foundation only, so colour scales, gradients and type styles never reach
 * this file. They live in `brand.md` and the graph. That matches the platform
 * exactly; fixing it here would break parity, so it is recorded in
 * spec/CHANGELOG.md as a contract gap instead.
 */

/** Laravel's `Str::slug($value, '_')`, which the token paths are built with. */
function slugUnderscore(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

/**
 * Split a token id into its `[group, name]` path segments.
 *
 * Paths derive from the stable token id, never from list position — a consumer
 * that pinned `color.accent.1` must survive a reorder or deletion of a
 * neighbouring token.
 */
function tokenPathSegments(
  tokenId: string,
  expectedRoot: string,
  fallbackGroup: string,
  fallbackName: string,
): [string, string] {
  const segments = tokenId.split('.').filter((s) => s !== '');

  if (segments.length >= 3 && segments[0] === expectedRoot) {
    return [slugUnderscore(segments[1]!), segments.slice(2).join('.')];
  }

  return [fallbackGroup, fallbackName];
}

type TokenTree = Record<string, Record<string, unknown>>;

export function renderDesignTokens(graph: BrandGraph): Record<string, unknown> {
  const color: TokenTree = {};
  const typography: TokenTree = {};
  const logo: TokenTree = {};
  const motion: Record<string, unknown> = {};

  const counters = new Map<string, number>();
  const nextIndex = (tree: string, role: string): string => {
    const key = `${tree}:${role}`;
    const next = (counters.get(key) ?? 0) + 1;
    counters.set(key, next);

    return String(next);
  };

  const precision = (row: Record<string, unknown>): Record<string, unknown> =>
    isRecord(row['precision_layer']) ? row['precision_layer'] : {};

  for (const row of graph.foundation.colors) {
    const role = String(row['role'] ?? '');
    const roleSlug = slugUnderscore(role) || 'neutral';
    const [group, name] = tokenPathSegments(
      String(row['token_id'] ?? ''),
      'color',
      roleSlug,
      nextIndex('color', roleSlug),
    );
    (color[group] ??= {})[name] = {
      $type: 'color',
      $value: precision(row)['hex'],
      $extensions: {
        sameness: {
          token_id: row['token_id'],
          role: row['role'],
          group: row['group_name'],
        },
      },
    };
  }

  for (const row of graph.foundation.types) {
    const roleSlug = slugUnderscore(String(row['role'] ?? '')) || 'body';
    const p = precision(row);
    const [group, name] = tokenPathSegments(
      String(row['token_id'] ?? ''),
      'type',
      roleSlug,
      nextIndex('typography', roleSlug),
    );
    (typography[group] ??= {})[name] = {
      $type: 'typography',
      $value: {
        fontFamily: p['font_family'] ?? p['font_value'],
        fontWeight: p['weight'],
        fontStyle: p['style'],
      },
      $extensions: {
        sameness: {
          token_id: row['token_id'],
          role: row['role'],
          roles: row['roles'] ?? [row['role']],
        },
      },
    };
  }

  for (const row of graph.foundation.logos) {
    const roleSlug = slugUnderscore(String(row['role'] ?? '')) || 'logo';
    const p = precision(row);
    const [group, name] = tokenPathSegments(
      String(row['token_id'] ?? ''),
      'logo',
      roleSlug,
      nextIndex('logo', roleSlug),
    );
    (logo[group] ??= {})[name] = {
      $type: 'asset',
      $value: p['asset_url'],
      $extensions: {
        sameness: {
          token_id: row['token_id'],
          role: row['role'],
          color_mode: row['color_mode'],
          format: p['format'] ?? null,
          display_name: row['display_name'],
        },
      },
    };
  }

  for (const row of graph.foundation.motions) {
    const p = precision(row);
    const semantic = isRecord(row['semantic_layer']) ? row['semantic_layer'] : {};
    const key = slugUnderscore(String(row['token_id'] ?? row['display_name'] ?? ''));
    motion[key] = {
      $type: 'transition',
      $value: {
        duration: `${String(p['duration_ms'] ?? 0)}ms`,
        timingFunction: p['css_value'] ?? 'ease',
      },
      $extensions: {
        sameness: {
          token_id: row['token_id'],
          role: row['role'],
          description: semantic['description'] ?? null,
        },
      },
    };
  }

  return {
    $extensions: {
      sameness: {
        brand_version: graph.brand_version,
        export_version: graph.export_version,
        contract_version: graph.contract_version,
        generated_at: graph.generated_at,
      },
    },
    color,
    typography,
    logo,
    motion,
  };
}
