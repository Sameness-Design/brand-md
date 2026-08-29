import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import {
  assembleGraph,
  hasErrors,
  loadBrandSource,
  renderBrandMarkdown,
  renderDesignTokens,
  resolveSections,
} from '@sameness/brand-context-core';
import { flagBool, flagString, type ParsedArgs } from '../args.js';
import { dim, green, red, reportDiagnostics, reportValidationIssues } from '../report.js';

export interface BuildOutput {
  markdown: string;
  designTokens: string;
}

/**
 * Compile a brand source directory into its two outputs.
 *
 * Exposed separately from the command so `check` can build without writing —
 * comparing what a rebuild *would* produce against what is committed is the
 * whole point of that command.
 */
export function buildOutputs(
  brandDir: string,
  options: { scope?: string | undefined; generatedAt?: string | undefined } = {},
): { outputs: BuildOutput; graph: ReturnType<typeof assembleGraph>; ok: boolean } {
  const source = loadBrandSource(brandDir);
  reportDiagnostics(source.diagnostics);

  if (hasErrors(source)) {
    return {
      outputs: { markdown: '', designTokens: '' },
      graph: undefined as never,
      ok: false,
    };
  }

  const graph = assembleGraph(source, { generatedAt: options.generatedAt });
  const sections = resolveSections(options.scope);

  return {
    outputs: {
      markdown: renderBrandMarkdown(graph, { sections }),
      designTokens: `${JSON.stringify(renderDesignTokens(graph), null, 2)}\n`,
    },
    graph,
    ok: true,
  };
}

export function build(args: ParsedArgs): number {
  const cwd = resolve(flagString(args.flags, 'cwd') ?? process.cwd());
  const brandDir = resolve(cwd, flagString(args.flags, 'source') ?? 'brand');
  const outDir = resolve(cwd, flagString(args.flags, 'out') ?? 'dist');

  const { outputs, graph, ok } = buildOutputs(brandDir, {
    scope: flagString(args.flags, 'scope'),
  });

  if (!ok) {
    process.stderr.write(`${red('build failed')} — fix the errors above and try again.\n`);

    return 1;
  }

  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'brand.md'), outputs.markdown);
  writeFileSync(join(outDir, 'design-tokens.json'), outputs.designTokens);

  if (flagBool(args.flags, 'debug-graph')) {
    // Not a product surface. The graph exists so both renderers see the same
    // resolved brand; writing it out is a debugging aid, not an output format.
    writeFileSync(join(outDir, 'graph.debug.json'), `${JSON.stringify(graph, null, 2)}\n`);
  }

  const validation = graph.export.validation;
  if (validation.status === 'issues') {
    reportValidationIssues(validation.issues);
  }

  const blockCount = Object.values(graph.systems).reduce((n, s) => n + s.blocks.length, 0);
  process.stdout.write(
    `${green('built')} ${blockCount} blocks, ${graph.foundation.colors.length} colors, ${graph.foundation.types.length} type tokens\n`,
  );
  process.stdout.write(`${dim('  →')} ${join(outDir, 'brand.md')}\n`);
  process.stdout.write(`${dim('  →')} ${join(outDir, 'design-tokens.json')}\n`);

  return 0;
}
