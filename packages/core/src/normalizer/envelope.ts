import { PROVENANCE_MAP } from '@sameness/brand-context-schema';

/** A block as it comes off disk, before normalization. */
export interface SourceBlock {
  id: string;
  block_type: string;
  /** Where the block was authored — the source file path, relative to `brand/`. */
  page: string;
  provenance: string;
  payload: Record<string, unknown>;
}

export type NormalizedBlock = Record<string, unknown>;

export type BlockNormalizer = (
  payload: Record<string, unknown>,
  provenance: string,
) => Record<string, unknown>;

export interface Completeness {
  required_filled: number;
  required_total: number;
  grade: 'empty' | 'partial' | 'sufficient_for_generation';
}

/**
 * The universal export envelope every normalized block carries.
 *
 * `completeness` is the honest signal a consumer needs: a block graded `empty`
 * is a block that should be asked about, not guessed at. `reading_instruction`
 * is written for the agent reading the block, not for a human browsing it.
 */
export function envelope(
  retrievalTags: string[],
  readingInstruction: string,
  filled: number,
  total: number,
  provenance: string,
  sourceBlocks: string[] = [],
): Record<string, unknown> {
  return {
    retrieval_tags: retrievalTags,
    reading_instruction: readingInstruction,
    completeness: {
      required_filled: filled,
      required_total: total,
      grade: filled === 0 ? 'empty' : filled >= total ? 'sufficient_for_generation' : 'partial',
    } satisfies Completeness,
    meta: {
      provenance: PROVENANCE_MAP[provenance] ?? 'default',
      generated_at: null,
      source_blocks: sourceBlocks,
    },
  };
}

/** Count the non-empty string fields of a flat precision/semantic map. */
export function filledCount(fields: Record<string, unknown>): number {
  return Object.values(fields).filter((v) => typeof v === 'string' && v.trim() !== '').length;
}
