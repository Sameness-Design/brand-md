import { isKnownSurface, normalizeSurfaces } from '@sameness/brand-context-schema';
import { isRecord, str, strList } from '../php.js';

export interface UnrecognizedApplicability {
  field: string;
  vocabulary: string;
  value: string;
}

const VOCABULARIES = {
  intents: {
    keys: ['marketing', 'editorial', 'ui', 'presentation'],
    aliases: {
      campaign: 'marketing',
      promotional: 'marketing',
      advertising: 'marketing',
      content: 'editorial',
      article: 'editorial',
      long_form: 'editorial',
      product_ui: 'ui',
      ui_microcopy: 'ui',
      product: 'ui',
      dashboard: 'ui',
      interface: 'ui',
      deck: 'presentation',
      slides: 'presentation',
    },
  },
  roles: {
    keys: ['display', 'headline', 'title', 'body', 'caption', 'label', 'metadata'],
    aliases: {
      heading: 'headline',
      header: 'headline',
      h1: 'headline',
      h2: 'title',
      h3: 'title',
      subheading: 'title',
      subtitle: 'title',
      paragraph: 'body',
      text: 'body',
      copy: 'body',
      hero: 'display',
      cta: 'label',
      button: 'label',
      tag: 'label',
      eyebrow: 'label',
      legal: 'metadata',
      fine_print: 'metadata',
      footnote: 'metadata',
      overline: 'metadata',
    },
  },
} as const;

function key(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function authoredList(value: unknown): string[] {
  if (typeof value === 'string') {
    return value
      .split(/[,\r\n]+/)
      .map((entry) => entry.trim())
      .filter((entry) => entry !== '');
  }

  return strList(value);
}

function recordUnknown(
  field: string,
  vocabulary: string,
  authored: string[],
  isKnown: (value: string) => boolean,
  unrecognized: UnrecognizedApplicability[],
): void {
  for (const value of authored) {
    if (value.toLowerCase() === 'all' || isKnown(value)) {
      continue;
    }

    unrecognized.push({ field, vocabulary, value });
  }
}

export function surfaceList(
  field: string,
  value: unknown,
  unrecognized: UnrecognizedApplicability[],
): string[] {
  const authored = authoredList(value);
  const normalized = normalizeSurfaces(authored);
  recordUnknown(field, 'surfaces', authored, isKnownSurface, unrecognized);

  return normalized;
}

export function vocabularyList(
  vocabulary: keyof typeof VOCABULARIES,
  field: string,
  value: unknown,
  unrecognized: UnrecognizedApplicability[],
): string[] {
  const authored = authoredList(value);
  const definition = VOCABULARIES[vocabulary];
  const resolved = authored.map((entry) => {
    const authoredKey = key(entry);
    const aliases = definition.aliases as Record<string, string>;

    return aliases[authoredKey] ?? authoredKey;
  });
  const normalized = definition.keys.filter((entry) => resolved.includes(entry));
  recordUnknown(
    field,
    vocabulary,
    authored,
    (entry) => {
      const authoredKey = key(entry);
      const aliases = definition.aliases as Record<string, string>;

      return definition.keys.includes((aliases[authoredKey] ?? authoredKey) as never);
    },
    unrecognized,
  );

  return normalized;
}

export function channelRefs(value: unknown): string[] {
  const values = Array.isArray(value) ? value : [value];
  const refs = values.map((entry) => {
    const name = str(entry);
    const ref = name === '' ? '' : key(name) || 'channel';

    return ['', 'all', 'all_channels', 'channel'].includes(ref) ? '' : ref;
  });

  return [...new Set(refs.filter((entry) => entry !== ''))];
}

export function attachUnrecognized(
  normalized: Record<string, unknown>,
  unrecognized: UnrecognizedApplicability[],
): Record<string, unknown> {
  if (unrecognized.length === 0) {
    return normalized;
  }

  const meta = normalized['meta'];
  if (isRecord(meta)) {
    meta['unrecognized_applicability'] = unrecognized;
  }

  return normalized;
}
