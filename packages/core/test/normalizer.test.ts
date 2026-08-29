import { describe, expect, it } from 'vitest';
import { normalizeBlock, supportsBlockType } from '../src/normalizer/index.js';
import { colorFormats, hueFamilyFromHex } from '../src/color.js';
import { slug } from '../src/php.js';

/**
 * The expected values in this file are taken from the Sameness platform's own
 * `tests/Unit/SystemBlockNormalizerTest.php`. They are the parity contract: if
 * one of these changes, the two implementations have diverged and the "same
 * file Sameness exports" claim is no longer true.
 */
function normalize(blockType: string, payload: Record<string, unknown>, provenance = 'user_input') {
  return normalizeBlock({
    id: 'b1',
    block_type: blockType,
    page: 'Test Page',
    provenance,
    payload,
  });
}

describe('dispatch', () => {
  it('supports every migrated block type', () => {
    expect(supportsBlockType('identity.essence')).toBe(true);
    expect(supportsBlockType('logo.partnership')).toBe(true);
  });

  it('does not claim to support an unmigrated block type', () => {
    expect(supportsBlockType('color.photography')).toBe(false);
  });

  it('returns an unregistered block untouched, flat payload and all', () => {
    const block = normalize('color.photography', { anything: 'kept' });

    expect(block['payload']).toEqual({ anything: 'kept' });
    expect(block['precision_layer']).toBeUndefined();
  });
});

describe('identity', () => {
  it('splits essence into precision fields and grades completeness', () => {
    const block = normalize('identity.essence', {
      premise: 'Brands drift without a source of truth.',
      mission: 'Make brand executable.',
    });

    expect(block['precision_layer']).toEqual({
      premise: 'Brands drift without a source of truth.',
      mission: 'Make brand executable.',
      vision: '',
    });
    expect(block['completeness']).toEqual({
      required_filled: 2,
      required_total: 3,
      grade: 'partial',
    });
    expect((block['meta'] as Record<string, unknown>)['provenance']).toBe('user_edited');
    expect(block['reading_instruction']).not.toBe('');
  });

  it('grades a wholly empty block as empty', () => {
    const block = normalize('identity.essence', {});

    expect((block['completeness'] as Record<string, unknown>)['grade']).toBe('empty');
  });

  it('reads purpose and values, accepting either key spelling', () => {
    const block = normalize('identity.purpose_values', {
      purpose: 'End brand drift.',
      values: [{ title: 'Precision', description: 'Exact over approximate.' }],
    });

    expect(block['semantic_layer']).toEqual({
      purpose: 'End brand drift.',
      values: [{ name: 'Precision', behavioral_implication: 'Exact over approximate.' }],
    });
    expect((block['completeness'] as Record<string, unknown>)['grade']).toBe(
      'sufficient_for_generation',
    );
  });

  it('separates required from recommended principles', () => {
    const block = normalize('identity.personality', {
      archetype: 'The Sage',
      traits: ['precise', 'calm'],
      principles: [
        { type: 'required', rule: 'Never overstate.' },
        { type: 'recommended', rule: 'Prefer the concrete noun.' },
      ],
    });

    const semantic = block['semantic_layer'] as Record<string, unknown>;
    expect(semantic['archetype']).toBe('The Sage');
    expect(semantic['principle_hierarchy']).toEqual({
      required: ['Never overstate.'],
      recommended: ['Prefer the concrete noun.'],
    });
    expect(semantic['principle_enforcement']).toBe('semantic');
  });

  it('builds the reverse governed_by index from decisions', () => {
    const block = normalize(
      'identity.decisions',
      {
        source_story: { title: 'Origin', text: 'Founded to end brand drift.' },
        decisions: [{ title: 'One green', because: 'Recognition', governs: ['color.palette'] }],
      },
      'ai_generated',
    );

    const rl = block['relationship_layer'] as Record<string, unknown>;
    expect(rl['source_story']).toEqual({ title: 'Origin', text: 'Founded to end brand drift.' });
    expect(rl['governed_by']).toEqual({ 'color.palette': ['One green'] });
    expect(rl['unresolved_governs_refs']).toEqual([]);
    expect((block['meta'] as Record<string, unknown>)['provenance']).toBe('ai_generated');
  });
});

