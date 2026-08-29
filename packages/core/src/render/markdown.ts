import { MEDIA_KIND_LABELS, blockLabel, type MediaKind } from '@sameness/brand-context-schema';
import { isRecord } from '../php.js';
import type { BrandGraph, SystemGraph } from '../graph/assemble.js';

/**
 * Renders `brand.md` — the portable, AI-executable brand guideline.
 *
 * This is a faithful port of the platform's renderer, with four deliberate
 * divergences where the hosted equivalent does not exist locally. Each is
 * marked at the point it happens. Everything else — section order, heading
 * levels, the JSON fences, the execution rules, the task recipes — is identical,
 * because the whole value of an open builder is that its output is the same file.
 */

/** The scopeable sections of brand.md, in render order. */
export const SECTIONS: Record<string, string> = {
  identity: 'Brand Identity',
  voice: 'Voice System',
  visual: 'Visual System',
  motion: 'Motion',
  media: 'Media DNA',
};

export const DEFAULT_SECTIONS = ['identity', 'voice', 'visual', 'motion', 'media'];

/**
 * Resolve a `--scope` value into section keys. Unknown keys are ignored and an
 * unusable scope falls back to the default, so a typo narrows nothing silently.
 */
export function resolveSections(raw: string | undefined): string[] {
  const value = (raw ?? '').trim().toLowerCase();

  if (value === '' || value === 'core' || value === 'all') {
    return DEFAULT_SECTIONS;
  }

  const requested = value
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s !== '');
  const sections = Object.keys(SECTIONS).filter((key) => requested.includes(key));

  return sections.length > 0 ? sections : DEFAULT_SECTIONS;
}

function jsonBlock(value: unknown): string {
  return '```json\n' + JSON.stringify(value, null, 4) + '\n```\n';
}

function tableCell(value: unknown): string {
  const text =
    typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
      ? String(value)
      : '';

  return text.replace(/[\r\n]/g, ' ').replace(/\|/g, '\\|');
}

function markdownText(value: unknown): string {
  const text =
    typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
      ? String(value)
      : '';

  return text.replace(/[\r\n]/g, ' ').replace(/`/g, "'");
}

function renderLayer(label: string, value: unknown, headingLevel: number): string {
  return `${'#'.repeat(headingLevel)} ${label}\n\n${jsonBlock(value)}\n`;
}

/**
 * A block that no normalizer claimed keeps its flat payload. Consumers detect
 * that by the `payload` key and route the whole thing to the semantic layer,
 * because an unformalised block is meaning without guaranteed structure.
 */
function blockLayers(block: Record<string, unknown>): Record<string, unknown> {
  if ('payload' in block) {
    return {
      precision_layer: [],
      semantic_layer: block['payload'] ?? [],
      relationship_layer: [],
    };
  }

  return {
    precision_layer: block['precision_layer'] ?? [],
    semantic_layer: block['semantic_layer'] ?? [],
    relationship_layer: block['relationship_layer'] ?? [],
  };
}

function renderSystemRelationshipLayer(system: SystemGraph | undefined, level: number): string {
  const layer = system?.relationship_layer;

  if (layer === undefined || Object.keys(layer).length === 0) {
    return '';
  }

  return `${'#'.repeat(level)} System Relationship Layer\n\n${jsonBlock(layer)}\n`;
}

function renderSystemGuidelines(blocks: Record<string, unknown>[], level: number): string {
  if (blocks.length === 0) {
    return 'No visible blocks recorded.\n\n';
  }

  let md = '';

  for (const block of blocks) {
    const blockType = String(block['block_type'] ?? '');
    md += `${'#'.repeat(level)} ${blockLabel(blockType)}\n\n`;
    md += `- Key: \`${blockType}\`\n`;
    md += `- Page: ${String(block['page'] ?? '')}\n`;
    md += `- Provenance: \`${String(block['provenance'] ?? '')}\`\n`;

    if (block['reading_instruction']) {
      md += `- Reading instruction: ${String(block['reading_instruction'])}\n`;
    }

    md += '\n';
    const layers = blockLayers(block);
    md += renderLayer('Precision Layer', layers['precision_layer'], level + 1);
    md += renderLayer('Semantic Layer', layers['semantic_layer'], level + 1);
    md += renderLayer('Relationship Layer', layers['relationship_layer'], level + 1);
  }

  return md;
}

