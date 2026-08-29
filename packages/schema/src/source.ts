import { z } from 'zod';
import { BLOCK_REGISTRY } from './blocks.data.js';
import { FONT_STYLES, PROVENANCE_MAP } from './taxonomies.js';

/**
 * Schemas for the files a brand author writes under `brand/`.
 *
 * Two principles, both inherited from how the platform behaves:
 *
 * 1. **Roles are advisory.** An off-list role is a warning from the validator,
 *    never a schema error. Real brands have roles no fixed list anticipates.
 * 2. **Block payloads are permissive.** The normalizer reads the keys it knows
 *    and ignores the rest, so an unfamiliar key is carried, not rejected. What
 *    catches real mistakes is the linter's reference checking, not the schema.
 *
 * Where a structural mistake would be *silent* — a malformed palette entry that
 * simply vanishes from the export, taking every reference to it with it — the
 * schema is precise. That is why the three source blocks and `identity.decisions`
 * are typed and the derived blocks are not.
 */

/**
 * Foundation hexes are strict: the value is written straight into the brand.md
 * table and the `$value` of a design token, so a missing `#` would ship.
 */
const hex = z
  .string()
  .regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'must be a hex colour such as #184F35');

/**
 * Block-payload hexes are lenient, because the normalizer already adds a missing
 * `#` before the value is used. Rejecting what the renderer handles cleanly
 * would be friction with no safety gained.
 */
const looseHex = z
  .string()
  .regex(
    /^#?(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/,
    'must be a hex colour such as #184F35 or 184F35',
  );

/** `brand.yml` — the only required file. */
export const brandFileSchema = z.object({
  name: z.string().min(1, 'a brand needs a name'),
  description: z.string().nullish(),
  /** Pinned so a consumer can tell which contract shaped the output. */
  contract_version: z.string().nullish(),
});

export type BrandFile = z.infer<typeof brandFileSchema>;

export const foundationColorSchema = z.object({
  token_id: z.string().min(1),
  display_name: z.string().min(1),
  hex,
  role: z.string().max(100),
  group_name: z.string().nullish(),
  sort_order: z.number().int().nullish(),
});

export const foundationFontFileSchema = z.object({
  path: z.string().min(1),
  weight: z.number().int().min(1).max(1000).default(400),
  style: z.enum(FONT_STYLES).default('normal'),
});

export const foundationTypeSchema = z.object({
  token_id: z.string().min(1),
  display_name: z.string().min(1),
  font_family: z.string().min(1),
  weight: z.number().int().min(1).max(1000),
  style: z.string().max(50).default('normal'),
  /** `role` is the primary; `roles` is every role the token fills. */
  role: z.string().max(100).optional(),
  roles: z.array(z.string().max(100)).nonempty().optional(),
  group_name: z.string().nullish(),
  font_files: z.array(foundationFontFileSchema).default([]),
  sort_order: z.number().int().nullish(),
});

export const foundationLogoSchema = z.object({
  token_id: z.string().min(1),
  display_name: z.string().min(1),
  role: z.string().max(100),
  color_mode: z.string().max(20).default('light'),
  group_name: z.string().nullish(),
  /** Path to the logo file, relative to the brand source directory. */
  asset_path: z.string().nullish(),
  sort_order: z.number().int().nullish(),
});

export const foundationMotionSchema = z.object({
  token_id: z.string().min(1),
  display_name: z.string().min(1),
  role: z.string().max(100),
  value_ms: z.number().int().min(1),
  x1: z.number().min(0).max(1),
  y1: z.number(),
  x2: z.number().min(0).max(1),
  y2: z.number(),
  description: z.string().nullish(),
  sort_order: z.number().int().nullish(),
});

export const foundationColorsFileSchema = z.array(foundationColorSchema);
export const foundationTypesFileSchema = z.array(foundationTypeSchema);
export const foundationLogosFileSchema = z.array(foundationLogoSchema);
export const foundationMotionsFileSchema = z.array(foundationMotionSchema);

export type FoundationColorSource = z.infer<typeof foundationColorSchema>;
export type FoundationTypeSource = z.infer<typeof foundationTypeSchema>;
export type FoundationLogoSource = z.infer<typeof foundationLogoSchema>;
export type FoundationMotionSource = z.infer<typeof foundationMotionSchema>;