describe('voice', () => {
  it('maps dimension keys onto the nngroup axes with their fixed scales', () => {
    const block = normalize('voice.dimensions', {
      dimensions: { formal: 6 },
      dimensionMeanings: { formal: 'Structured, not stiff.' },
      adjectives: ['precise', 'warm'],
    });

    const precision = block['precision_layer'] as Record<string, Record<string, unknown>>;
    expect(precision['nngroup_dimensions']!['formal_casual']).toEqual({
      value: 6,
      scale: '1=formal 10=casual',
    });

    const semantic = block['semantic_layer'] as Record<string, unknown>;
    expect(semantic['brand_adjectives']).toEqual(['precise', 'warm']);
    expect(semantic['dimension_meanings']).toEqual({ formal_casual: 'Structured, not stiff.' });
  });

  it('keys channels by slugged name and marks absent overrides as inherited', () => {
    const block = normalize('tone.modulation', {
      behavioralRules: [
        { priority: 'required', enforcement: 'mechanical', rule: 'No exclamation marks.' },
      ],
      vocabulary: { swaps: [{ use: 'use', not: 'utilize' }], banned: ['synergy'] },
      channels: [{ name: 'Social post', maxWords: 18, note: 'Lead with the point.' }],
    });

    const rl = block['relationship_layer'] as Record<string, Record<string, unknown>>;
    expect(rl['behavioral_rules']).toEqual([
      { priority: 'required', enforcement: 'mechanical', rule: 'No exclamation marks.' },
    ]);
    expect(rl['vocabulary']!['banned']).toEqual(['synergy']);
    expect(rl['channels']!['social_post']).toEqual({
      max_sentence_words: 18,
      dimension_overrides: 'inherit_base',
      note: 'Lead with the point.',
      channel_constraint: '',
    });
  });

  it('only counts a sample set as filled when both sides are written', () => {
    const complete = normalize('tone.samples', {
      sampleSets: [
        {
          id: 's1',
          do: { text: 'Welcome aboard.' },
          dont: { text: 'WELCOME!!!', failureModes: ['shouty'] },
          closeButNotQuite: { text: 'Hi there.', note: 'Too flat.' },
        },
      ],
    });
    const halfWritten = normalize('tone.samples', {
      sampleSets: [{ id: 's1', do: { text: 'Welcome aboard.' } }],
    });

    const sets = (complete['semantic_layer'] as Record<string, unknown>)['sample_sets'] as Record<
      string,
      unknown
    >[];
    expect((sets[0]!['do'] as Record<string, unknown>)['text']).toBe('Welcome aboard.');
    expect(sets[0]!['close_but_not_quite']).toEqual({
      text: 'Hi there.',
      decision_edge: 'Too flat.',
    });
    expect((complete['completeness'] as Record<string, unknown>)['grade']).toBe(
      'sufficient_for_generation',
    );
    expect((halfWritten['completeness'] as Record<string, unknown>)['grade']).toBe('empty');
  });
});

describe('motion', () => {
  it('emits DTCG transition tokens with a derived role and css string', () => {
    const block = normalize('motion.foundation', {
      tokens: [
        {
          id: 'motion.standard.1',
          ms: 300,
          x1: 0.4,
          y1: 0.0,
          x2: 0.2,
          y2: 1.0,
          validIn: ['toggles'],
          usageNote: 'Ordinary state changes.',
        },
      ],
    });

    const tokens = (block['precision_layer'] as Record<string, Record<string, unknown>>)['tokens']!;
    const token = tokens['motion.standard.1'] as Record<string, unknown>;
    expect(token['$type']).toBe('transition');
    expect(token['$value']).toEqual({
      duration: '300ms',
      delay: '0ms',
      timingFunction: [0.4, 0.0, 0.2, 1.0],
    });
    expect((token['$extensions'] as Record<string, unknown>)['sameness.role']).toBe('standard');
    expect((block['meta'] as Record<string, unknown>)['source_blocks']).toEqual([
      'motion.principles',
    ]);
  });

  it('defaults an unknown output target to token_aware', () => {
    const block = normalize('motion.prompt_fragments', { samplePrompt: 'Animate the launch.' });

    expect(block['semantic_layer']).toEqual({
      sample_prompt: 'Animate the launch.',
      output_mode: 'token_aware',
    });
  });
});

