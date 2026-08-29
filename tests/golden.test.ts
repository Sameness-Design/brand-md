import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  assembleGraph,
  hasErrors,
  loadBrandSource,
  renderBrandMarkdown,
  renderDesignTokens,
  resolveSections,
} from '../packages/core/src/index.js';

/**
 * The committed example outputs are the regression net for the renderers.
 *
 * A normalizer change that alters one field shows up here as a diff in a file a
 * human can read, which is the point — a brand.md is read by agents, and a
 * silent change to how it reads is a silent change to what they do.
 */
const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

function buildExample(name: string) {
  const root = join(repoRoot, 'examples', name);
  const source = loadBrandSource(join(root, 'brand'));

  expect(
    source.diagnostics.filter((d) => d.level === 'error'),
    `${name} source has errors`,
  ).toEqual([]);
  expect(hasErrors(source)).toBe(false);

  const committedMarkdown = readFileSync(join(root, 'dist/brand.md'), 'utf8');
  // Pin the timestamp to the committed one; a rebuild is not drift merely
  // because time passed.
  const generatedAt = /^\*\*Generated:\*\* (.+)$/m.exec(committedMarkdown)?.[1]?.trim();
  const graph = assembleGraph(source, { generatedAt });

  return {
    graph,
    committedMarkdown,
    committedTokens: readFileSync(join(root, 'dist/design-tokens.json'), 'utf8'),
    markdown: renderBrandMarkdown(graph, { sections: resolveSections(undefined) }),
    tokens: `${JSON.stringify(renderDesignTokens(graph), null, 2)}\n`,
  };
}

describe.each(['acme', 'minimal'])('example: %s', (name) => {
  const built = buildExample(name);

  it('renders brand.md exactly as committed', () => {
    expect(built.markdown).toBe(built.committedMarkdown);
  });

  it('renders design-tokens.json exactly as committed', () => {
    expect(built.tokens).toBe(built.committedTokens);
  });
});

describe('example: acme', () => {
  const { graph, markdown } = buildExample('acme');

  it('exercises every system', () => {
    expect(Object.keys(graph.systems).sort()).toEqual(['identity', 'motion', 'verbal', 'visual']);
  });

  it('lints clean, so the example never teaches a broken pattern', () => {
    expect(graph.export.validation.issues).toEqual([]);
    expect(markdown).not.toContain('### Known Gaps');
  });

  it('pushes identity decisions down into the blocks they govern', () => {
    const palette = graph.systems['visual']!.blocks.find(
      (b) => b['block_type'] === 'color.palette',
    )!;
    const governedBy = (palette['relationship_layer'] as Record<string, unknown>)['governed_by'];

    expect(governedBy).toEqual([
      {
        decision: 'One green, never two',
        because: 'Recognition compounds; a second green halves it.',
        scope: 'block',
      },
    ]);
  });
});

describe('example: minimal', () => {
  const { markdown, graph } = buildExample('minimal');

  it('states every absent system explicitly rather than omitting it', () => {
    // The negative statement is the whole safety property: a model that reads
    // "not defined, ask for direction" does not invent, and a model that reads
    // nothing at all does.
    for (const label of ['Imagery', 'Imagery Styles', 'Video', 'Audio']) {
      expect(markdown).toContain(
        `Status: not defined for this brand. Do not invent ${label} guidance; ask for direction instead.`,
      );
    }

    expect(markdown).toContain(
      'This brand defines no Media DNA blocks. For imagery, video, or audio tasks, compose from the Visual System and ask for direction instead of inventing media guidance.',
    );
  });

  it('still emits usable design tokens from Foundation alone', () => {
    expect(graph.foundation.colors).toHaveLength(2);
    expect(Object.keys(graph.systems)).toEqual([]);
  });
});
