import { readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { z } from 'zod';
import {
  BLOCK_REGISTRY,
  MEDIA_KIND_DIRECTORIES,
  MEDIA_KINDS,
  blockSourceSchema,
  brandFileSchema,
  foundationColorsFileSchema,
  foundationLogosFileSchema,
  foundationMotionsFileSchema,
  foundationTypesFileSchema,
  systemKeyFor,
  type MediaKind,
} from '@sameness/brand-context-schema';
import { isRecord } from '../php.js';
import type {
  AssetEntry,
  BrandSource,
  FoundationSource,
  MediaSource,
  SourceDiagnostic,
} from './types.js';
import type { SourceBlock } from '../normalizer/envelope.js';

const YAML_EXTENSIONS = new Set(['.yml', '.yaml']);

function listFiles(dir: string): string[] {
  let entries: string[] = [];

  try {
    entries = readdirSync(dir);
  } catch {
    return [];
  }

  return entries.flatMap((entry) => {
    const full = join(dir, entry);
    if (entry.startsWith('.')) {
      return [];
    }

    return statSync(full).isDirectory() ? listFiles(full) : [full];
  });
}

function readYaml(
  file: string,
  relPath: string,
  diagnostics: SourceDiagnostic[],
): unknown | undefined {
  try {
    return parseYaml(readFileSync(file, 'utf8'));
  } catch (error) {
    diagnostics.push({
      level: 'error',
      file: relPath,
      message: `could not be parsed as YAML: ${(error as Error).message}`,
    });

    return undefined;
  }
}

/**
 * Turn a Zod failure into diagnostics an author can act on. The path matters
 * more than the message — "colors[3].hex" tells someone where to look, "invalid
 * input" does not.
 */
function reportZodError(
  error: z.ZodError,
  relPath: string,
  diagnostics: SourceDiagnostic[],
): void {
  for (const issue of error.issues) {
    const path = issue.path.length > 0 ? issue.path.join('.') : '(root)';
    diagnostics.push({ level: 'error', file: relPath, message: `${path}: ${issue.message}` });
  }
}

function parseWith<T>(
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
  value: unknown,
  relPath: string,
  diagnostics: SourceDiagnostic[],
): T | undefined {
  const result = schema.safeParse(value);

  if (!result.success) {
    reportZodError(result.error, relPath, diagnostics);

    return undefined;
  }

  return result.data;
}

function loadFoundation(
  root: string,
  diagnostics: SourceDiagnostic[],
): FoundationSource {
  /**
   * A missing Foundation file is legitimate — a brand may define colour and no
   * motion. Only a malformed one is a problem.
   */
  // Input and output types diverge wherever the schema applies a default, so
  // the input side is left open rather than unified with the row type.
  function read<T extends { sort_order?: number | null }>(
    name: string,
    schema: z.ZodType<T[], z.ZodTypeDef, unknown>,
  ): T[] {
    const relPath = join('foundation', `${name}.yml`);
    let raw: unknown;

    try {
      raw = parseYaml(readFileSync(join(root, relPath), 'utf8'));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        diagnostics.push({
          level: 'error',
          file: relPath,
          message: `could not be read: ${(error as Error).message}`,
        });
      }

      return [];
    }

    if (raw === null || raw === undefined) {
      return [];
    }

    const parsed = parseWith(schema, raw, relPath, diagnostics) ?? [];

    // A stable order the whole export depends on: token paths, table rows and
    // design-token groups all follow it.
    return [...parsed].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  }

  return {
    colors: read('colors', foundationColorsFileSchema),
    types: read('types', foundationTypesFileSchema),
    logos: read('logos', foundationLogosFileSchema),
    motions: read('motions', foundationMotionsFileSchema),
  };
}

function mediaKindForPath(relPath: string): MediaKind | null {
  const parts = relPath.split(sep);
  const mediaIndex = parts.indexOf('media');

  if (mediaIndex === -1) {
    return null;
  }

  const dir = parts[mediaIndex + 1];

  return (
    MEDIA_KINDS.find((kind) => MEDIA_KIND_DIRECTORIES[kind] === dir) ?? null
  );
}

function loadAssets(root: string): AssetEntry[] {
  const assetRoot = join(root, 'assets');

  return listFiles(assetRoot).map((file) => {
    const rel = relative(root, file);
    const parts = relative(assetRoot, file).split(sep);

    return {
      path: rel,
      folder: parts.length > 1 ? parts[0]! : 'assets',
      extension: extname(file).replace('.', '').toLowerCase(),
      bytes: statSync(file).size,
    };
  });
}

