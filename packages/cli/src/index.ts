#!/usr/bin/env node
import { createRequire } from 'node:module';
import { CONTRACT_VERSION, SOURCE_FORMAT_VERSION } from '@sameness/brand-context-schema';
import { parseArgs } from './args.js';
import { build } from './commands/build.js';
import { check } from './commands/check.js';
import { init } from './commands/init.js';
import { validate } from './commands/validate.js';
import { dim, red } from './report.js';

const require = createRequire(import.meta.url);
const PACKAGE_VERSION = (require('../package.json') as { version: string }).version;

const USAGE = `brand-context — author your brand once, compile context every AI tool can execute.

Usage
  brand-context init [--full] [--force]     scaffold a brand/ source tree
  brand-context validate [--strict]         check the source without building
  brand-context build [--scope <sections>]  compile brand.md and design-tokens.json
  brand-context check                       fail if committed output has drifted

Options
  --source <dir>    brand source directory (default: brand)
  --out <dir>       output directory (default: dist)
  --cwd <dir>       run as if from this directory
  --scope <list>    sections to include: identity,voice,visual,motion,media
  --strict          treat unresolved references as failures (validate)
  --full            scaffold every block type, not just the source blocks (init)
  --force           overwrite an existing source directory (init)
  --debug-graph     also write the assembled graph, for troubleshooting (build)
  --version         print versions
  --help            print this

Docs  https://github.com/Sameness-Design/brand.md
`;

function main(): number {
  const args = parseArgs(process.argv.slice(2));

  if (args.flags['version'] === true || args.command === 'version') {
    process.stdout.write(
      `brand-context ${PACKAGE_VERSION}\nsource format ${SOURCE_FORMAT_VERSION}\nexport contract ${CONTRACT_VERSION}\n`,
    );

    return 0;
  }

  if (args.flags['help'] === true || args.command === 'help' || args.command === undefined) {
    process.stdout.write(USAGE);

    // Bare invocation is a usage error; an explicit --help is not.
    return args.command === undefined && args.flags['help'] !== true ? 1 : 0;
  }

  switch (args.command) {
    case 'init':
      return init(args);
    case 'validate':
      return validate(args);
    case 'build':
      return build(args);
    case 'check':
      return check(args);
    default:
      process.stderr.write(`${red('unknown command')} ${args.command}\n\n${dim(USAGE)}`);

      return 1;
  }
}

process.exitCode = main();