function renderFoundationGuidelines(foundation: BrandGraph['foundation']): string {
  let md = '### Foundation\n\n';
  const precision = (row: Record<string, unknown>): Record<string, unknown> =>
    isRecord(row['precision_layer']) ? row['precision_layer'] : {};

  if (foundation.colors.length > 0) {
    md += '#### Foundation Colors\n\n| Token ID | Name | Hex | Role | Group |\n|----------|------|-----|------|-------|\n';
    for (const color of foundation.colors) {
      md += `| \`${tableCell(color['token_id'])}\` | ${tableCell(color['display_name'])} | \`${tableCell(precision(color)['hex'])}\` | ${tableCell(color['role'])} | ${tableCell(color['group_name'])} |\n`;
    }
    md += '\n';
  }

  if (foundation.types.length > 0) {
    md += '#### Foundation Typography\n\n| Token ID | Name | Font | Weight | Style | Role |\n|----------|------|------|--------|-------|------|\n';
    for (const type of foundation.types) {
      const p = precision(type);
      md += `| \`${tableCell(type['token_id'])}\` | ${tableCell(type['display_name'])} | ${tableCell(p['font_family'] ?? p['font_value'])} | ${tableCell(p['weight'])} | ${tableCell(p['style'])} | ${tableCell(type['role'])} |\n`;
    }
    md += '\n';
  }

  if (foundation.logos.length > 0) {
    md += '#### Foundation Logos\n\n| Token ID | Name | Role | Color Mode | Format | Asset Path |\n|----------|------|------|------------|--------|------------|\n';
    for (const logo of foundation.logos) {
      const p = precision(logo);
      md += `| \`${tableCell(logo['token_id'])}\` | ${tableCell(logo['display_name'])} | ${tableCell(logo['role'])} | ${tableCell(logo['color_mode'])} | ${tableCell(p['format'])} | ${tableCell(p['asset_url'])} |\n`;
    }
    md += '\n';
  }

  if (foundation.motions.length > 0) {
    md += '#### Foundation Motion\n\n| Token ID | Name | Duration | Easing | Role |\n|----------|------|----------|--------|------|\n';
    for (const motion of foundation.motions) {
      const p = precision(motion);
      md += `| \`${tableCell(motion['token_id'])}\` | ${tableCell(motion['display_name'])} | ${tableCell(`${String(p['duration_ms'] ?? '')}ms`)} | \`${tableCell(p['css_value'])}\` | ${tableCell(motion['role'])} |\n`;
    }
    md += '\n';
  }

  return md;
}

function renderSingleBlockGuidelines(singleBlocks: BrandGraph['single_blocks']): string {
  let md = '';

  for (const kind of Object.keys(MEDIA_KIND_LABELS) as MediaKind[]) {
    const label = MEDIA_KIND_LABELS[kind];
    md += `### ${label}\n\n`;
    const blocks = singleBlocks[kind];

    if (blocks.length === 0) {
      // The negative statement is the feature. Silence would let a model fill
      // the gap with something plausible and wrong.
      md += `Status: not defined for this brand. Do not invent ${label} guidance; ask for direction instead.\n\n`;
      continue;
    }

    for (const block of blocks) {
      md += `#### ${String(block['label'] ?? '')}\n\n`;
      md += `- ID: \`${String(block['id'] ?? '')}\`\n`;
      md += `- Kind: \`${kind}\`\n`;

      if (block['reading_instruction']) {
        md += `- Reading instruction: ${String(block['reading_instruction'])}\n`;
      }

      md += '\n';
      md += renderLayer('Precision Layer', block['precision_layer'] ?? [], 5);
      md += renderLayer('Semantic Layer', block['semantic_layer'] ?? [], 5);
      md += renderLayer('Relationship Layer', block['relationship_layer'] ?? [], 5);
    }
  }

  return md;
}

function renderSurfaceVocabulary(glossary: BrandGraph['vocabularies']['surfaces']): string {
  const surfaces = glossary.values;

  if (surfaces.length === 0) {
    return '';
  }

  let md = '## Surface Vocabulary\n\n';
  md += `${markdownText(glossary.description)}\n\n`;
  md += '| Key | Label | Media | Hint |\n|---|---|---|---|\n';

  for (const surface of surfaces) {
    const media = Array.isArray(surface['media']) ? surface['media'].join(', ') : '';
    md += `| \`${markdownText(surface['key'])}\` | ${markdownText(surface['label'])} | ${markdownText(media)} | ${markdownText(surface['hint'])} |\n`;
  }

  md += '\n';

  for (const [alias, canonical] of Object.entries(glossary.aliases)) {
    md += `- Alias: \`${markdownText(alias)}\` → \`${markdownText(canonical)}\`\n`;
  }

  md += '\n';

  for (const surface of surfaces) {
    const spec = surface['spec'];

    if (!isRecord(spec) || Object.keys(spec).length === 0) {
      continue;
    }

    md += `### Deliverable Spec — ${markdownText(surface['label'] ?? surface['key'])}\n\n`;
    md += `${jsonBlock(spec)}\n`;
  }

  return md;
}

