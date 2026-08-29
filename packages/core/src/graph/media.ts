import { normalizeSurfaces, type MediaKind } from '@sameness/brand-context-schema';
import { arrayMembers, isRecord, slug, str, strList } from '../php.js';
import type { MediaSource } from '../source/types.js';

export type SingleBlocks = Record<MediaKind, Record<string, unknown>[]>;

export function completeness(filled: number, total: number): Record<string, unknown> {
  const bounded = Math.max(1, total);

  return {
    required_filled: filled,
    required_total: bounded,
    grade:
      filled === 0 ? 'empty' : filled >= bounded ? 'sufficient_for_generation' : 'partial',
  };
}

/** The medium a DNA kind targets, used to filter its surface list. */
const MEDIUM_FOR_KIND: Record<string, string> = {
  imagery: 'image',
  video: 'video',
  audio: 'audio',
};

/**
 * A DNA block: the executable generation parameters for one medium.
 *
 * `analysis` is carried through untouched — it is the authored semantic layer,
 * and the standard deliberately does not constrain its shape beyond requiring
 * that it exist before the block counts as complete.
 */
function serializeDnaBlock(entry: MediaSource, index: number): Record<string, unknown> {
  const data = entry.data;
  const medium = MEDIUM_FOR_KIND[entry.kind] ?? 'image';
  const analysis = isRecord(data['analysis']) ? data['analysis'] : {};
  const id = str(data['id']) || `${entry.kind}-${index}`;

  return {
    id,
    label: str(data['label']) || `${medium.charAt(0).toUpperCase()}${medium.slice(1)} DNA`,
    semantic_layer: analysis,
    relationship_layer: {
      applies_to: normalizeSurfaces(data['applies_to'], medium),
    },
    reading_instruction: `When choosing among ${medium} styles for a target surface, prefer one whose relationship_layer.applies_to includes that surface. Resolve surface keys via vocabularies.surfaces.`,
    completeness: completeness(Object.keys(analysis).length > 0 ? 1 : 0, 1),
  };
}

function serializeImageryStyle(style: Record<string, unknown>, ordinal: number) {
  const name = str(style['name']);
  const description = str(style['description']);
  const mood = strList(style['mood']);
  const characteristics = strList(style['characteristics']);
  const keywords = strList(style['keywords']);

  const images: Record<string, unknown>[] = [];

  for (const image of arrayMembers(style['images'])) {
    const ref = str(image['name']);
    const caption = str(image['caption']);
    // The path is what makes a style example usable: without it a consumer can
    // read about the look but never see the approved reference image.
    const url = str(image['src'] ?? image['path']);

    if (ref === '' && caption === '' && url === '') {
      continue;
    }

    images.push({
      url: url !== '' ? url : null,
      asset_ref: ref !== '' ? ref : null,
      caption: caption !== '' ? caption : null,
    });
  }

  if (
    name === '' &&
    description === '' &&
    images.length === 0 &&
    mood.length === 0 &&
    characteristics.length === 0 &&
    keywords.length === 0
  ) {
    return null;
  }

  const dnaRef = str(style['image_dna_ref'] ?? style['dnaRef']) || null;

  return {
    id: str(style['id']) || `style_${ordinal}`,
    display_order: ordinal,
    name,
    medium: str(style['medium']) || null,
    description: description || null,
    usage: str(style['usage']) || null,
    applies_to: normalizeSurfaces(style['applies_to'] ?? style['appliesTo'], 'image'),
    images,
    mood,
    characteristics,
    keywords,
    image_dna_ref: dnaRef,
    executable: dnaRef !== null,
  };
}

const IMAGERY_STYLES_READING_INSTRUCTION =
  'Curatorial imagery guide: named styles with example imagery, a description, mood, characteristics, and keywords. Each styles[].images[].url is a fetchable approved reference image for that style — use them to see the look, and as visual references when generating or selecting new imagery. To choose a style, match the target medium (styles[].medium) first, then prefer one whose applies_to includes the target surface, then match content against usage, description, mood, and keywords. Only styles with executable=true carry generation parameters, via the Image DNA block referenced by image_dna_ref. Styles with executable=false are descriptive only — never substitute a different style\'s Image DNA to generate them; if no matching style is executable, say so and ask instead of generating off-style.';

function serializeImageryStyles(entry: MediaSource): Record<string, unknown> | null {
  const label = str(entry.data['label']) || 'Imagery';
  const styles: Record<string, unknown>[] = [];
  const appliesToUnion: string[] = [];

  arrayMembers(entry.data['styles']).forEach((style, index) => {
    const mapped = serializeImageryStyle(style, index);
    if (mapped === null) {
      return;
    }
    styles.push(mapped);
    appliesToUnion.push(...mapped.applies_to);
  });

  if (styles.length === 0) {
    return null;
  }

  // A style is fully usable when it carries a description, at least one approved
  // example image, and target surfaces.
  const usable = styles.filter(
    (s) =>
      s['description'] !== null &&
      (s['images'] as unknown[]).length > 0 &&
      (s['applies_to'] as unknown[]).length > 0,
  ).length;

  return {
    id: `is.${slug(label)}`,
    label,
    semantic_layer: { styles },
    relationship_layer: { applies_to: [...new Set(appliesToUnion)] },
    completeness: completeness(usable, styles.length),
    reading_instruction: IMAGERY_STYLES_READING_INSTRUCTION,
  };
}

/**
 * Build the media blocks, giving each a slug-stable id so reordering or renaming
 * a neighbouring file never renumbers anything. Duplicate labels disambiguate
 * deterministically in encounter order (`is.imagery`, `is.imagery.2`).
 */
export function buildSingleBlocks(media: MediaSource[]): SingleBlocks {
  const single: SingleBlocks = { imagery: [], imagery_styles: [], video: [], audio: [] };
  const slugCounts = new Map<string, number>();

  media.forEach((entry, index) => {
    if (entry.kind === 'imagery_styles') {
      const serialized = serializeImageryStyles(entry);
      if (serialized === null) {
        return;
      }
      const id = serialized['id'] as string;
      const count = (slugCounts.get(id) ?? 0) + 1;
      slugCounts.set(id, count);
      if (count > 1) {
        serialized['id'] = `${id}.${count}`;
      }
      single.imagery_styles.push(serialized);

      return;
    }

    single[entry.kind].push(serializeDnaBlock(entry, index));
  });

  return single;
}
