import type { SourceDiagnostic, ValidationIssue } from '@sameness/brand-context-core';

const RED = '\u001b[31m';
const YELLOW = '\u001b[33m';
const GREEN = '\u001b[32m';
const DIM = '\u001b[2m';
const RESET = '\u001b[0m';

const useColor = process.stdout.isTTY === true && process.env['NO_COLOR'] === undefined;

function paint(color: string, text: string): string {
  return useColor ? `${color}${text}${RESET}` : text;
}

export const red = (t: string): string => paint(RED, t);
export const yellow = (t: string): string => paint(YELLOW, t);
export const green = (t: string): string => paint(GREEN, t);
export const dim = (t: string): string => paint(DIM, t);

/**
 * Diagnostics go to stderr, results to stdout, so `brand-context build > out.md`
 * stays usable and a CI log still shows the warnings.
 */
export function reportDiagnostics(diagnostics: SourceDiagnostic[]): void {
  for (const d of diagnostics) {
    const label = d.level === 'error' ? red('error') : yellow('warning');
    process.stderr.write(`${label} ${dim(d.file)} ${d.message}\n`);
  }
}

/**
 * Lint findings are warnings, not failures. A brand mid-authoring is a normal
 * state; what matters is that the gap is stated rather than silently exported.
 */
export function reportValidationIssues(issues: ValidationIssue[]): void {
  for (const issue of issues) {
    process.stderr.write(`${yellow('lint')} ${dim(issue.type)} ${issue.message}\n`);
  }
}