/**
 * DIVERGENCE 1 of 4 — the platform serves brand.md over HTTP and narrows it with
 * a `?scope=` query parameter. A local build narrows it with a CLI flag instead.
 */
function renderScopeGuide(sections: string[]): string {
  let md = '## Requesting A Narrower File\n\n';
  md += `This file currently contains: ${sections.map((s) => SECTIONS[s]).join(', ')}.\n\n`;
  md += 'Rebuild with `--scope` to change that. Available sections:\n\n';

  for (const [key, label] of Object.entries(SECTIONS)) {
    md += `- \`${key}\` — ${label}\n`;
  }

  md +=
    '\nCombine sections with commas (`brand-context build --scope identity,voice`). Omitting `--scope` includes every section.\n\n';

  return md;
}

/**
 * DIVERGENCE 2 of 4 — the platform links to its hosted brand.json, MCP endpoint,
 * JSON-LD and llms.txt. A local build produces two files and no endpoint, so this
 * section names what actually exists and is honest about what a static file
 * cannot do.
 */
function renderSourceOfTruth(): string {
  let md = '## Source Of Truth\n\n';
  md +=
    'This file is the readable guideline, generated from versioned source files. The machine-readable design tokens sit alongside it.\n\n';
  md += '- Design tokens: `design-tokens.json` (DTCG format)\n';
  md += '- Source of this file: the `brand/` directory it was built from\n';
  md += '- Rebuild: `npx brand-context build`\n\n';
  md +=
    'This file is a snapshot. It cannot answer a query, tell you when it went stale, or enforce anything — for live retrieval, versioning and governance across a team, see https://sameness.design.\n\n';

  return md;
}

/**
 * DIVERGENCE 3 of 4 — the platform summarises a hosted media library with
 * download URLs. A local build summarises the `brand/assets/` directory, and
 * omits the section entirely when there is no such directory.
 */
function renderAssetLibrary(assets: BrandGraph['assets']): string {
  if (assets.items === 0) {
    return '';
  }

  let md = '## Asset Library\n\n';
  md += `${assets.items} approved brand files ship alongside this file — use them instead of generating stand-ins. Paths are relative to the brand source directory.\n\n`;

  for (const folder of assets.folders) {
    md += `- ${markdownText(folder.name)} (${folder.count} files)\n`;
  }

  return `${md}\n`;
}

export interface RenderMarkdownOptions {
  sections?: string[];
}

