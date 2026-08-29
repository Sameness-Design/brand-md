import type {
  FoundationColorSource,
  FoundationLogoSource,
  FoundationMotionSource,
  FoundationTypeSource,
  MediaKind,
} from '@sameness/brand-context-schema';
import type { SourceBlock } from '../normalizer/envelope.js';

export interface BrandIdentity {
  name: string;
  description: string | null;
}

export interface FoundationSource {
  colors: FoundationColorSource[];
  types: FoundationTypeSource[];
  logos: FoundationLogoSource[];
  motions: FoundationMotionSource[];
}

/** A media source file: one DNA block or one curatorial style set. */
export interface MediaSource {
  kind: MediaKind;
  /** Relative path of the file it came from, used for diagnostics. */
  file: string;
  data: Record<string, unknown>;
}

/** A file in the local asset library, if the brand keeps one. */
export interface AssetEntry {
  path: string;
  folder: string;
  extension: string;
  bytes: number;
}

export interface SourceDiagnostic {
  level: 'error' | 'warning';
  file: string;
  message: string;
}

export interface BrandSource {
  /** Absolute path of the `brand/` directory the source was read from. */
  root: string;
  brand: BrandIdentity;
  foundation: FoundationSource;
  blocks: SourceBlock[];
  media: MediaSource[];
  assets: AssetEntry[];
  diagnostics: SourceDiagnostic[];
}

export function hasErrors(source: BrandSource): boolean {
  return source.diagnostics.some((d) => d.level === 'error');
}
