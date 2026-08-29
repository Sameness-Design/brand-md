import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { normalizeBlock } from '../../packages/core/src/normalizer/index.js';

/**
 * Differential parity: run the Sameness platform's PHP normalizer and this
 * TypeScript port over identical fixtures, and require the JSON to match byte
 * for byte.
 *
 * This is the test that actually backs the claim that an open-source build
 * produces the same file the platform exports. Hand-written expectations prove
 * the port does what its author remembered; this proves it does what the
 * reference does.
 *
 * It needs a checkout of the platform and a PHP binary, so it skips cleanly
 * when either is missing — an outside contributor is never blocked by it. Set
 * SAMENESS_PATH to the platform checkout to run it.
 */

const here = dirname(fileURLToPath(import.meta.url));
const samenessPath = process.env['SAMENESS_PATH'];

function phpAvailable(): boolean {
  try {
    execFileSync('php', ['-v'], { stdio: 'ignore' });

    return true;
  } catch {
    return false;
  }
}

const canRun =
  samenessPath !== undefined &&
  existsSync(join(samenessPath, 'app/Services/Export/SystemBlockNormalizer.php')) &&
  existsSync(join(samenessPath, 'vendor/autoload.php')) &&
  existsSync(join(samenessPath, 'bootstrap/app.php')) &&
  phpAvailable();

describe.skipIf(!canRun)('normalizer parity with the Sameness platform', () => {
  const fixtures = JSON.parse(
    readFileSync(join(here, 'fixtures/blocks.json'), 'utf8'),
  ) as Record<string, Record<string, unknown>>;

  const reference = canRun
    ? (JSON.parse(
        execFileSync('php', [join(here, 'php-normalize.php'), samenessPath!], {
          encoding: 'utf8',
          maxBuffer: 32 * 1024 * 1024,
        }),
      ) as Record<string, unknown>)
    : {};

  it('covers every block type the platform normalizes', () => {
    expect(Object.keys(reference).sort()).toEqual(Object.keys(fixtures).sort());
  });

  for (const blockType of Object.keys(fixtures)) {
    it(`matches the reference output for ${blockType}`, () => {
      const ours = normalizeBlock({
        id: 'b1',
        block_type: blockType,
        page: 'Test Page',
        provenance: 'user_input',
        payload: fixtures[blockType]!,
      });

      // Compared as serialised JSON, not as objects: `{}` and `[]` are equal
      // enough for a deep-equality check and very much not equal to a consumer.
      expect(JSON.stringify(ours)).toBe(JSON.stringify(reference[blockType]));
    });
  }
});

describe.skipIf(canRun)('normalizer parity (skipped)', () => {
  it('reports why it did not run', () => {
    expect(canRun).toBe(false);
  });
});
