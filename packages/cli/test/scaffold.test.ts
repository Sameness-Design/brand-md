import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CORE_PROFILE, extendedBlocks } from '@sameness/brand-context-schema';
import { assembleGraph, hasErrors, loadBrandSource } from '@sameness/brand-context-core';
import { CORE_FILES, fullScaffold } from '../src/scaffold.js';

/**
 * What `init` writes is the first thing every user sees, and it is the one file
 * set nobody reviews before running. These tests pin the invariant: a freshly
 * scaffolded brand must always load, build and validate without errors.
 */
function scaffoldInto(files: Record<string, string>): string {
  const root = join(mkdtempSync(join(tmpdir(), 'bc-scaffold-')), 'brand');

  for (const [relPath, contents] of Object.entries(files)) {
    const full = join(root, relPath);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, contents);
  }

  return root;
}

describe('core profile', () => {
  it('is the 21 blocks a person can answer in conversation', () => {
    expect(CORE_PROFILE).toHaveLength(21);
    expect(extendedBlocks()).toHaveLength(10);
  });

  it('excludes exactly the blocks that need a canvas, each with a stated reason', () => {
    expect(extendedBlocks().map((b) => b.blockType).sort()).toEqual([
      'color.gradient',
      'color.photography',
      'color.scales',
      'logo.clearspace',
      'logo.partnership',
      'motion.prompt_fragments',
      'type.hierarchy',
      'type.scale',
      'type.specimen',
      'type.styles',
    ]);

    for (const { reason } of extendedBlocks()) {
      expect(reason.length).toBeGreaterThan(20);
    }
  });

  it('puts identity.decisions last, since it names blocks that must exist first', () => {
    expect(CORE_PROFILE.indexOf('identity.decisions')).toBeGreaterThan(
      CORE_PROFILE.indexOf('identity.essence'),
    );
  });
});

describe('brand-context init', () => {
  it('scaffolds a file for every block in the core profile', () => {
    const scaffolded = Object.keys(CORE_FILES)
      .map((p) => p.split('/').pop()!.replace('.yml', ''))
      .filter((stem) => stem !== 'brand' && !stem.match(/^(colors|types|logos|motions)$/));

    expect(scaffolded.sort()).toEqual([...CORE_PROFILE].sort());
  });

  it('produces a source tree that loads with no errors', () => {
    const source = loadBrandSource(scaffoldInto(CORE_FILES));

    expect(source.diagnostics.filter((d) => d.level === 'error')).toEqual([]);
    expect(hasErrors(source)).toBe(false);
  });

  it('produces a source tree that builds and lints clean', () => {
    const graph = assembleGraph(loadBrandSource(scaffoldInto(CORE_FILES)));
    const blocks = Object.values(graph.systems).reduce((n, s) => n + s.blocks.length, 0);

    expect(blocks).toBe(CORE_PROFILE.length);
    // A fresh scaffold has empty blocks, which is expected and honest — but it
    // must never have a *broken* reference, or the first thing a user sees is
    // a Known Gaps section they did not cause.
    expect(graph.export.validation.issues).toEqual([]);
  });

  it('scaffolds no extended blocks by default, and all of them under --full', () => {
    const coreStems = Object.keys(CORE_FILES).map((p) => p.split('/').pop());
    for (const { blockType } of extendedBlocks()) {
      expect(coreStems).not.toContain(`${blockType}.yml`);
    }

    const full = { ...CORE_FILES, ...fullScaffold() };
    const graph = assembleGraph(loadBrandSource(scaffoldInto(full)));
    const blocks = Object.values(graph.systems).reduce((n, s) => n + s.blocks.length, 0);

    expect(blocks).toBe(31);
  });
});