/**
 * Read a `brand/` directory into the in-memory source model.
 *
 * Every file is optional except `brand.yml`. A block file is recognised by its
 * stem matching a registered block type, wherever it sits in the tree — the
 * directory is organisational, so reorganising the folders never breaks a build.
 */
export function loadBrandSource(root: string): BrandSource {
  const diagnostics: SourceDiagnostic[] = [];

  const brandFile = join(root, 'brand.yml');
  let identity = { name: '', description: null as string | null };

  const rawBrand = readYaml(brandFile, 'brand.yml', diagnostics);

  if (rawBrand === undefined || rawBrand === null) {
    diagnostics.push({
      level: 'error',
      file: 'brand.yml',
      message: 'is missing — every brand source needs a brand.yml with at least a name.',
    });
  } else {
    const parsed = parseWith(brandFileSchema, rawBrand, 'brand.yml', diagnostics);
    if (parsed !== undefined) {
      identity = { name: parsed.name, description: parsed.description ?? null };
    }
  }

  const blocks: SourceBlock[] = [];
  const media: MediaSource[] = [];
  const seenBlockTypes = new Map<string, string>();

  for (const file of listFiles(root)) {
    if (!YAML_EXTENSIONS.has(extname(file))) {
      continue;
    }

    const relPath = relative(root, file);
    const stem = relPath.split(sep).pop()!.replace(extname(file), '');

    if (relPath === 'brand.yml' || relPath.startsWith(`foundation${sep}`)) {
      continue;
    }

    const mediaKind = mediaKindForPath(relPath);

    if (mediaKind !== null) {
      const raw = readYaml(file, relPath, diagnostics);
      if (isRecord(raw)) {
        media.push({ kind: mediaKind, file: relPath, data: raw });
      } else if (raw !== undefined) {
        diagnostics.push({
          level: 'error',
          file: relPath,
          message: 'a media file must be a mapping of fields.',
        });
      }
      continue;
    }

    if (!(stem in BLOCK_REGISTRY)) {
      diagnostics.push({
        level: 'warning',
        file: relPath,
        message: `"${stem}" is not a known block type, so this file was not read. Name a block file after its block type, for example visual/color.palette.yml.`,
      });
      continue;
    }

    const previous = seenBlockTypes.get(stem);
    if (previous !== undefined) {
      diagnostics.push({
        level: 'error',
        file: relPath,
        message: `defines ${stem}, which is already defined in ${previous}. A block type may only be authored once.`,
      });
      continue;
    }

    const raw = readYaml(file, relPath, diagnostics);
    if (raw === undefined) {
      continue;
    }

    const payload = parseWith(
      blockSourceSchema(stem) as z.ZodType<Record<string, unknown>>,
      raw ?? {},
      relPath,
      diagnostics,
    );

    if (payload === undefined) {
      continue;
    }

    // A block filed under the wrong system still builds; the directory is a
    // convention, not a constraint.
    const expectedSystem = systemKeyFor(stem);
    const actualDir = relPath.split(sep)[0];
    if (expectedSystem !== null && actualDir !== expectedSystem && relPath.includes(sep)) {
      diagnostics.push({
        level: 'warning',
        file: relPath,
        message: `${stem} belongs to the ${expectedSystem} system but sits under "${actualDir}". This still builds; move it to ${expectedSystem}/ to keep the tree readable.`,
      });
    }

    seenBlockTypes.set(stem, relPath);

    const { provenance, ...rest } = payload;

    blocks.push({
      id: stem,
      block_type: stem,
      page: relPath,
      provenance: typeof provenance === 'string' ? provenance : 'user_input',
      payload: rest,
    });
  }

  // Registry order, so two brands with the same blocks always render them in the
  // same sequence.
  const registryOrder = Object.keys(BLOCK_REGISTRY);
  blocks.sort((a, b) => registryOrder.indexOf(a.block_type) - registryOrder.indexOf(b.block_type));
  media.sort((a, b) => a.file.localeCompare(b.file));

  return {
    root,
    brand: identity,
    foundation: loadFoundation(root, diagnostics),
    blocks,
    media,
    assets: loadAssets(root),
    diagnostics,
  };
}
