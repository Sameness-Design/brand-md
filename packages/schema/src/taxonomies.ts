/**
 * Advisory vocabularies, ported from the Sameness platform.
 *
 * These are deliberately *not* enforced. The platform validates a role as
 * `string|max:100` and offers these as suggestions with a free-text escape
 * hatch, because real brands have roles no fixed list anticipates. The
 * validator warns on an off-list value and never rejects it.
 */

/** Suggested Foundation colour roles. */
export const COLOR_ROLES = [
  'primary',
  'secondary',
  'accent',
  'neutral',
  'surface',
  'success',
  'warning',
  'error',
  'info',
] as const;

/** Suggested Foundation type roles. */
export const TYPE_ROLES = [
  'display',
  'headline',
  'title',
  'body',
  'label',
  'caption',
  'mono',
] as const;

/** Suggested Foundation logo roles. */
export const LOGO_ROLES = [
  'primary',
  'wordmark',
  'brandmark',
  'horizontal-lockup',
  'vertical-lockup',
  'partnership',
] as const;

/** The backgrounds a logo variant is drawn for. */
export const LOGO_COLOR_MODES = ['light', 'dark', 'monochrome'] as const;

/** Numeric font weights, matching the platform's upload validation. */
export const FONT_WEIGHTS = [100, 200, 300, 400, 500, 600, 700, 800, 900] as const;

export const FONT_STYLES = ['normal', 'italic'] as const;

/**
 * Where a block's content came from. The platform stores `user_input`,
 * `brand_import` and `ai_generated`; the export maps them onto these three,
 * which is what reaches `meta.provenance`.
 */
export const PROVENANCE_VALUES = ['user_edited', 'imported', 'ai_generated', 'default'] as const;

export type Provenance = (typeof PROVENANCE_VALUES)[number];

/** Source-file provenance values, mapped to export provenance on normalize. */
export const PROVENANCE_MAP: Record<string, Provenance> = {
  user_input: 'user_edited',
  brand_import: 'imported',
  ai_generated: 'ai_generated',
  user_edited: 'user_edited',
  imported: 'imported',
  default: 'default',
};

/** The media kinds a single (non-system) block can describe. */
export const MEDIA_KINDS = ['imagery', 'imagery_styles', 'video', 'audio'] as const;

export type MediaKind = (typeof MEDIA_KINDS)[number];

/** Directory name under `brand/media/` for each media kind. */
export const MEDIA_KIND_DIRECTORIES: Record<MediaKind, string> = {
  imagery: 'imagery',
  imagery_styles: 'imagery-styles',
  video: 'video',
  audio: 'audio',
};

/** Human labels used for the Media DNA headings in brand.md. */
export const MEDIA_KIND_LABELS: Record<MediaKind, string> = {
  imagery: 'Imagery',
  imagery_styles: 'Imagery Styles',
  video: 'Video',
  audio: 'Audio',
};