export function renderBrandMarkdown(
  graph: BrandGraph,
  options: RenderMarkdownOptions = {},
): string {
  const sections = options.sections ?? DEFAULT_SECTIONS;
  const has = (section: string): boolean => sections.includes(section);
  const { brand, foundation, systems, single_blocks: singleBlocks } = graph;

  let md = '';

  md += `# ${brand.name}\n\n`;
  if (brand.description) {
    md += `${brand.description}\n\n`;
  }
  md += `**Export Version:** ${graph.export_version}  \n`;
  md += `**Contract Version:** ${graph.contract_version}  \n`;
  md += `**Scope:** ${sections.join(', ')}  \n`;
  md += `**Generated:** ${graph.generated_at}\n\n`;

  // Which media kinds actually carry blocks — routing text must never send a
  // task to a media system this brand has not defined.
  const mediaKindLabels: Record<MediaKind, string> = {
    imagery: 'imagery',
    imagery_styles: 'curatorial image style selection',
    video: 'video',
    audio: 'audio',
  };
  const availableMediaLabels = (Object.keys(mediaKindLabels) as MediaKind[])
    .filter((kind) => singleBlocks[kind].length > 0)
    .map((kind) => mediaKindLabels[kind]);

  md += '## How To Use This File\n\n';
  md += `This is the portable, AI-executable brand guideline for ${brand.name}. Use it as the public source of truth for brand identity, voice, visual systems, media guidance, and implementation rules.\n\n`;
  md += '- Start with Identity when making strategic or creative decisions.\n';
  md += '- Use Voice for copy, tone, channel behavior, and audience calibration.\n';
  md += '- Use Visual System for color, typography, logo, and motion execution.\n';
  md +=
    availableMediaLabels.length === 0
      ? '- This brand defines no Media DNA blocks. For imagery, video, or audio tasks, compose from the Visual System and ask for direction instead of inventing media guidance.\n'
      : `- Use Media DNA only when the task involves ${availableMediaLabels.join(', ')}.\n`;
  md +=
    '- When a precise implementation value is needed, prefer the precision layer over prose.\n\n';

  const validation = graph.export.validation;

  if (validation.status === 'issues') {
    md += '### Known Gaps\n\n';
    md +=
      'Automated validation found unresolved references in this export. Treat the affected values as unavailable — ask for direction rather than guessing:\n\n';

    for (const item of validation.issues.slice(0, 20)) {
      md += `- ${markdownText(item.message)}\n`;
    }

    md += '\n';
  }

  md += renderScopeGuide(sections);
  md += renderSourceOfTruth();

  if (has('identity')) {
    md += '## Brand Identity\n\n';
    md += renderSystemRelationshipLayer(systems['identity'], 3);
    md += renderSystemGuidelines(systems['identity']?.blocks ?? [], 3);
  }

  if (has('voice')) {
    md += '## Voice System\n\n';
    md += renderSystemRelationshipLayer(systems['verbal'], 3);
    md += renderSystemGuidelines(systems['verbal']?.blocks ?? [], 3);
  }

  if (has('visual')) {
    md += '## Visual System\n\n';
    md += renderFoundationGuidelines(foundation);
    md += renderSystemRelationshipLayer(systems['visual'], 3);
    md += renderSystemGuidelines(systems['visual']?.blocks ?? [], 3);
  }

  if (has('motion')) {
    md += '## Motion\n\n';
    md += renderSystemRelationshipLayer(systems['motion'], 3);
    md += renderSystemGuidelines(systems['motion']?.blocks ?? [], 3);
  }

  if (has('media')) {
    md += '## Media DNA\n\n';
    md += renderSingleBlockGuidelines(singleBlocks);
  }

  md += renderSurfaceVocabulary(graph.vocabularies.surfaces);
  md += renderAssetLibrary(graph.assets);

  // DIVERGENCE 4 of 4 — the platform can append its published guide prose here
  // under `?scope=all`. There are no guide pages outside the platform, so the
  // section does not exist in an open build rather than rendering empty.

  md += '## AI Execution Rules\n\n';
  md +=
    '- Use the precision layer for exact values, token IDs, dimensions, durations, and asset references.\n';
  md +=
    '- Use the semantic layer for meaning, creative guidance, generation prompts, examples, and explanations.\n';
  md +=
    '- Use the relationship layer for selection logic, dependencies, pairings, governance, and conflict resolution.\n';
  md +=
    "- When a block carries relationship_layer.governed_by, those identity decisions constrain it: apply the decision and its reasoning before using the block's values. A scope naming an item id constrains that item specifically.\n";
  md +=
    '- Do not invent brand values, colors, fonts, logos, voice traits, media styles, or motion rules that are absent from this file.\n';
  md +=
    '- Do not state facts, statistics, dates, program names, or proof points that do not appear in this file. If a task requires facts the file lacks, ask for them instead of inventing them.\n';
  md +=
    '- Resolve conflicts by reading Identity first, then the relevant system relationship layer, then the most specific block for the target surface.\n';
  md += '- Ask for clarification when a required token, asset, surface, audience, or channel is missing.\n\n';

  md += '## Task Recipes\n\n';
  md += '### Copy And Messaging\n\n';
  md += '1. Read Brand Identity for premise, positioning, personality, and decisions.\n';
  md += '2. Apply Voice Identity as the constant voice baseline.\n';
  md += '3. Apply Tone Modulation only when the channel or situation is known.\n';
  md += '4. Calibrate for Audience without changing the core brand voice.\n';
  md += '5. Use Tone Samples as examples, not as new rules.\n\n';
  md += '### Visual And UI Work\n\n';
  md += '1. Use Foundation colors, type, logos, and motion tokens as primitives.\n';
  md += '2. Apply Color, Typography, Logo, and Motion relationship layers before composing layouts.\n';
  md += '3. Use approved pairings, proportions, hierarchy, and logo rules instead of freeform styling.\n';
  md += '4. Never recreate the logo with AI; use approved logo assets.\n\n';
  md += '### Media Generation\n\n';

  if (availableMediaLabels.length === 0) {
    md +=
      'No media DNA blocks are defined for this brand. Do not invent imagery, video, or audio guidance; compose from the Visual System and ask for direction.\n\n';
  } else {
    const unavailable = Object.values(mediaKindLabels).filter(
      (label) => !availableMediaLabels.includes(label),
    );

    md += `1. Choose the matching media block; this brand defines ${availableMediaLabels.join(', ')}.\n`;
    md += '2. Match the target surface against relationship_layer.applies_to.\n';
    md += '3. For imagery styles, match medium first, then usage, mood, characteristics, and keywords.\n';
    md += '4. Use referenced DNA blocks for executable generation parameters when a style points to one.\n';

    if (unavailable.length > 0) {
      md += `5. No blocks exist for ${unavailable.join(', ')} — do not invent guidance for those media.\n`;
    }

    md += '\n';
  }

  md += '---\n\n*Generated with brand.md — https://github.com/Sameness-Design/brand.md*\n';

  return md;
}