describe('colour', () => {
  it('splits precision values from AI semantics and drops disabled colours', () => {
    const block = normalize('color.palette', {
      colors: [
        {
          id: 'color-1',
          title: 'Primary',
          hex: '7B2FFF',
          role: 'primary',
          proportion: 60,
          apiData: {
            ai_optimised_name: 'electric violet',
            perceptual_descriptors: ['vivid', 'cool'],
          },
        },
        { id: 'color-2', title: 'Disabled', hex: 'CCCCCC', role: 'neutral', enabled: false },
      ],
    });

    const tokens = (block['precision_layer'] as Record<string, Record<string, unknown>>)['tokens']!;
    const token = tokens['color-1'] as Record<string, unknown>;

    expect(token['values']).toEqual({
      hex: '#7B2FFF',
      rgb: 'rgb(123, 47, 255)',
      hsl: 'hsl(262, 100%, 59%)',
      hsb: 'hsb(262, 82%, 100%)',
      cmyk: 'cmyk(52%, 82%, 0%, 0%)',
    });
    expect(token['proportion_target']).toBe(0.6);

    const a11y = token['accessibility'] as Record<string, unknown>;
    expect(a11y['wcag_aa_on_white']).toBe(true);
    expect(a11y['wcag_aaa_on_white']).toBe(false);
    expect(a11y['recommended_text_color']).toBe('#FFFFFF');
    expect(a11y['contrast_on_white'] as number).toBeGreaterThan(4.5);
    expect(a11y['contrast_on_white'] as number).toBeLessThan(7.0);

    const semantic = (block['semantic_layer'] as Record<string, Record<string, unknown>>)['tokens']!;
    expect((semantic['color-1'] as Record<string, unknown>)['ai_optimised_name']).toBe(
      'electric violet',
    );
    expect(tokens).not.toHaveProperty('color-2');
  });

  it('converts achromatic hexes without dividing by zero', () => {
    expect(colorFormats('#FFFFFF')).toEqual({
      hex: '#FFFFFF',
      rgb: 'rgb(255, 255, 255)',
      hsl: 'hsl(0, 0%, 100%)',
      hsb: 'hsb(0, 0%, 100%)',
      cmyk: 'cmyk(0%, 0%, 0%, 0%)',
    });
    expect(colorFormats('#000000')).toEqual({
      hex: '#000000',
      rgb: 'rgb(0, 0, 0)',
      hsl: 'hsl(0, 0%, 0%)',
      hsb: 'hsb(0, 0%, 0%)',
      cmyk: 'cmyk(0%, 0%, 0%, 100%)',
    });
    expect(colorFormats('#808080')['hsb']).toBe('hsb(0, 0%, 50%)');
  });

  it('buckets hue families, reading low saturation as neutral', () => {
    expect(hueFamilyFromHex('#7B2FFF')).toBe('purple');
    expect(hueFamilyFromHex('#184F35')).toBe('green');
    expect(hueFamilyFromHex('#808080')).toBe('neutral');
    // A dark orange reads as brown, which is the bucket an image model needs.
    expect(hueFamilyFromHex('#5C3A1E')).toBe('brown');
    expect(hueFamilyFromHex(null)).toBe('');
  });

  it('renames violations to dont_examples', () => {
    const block = normalize('color.proportion', {
      proportions: [
        {
          id: 'ps-1',
          title: 'Default',
          colorProps: { 'color-1': 60 },
          violations: [{ label: 'Muddy' }],
        },
      ],
    });

    const sets = (block['precision_layer'] as Record<string, Record<string, unknown>>)[
      'proportions'
    ]!;
    expect((sets['ps-1'] as Record<string, unknown>)['dont_examples']).toEqual([
      { label: 'Muddy' },
    ]);
  });

  it('only counts a pair as usable when both refs are present', () => {
    const block = normalize('color.combination', {
      pairs: [
        { id: 'p1', bgId: 'color-1', fgId: 'color-2', useCase: 'Primary CTA' },
        { id: 'p2', bgId: 'color-1' },
      ],
    });

    const rl = block['relationship_layer'] as Record<string, unknown>;
    expect((rl['approved_pairs'] as unknown[]).length).toBe(2);
    expect((block['completeness'] as Record<string, unknown>)['required_filled']).toBe(1);
  });
});