/**
 * Every block file may declare where its content came from. Anything else in
 * the file is the block payload, passed through to the normalizer.
 */
const provenanceSchema = z
  .string()
  .refine((v) => v in PROVENANCE_MAP, {
    message: `provenance must be one of: ${Object.keys(PROVENANCE_MAP).join(', ')}`,
  })
  .optional();

/** The default: known keys are read, unknown keys are carried. */
export const genericBlockSchema = z
  .object({ provenance: provenanceSchema })
  .passthrough();

/**
 * `color.palette` — the root of every colour reference in the brand. A malformed
 * entry here silently removes a token and breaks every `palette_ref` pointing at
 * it, so this one is checked properly.
 */
export const colorPaletteSchema = z
  .object({
    provenance: provenanceSchema,
    colors: z
      .array(
        z
          .object({
            id: z.string().min(1, 'each colour needs an id matching its Foundation token_id'),
            hex: looseHex.nullish(),
            title: z.string().nullish(),
            role: z.string().nullish(),
            proportion: z.number().nullish(),
            enabled: z.boolean().optional(),
            apiData: z.record(z.unknown()).optional(),
          })
          .passthrough(),
      )
      .optional(),
  })
  .passthrough();

/**
 * `type.typeface` — the root of every `family_token` reference.
 *
 * The list key is `faces` and the id key is `tokenId`, matching what the
 * normalizer reads. Naming them anything else here would validate a shape the
 * renderer never looks at, which is worse than not validating at all.
 */
export const typeTypefaceSchema = z
  .object({
    provenance: provenanceSchema,
    faces: z
      .array(
        z
          .object({
            tokenId: z
              .string()
              .min(1, 'each face needs a tokenId matching its Foundation token_id')
              .optional(),
            id: z.string().min(1).optional(),
            family: z.string().nullish(),
          })
          .passthrough()
          .refine((f) => (f.tokenId ?? f.id) !== undefined, {
            message: 'each face needs a tokenId matching its Foundation token_id',
          }),
      )
      .optional(),
  })
  .passthrough();

/** `logo.variants` — the root of every logo reference. The list key is `formats`. */
export const logoVariantsSchema = z
  .object({
    provenance: provenanceSchema,
    formats: z
      .array(
        z
          .object({
            id: z.string().min(1, 'each variant needs an id matching its Foundation token_id'),
          })
          .passthrough(),
      )
      .optional(),
  })
  .passthrough();

/**
 * `identity.decisions` — the governance edges. A decision whose `governs` list
 * points at nothing is the single most common way a brand ends up with rules no
 * consumer ever applies, so the shape is checked and the targets are linted.
 */
export const identityDecisionsSchema = z
  .object({
    provenance: provenanceSchema,
    decisions: z
      .array(
        z
          .object({
            title: z.string().nullish(),
            because: z.string().nullish(),
            governs: z.array(z.string()).optional(),
          })
          .passthrough(),
      )
      .optional(),
  })
  .passthrough();

/** Per-block-type source schemas; anything unlisted uses the permissive default. */
export const BLOCK_SOURCE_SCHEMAS: Record<string, z.ZodTypeAny> = {
  'color.palette': colorPaletteSchema,
  'type.typeface': typeTypefaceSchema,
  'logo.variants': logoVariantsSchema,
  'identity.decisions': identityDecisionsSchema,
};

export function blockSourceSchema(blockType: string): z.ZodTypeAny {
  return BLOCK_SOURCE_SCHEMAS[blockType] ?? genericBlockSchema;
}

/** A media source file: one style/DNA entry per file under `brand/media/`. */
export const mediaBlockSchema = z
  .object({
    label: z.string().nullish(),
    slug: z.string().nullish(),
    provenance: provenanceSchema,
    applies_to: z.array(z.string()).default([]),
  })
  .passthrough();

export type MediaBlockSource = z.infer<typeof mediaBlockSchema>;

export function isKnownBlockType(blockType: string): boolean {
  return blockType in BLOCK_REGISTRY;
}
