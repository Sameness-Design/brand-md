/**
 * @sameness/brand-context-schema
 *
 * The vocabulary of brand.md: which blocks exist, which
 * surfaces they can target, which roles are conventional, and what a source
 * file is allowed to contain.
 *
 * This package holds no rendering logic and has one dependency. Anything that
 * wants to read, lint or generate Brand Context can depend on it alone.
 */

export * from './blocks.js';
export * from './surfaces.js';
export * from './taxonomies.js';
export * from './source.js';

/**
 * The export contract this implementation conforms to, matching
 * `BrandExportService::CONTRACT_VERSION` on the Sameness platform. Both test
 * suites assert on it, so a contract change is loud rather than silent.
 */
export const CONTRACT_VERSION = '2026-07-30';

/** The version of the source format an author writes. */
export const SOURCE_FORMAT_VERSION = '1.0';
export * from './profile.js';
