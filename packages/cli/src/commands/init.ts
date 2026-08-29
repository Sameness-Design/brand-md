import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { flagBool, flagString, type ParsedArgs } from '../args.js';
import { dim, green, red, yellow } from '../report.js';
import { CORE_FILES, fullScaffold } from '../scaffold.js';

const here = dirname(fileURLToPath(import.meta.url));

/** The agent prompt pack, shipped in the package and copied into the brand dir. */
function templatesRoot(): string {
  // dist/commands/init.js → package root → templates
  return resolve(here, '../../templates');
}

export function init(args: ParsedArgs): number {
  const cwd = resolve(flagString(args.flags, 'cwd') ?? process.cwd());
  const brandDir = resolve(cwd, flagString(args.flags, 'source') ?? 'brand');
  const force = flagBool(args.flags, 'force');

  if (existsSync(brandDir) && !force) {
    process.stderr.write(
      `${red('exists')} ${dim(brandDir)} already exists. Pass --force to overwrite, or --source to scaffold elsewhere.\n`,
    );

    return 1;
  }

  const files = flagBool(args.flags, 'full')
    ? { ...CORE_FILES, ...fullScaffold() }
    : CORE_FILES;

  for (const [relPath, contents] of Object.entries(files)) {
    const full = join(brandDir, relPath);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, contents);
  }

  const templates = templatesRoot();
  if (existsSync(templates)) {
    cpSync(templates, brandDir, { recursive: true });
  } else {
    process.stderr.write(
      `${yellow('warning')} the agent prompt pack was not found in this install; the source tree was still created.\n`,
    );
  }

  process.stdout.write(`${green('created')} ${Object.keys(files).length + 1} files in ${dim(brandDir)}\n\n`);
  process.stdout.write('Next:\n');
  process.stdout.write(`  1. Open ${dim('brand/AGENTS.md')} and hand it to Claude Code, Cursor, or your agent of choice.\n`);
  process.stdout.write('     It will interview you and fill these files in.\n');
  process.stdout.write(`  2. Run ${dim('npx brand-context build')} to compile brand.md and design-tokens.json.\n`);
  process.stdout.write(`  3. Point your AI tools at ${dim('dist/brand.md')} and watch what changes.\n`);

  return 0;
}
