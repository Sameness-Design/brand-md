import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { flagString, type ParsedArgs } from '../args.js';
import { dim, green, red } from '../report.js';
import { buildOutputs } from './build.js';

/**
 * Fail when the committed output no longer matches the source.
 *
 * This is the command that keeps a brand honest in CI. A `brand.md` committed to
 * a repository is read by every agent that touches it, so a file that has
 * drifted from its source is worse than no file — it is confidently wrong.
 *
 * The generated timestamp is pinned to the committed file's own value before
 * comparing, so a rebuild is not "drift" merely because time passed.
 */
export function check(args: ParsedArgs): number {
  const cwd = resolve(flagString(args.flags, 'cwd') ?? process.cwd());
  const brandDir = resolve(cwd, flagString(args.flags, 'source') ?? 'brand');
  const outDir = resolve(cwd, flagString(args.flags, 'out') ?? 'dist');

  const markdownPath = join(outDir, 'brand.md');
  const tokensPath = join(outDir, 'design-tokens.json');

  let committedMarkdown: string;
  let committedTokens: string;

  try {
    committedMarkdown = readFileSync(markdownPath, 'utf8');
    committedTokens = readFileSync(tokensPath, 'utf8');
  } catch {
    process.stderr.write(
      `${red('missing output')} — ${dim(outDir)} has no brand.md and design-tokens.json to compare against. Run \`brand-context build\` first.\n`,
    );

    return 1;
  }

  const generatedAt = /^\*\*Generated:\*\* (.+)$/m.exec(committedMarkdown)?.[1]?.trim();

  const { outputs, ok } = buildOutputs(brandDir, {
    scope: flagString(args.flags, 'scope'),
    generatedAt,
  });

  if (!ok) {
    return 1;
  }

  const drifted: string[] = [];
  if (outputs.markdown !== committedMarkdown) {
    drifted.push('brand.md');
  }
  if (outputs.designTokens !== committedTokens) {
    drifted.push('design-tokens.json');
  }

  if (drifted.length > 0) {
    process.stderr.write(
      `${red('drift')} ${drifted.join(' and ')} ${drifted.length === 1 ? 'does' : 'do'} not match the source. Run \`brand-context build\` and commit the result.\n`,
    );

    return 1;
  }

  process.stdout.write(`${green('up to date')} committed output matches the source\n`);

  return 0;
}
