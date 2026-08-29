import { resolve } from 'node:path';
import { assembleGraph, hasErrors, loadBrandSource } from '@sameness/brand-context-core';
import { flagString, type ParsedArgs } from '../args.js';
import { green, red, reportDiagnostics, reportValidationIssues, yellow } from '../report.js';

/**
 * Check a brand source without producing anything.
 *
 * Two distinct failure modes, and they exit differently on purpose:
 *
 * - **Errors** — the source cannot be read or does not match the schema. Exit 1.
 *   Nothing can be built from it.
 * - **Lint findings** — the source builds, but something inside it points at
 *   nothing. Exit 0 by default, because a brand mid-authoring is a normal state
 *   and a build that refuses to run is a build nobody runs. Pass `--strict` to
 *   fail on these too, which is what a release pipeline wants.
 */
export function validate(args: ParsedArgs): number {
  const cwd = resolve(flagString(args.flags, 'cwd') ?? process.cwd());
  const brandDir = resolve(cwd, flagString(args.flags, 'source') ?? 'brand');

  const source = loadBrandSource(brandDir);
  reportDiagnostics(source.diagnostics);

  if (hasErrors(source)) {
    process.stderr.write(`${red('invalid')} — the source could not be compiled.\n`);

    return 1;
  }

  const graph = assembleGraph(source);
  const issues = graph.export.validation.issues;

  if (issues.length > 0) {
    reportValidationIssues(issues);

    const strict = args.flags['strict'] === true;
    process.stderr.write(
      `${yellow('lint')} ${issues.length} unresolved reference${issues.length === 1 ? '' : 's'}. ` +
        'These are reported in brand.md under "Known Gaps" so a reader treats them as unavailable.\n',
    );

    if (strict) {
      return 1;
    }
  }

  const warnings = source.diagnostics.filter((d) => d.level === 'warning').length;
  const blocks = Object.values(graph.systems).reduce((n, s) => n + s.blocks.length, 0);

  process.stdout.write(
    `${green('valid')} ${blocks} blocks, ${issues.length} lint findings, ${warnings} warnings\n`,
  );

  return 0;
}
