import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { describe, expect, it } from 'vitest';
import { BLOCK_SOURCE_SCHEMAS, blockSourceSchema } from '../src/source.js';
import { systemKeyFor } from '../src/blocks.js';

const acmeRoot = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../examples/acme/brand',
);

/**
 * A schema that validates keys the normalizer never reads is worse than no
 * schema: it reports success on a payload the renderer will silently ignore.
 *
 * These tests pin the two properties that matter — a real payload passes, and
 * passing it does not change it. The second is what caught `typefaces` vs
 * `faces` and `variants` vs `formats`, both of which validated cleanly against
 * key names that do not exist anywhere in the pipeline.
 *
 * The input is the shipped example rather than the parity fixtures, which
 * deliberately contain malformed entries to exercise the normalizer's edge
 * handling and are supposed to fail schema validation.
 */
describe('block source schemas', () => {
  for (const blockType of Object.keys(BLOCK_SOURCE_SCHEMAS)) {
    it(`accepts the example ${blockType} without altering it`, () => {
      const system = systemKeyFor(blockType);
      const payload = parseYaml(
        readFileSync(join(acmeRoot, `${system}/${blockType}.yml`), 'utf8'),
      ) as Record<string, unknown>;

      const result = blockSourceSchema(blockType).safeParse(payload);

      expect(result.success, JSON.stringify(result.error?.issues)).toBe(true);
      // No injected defaults, no dropped keys.
      expect(result.data).toEqual(payload);
    });
  }

  it('carries unknown keys through instead of rejecting them', () => {
    const result = blockSourceSchema('color.gradient').safeParse({
      gradients: [],
      somethingTheStandardHasNotFormalisedYet: { nested: true },
    });

    expect(result.success).toBe(true);
    expect(result.data).toHaveProperty('somethingTheStandardHasNotFormalisedYet');
  });

  it('rejects a palette colour with no id, because it would vanish silently', () => {
    const result = blockSourceSchema('color.palette').safeParse({
      colors: [{ hex: '#184F35', role: 'primary' }],
    });

    expect(result.success).toBe(false);
  });

  it('accepts a hex with or without the leading hash inside a block payload', () => {
    for (const hex of ['#184F35', '184F35']) {
      const result = blockSourceSchema('color.palette').safeParse({
        colors: [{ id: 'color.primary.1', hex }],
      });

      expect(result.success, hex).toBe(true);
    }
  });
});