describe('PHP value semantics', () => {
  it('renders an emptied map as [] and a cast-empty object as {}', () => {
    const block = normalize('logo.variants', {
      formats: [{ id: 'logo.primary.1', name: 'Primary', status: 'approved' }],
    });

    const variants = (block['semantic_layer'] as Record<string, unknown>)['variants'] as Record<
      string,
      unknown
    >[];

    // `background` loses its only key and becomes an empty *array*, exactly as
    // PHP's array_filter does — not an empty object.
    expect(JSON.stringify(variants[0]!['background'])).toBe('[]');
    // `usage` keeps a key, so it stays a map.
    expect(variants[0]!['usage']).toEqual({ status: 'approved' });
    // `precision_layer` is a PHP `(object)` cast and must render as `{}`.
    expect(JSON.stringify(block['precision_layer'])).toBe('{}');
  });

  it('keeps the empty-slug fallback the platform ships', () => {
    // Not a typo: an empty display name keys off 'channel' in the platform
    // export, so changing this would break parity rather than fix a bug.
    expect(slug('')).toBe('channel');
    expect(slug('Social post')).toBe('social_post');
  });
});

describe('typography and logo', () => {
  it('emits typeface families as DTCG fontFamily tokens', () => {
    const block = normalize('type.typeface', {
      faces: [
        {
          tokenId: 'type.display.1',
          family: 'Geist',
          classification: 'neo-grotesque sans-serif',
          moods: ['precise'],
          promptImg: 'clean Swiss grotesque lettering',
        },
      ],
    });

    const typefaces = (block['precision_layer'] as Record<string, Record<string, unknown>>)[
      'typefaces'
    ]!;
    const face = typefaces['type.display.1'] as Record<string, Record<string, never>>;
    expect(face['$type']).toBe('fontFamily');
    expect(face['$value']).toBe('Geist');

    const sameness = (face['$extensions'] as Record<string, Record<string, unknown>>)['sameness']!;
    const semantic = sameness['semantic'] as Record<string, unknown>;
    expect(semantic['classification']).toBe('neo-grotesque sans-serif');
    expect(semantic['prompt_fragments']).toEqual({
      image_generation: 'clean Swiss grotesque lettering',
    });
  });

  it('clamps clearspace insets so a half-typed value cannot reach an export', () => {
    const block = normalize('logo.clearspace', {
      clearspaces: [
        { mode: 'custom', multiplier: 1, refBox: { top: 0.8, bottom: 0.8, left: -1, right: 2 } },
      ],
    });

    const clearspaces = (block['relationship_layer'] as Record<string, unknown>)[
      'clearspaces'
    ] as Record<string, Record<string, Record<string, number>>>[];
    const insets = clearspaces[0]!['measurement_box']!['insets_normalized']!;

    expect(insets['top']! + insets['bottom']!).toBeCloseTo(0.95, 3);
    expect(insets['left']).toBe(0);
    expect(insets['right']).toBe(0.95);
  });

  it('omits the custom-mode keys entirely outside custom mode', () => {
    const block = normalize('logo.clearspace', {
      clearspaces: [{ mode: 'simple', multiplier: 0.5 }],
    });

    const clearspaces = (block['relationship_layer'] as Record<string, unknown>)[
      'clearspaces'
    ] as Record<string, unknown>[];
    expect(clearspaces[0]).not.toHaveProperty('measurement_box');
    expect((clearspaces[0]!['rule'] as Record<string, unknown>)['basis']).toBe('logo_height');
  });
});
