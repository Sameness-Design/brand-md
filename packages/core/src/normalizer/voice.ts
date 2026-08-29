import {
  arrayMembers,
  arrMap,
  compact,
  emptyObject,
  isNumeric,
  isRecord,
  or,
  slug,
  str,
  strList,
  toInt,
} from '../php.js';
import { envelope, type BlockNormalizer } from './envelope.js';
import { channelRefs } from './applicability.js';

export const voiceIdentity: BlockNormalizer = (p, provenance) => {
  const semantic = {
    brand_analogy: str(p['brand_analogy'] ?? p['analogy']),
    not_this: str(p['not_this'] ?? p['notThis']),
    traits: strList(p['traits']),
    point_of_view_anchors: strList(p['point_of_view_anchors'] ?? p['povAnchors']),
    message_pillars: arrayMembers(p['messagePillars'] ?? p['message_pillars']).map((m) => ({
      name: str(m['name']),
      description: str(m['description']),
    })),
    brand_phrases: strList(p['brandPhrases'] ?? p['brand_phrases']),
    recalibration_anchors: strList(p['recalibration'] ?? p['recalibration_anchors']),
  };

  const filled =
    (semantic.brand_analogy !== '' ? 1 : 0) +
    (semantic.not_this !== '' ? 1 : 0) +
    (semantic.traits.length > 0 ? 1 : 0) +
    (semantic.point_of_view_anchors.length > 0 ? 1 : 0);

  return {
    precision_layer: emptyObject(),
    semantic_layer: semantic,
    relationship_layer: emptyObject(),
    ...envelope(
      ['voice', 'identity', 'brand voice', 'who we are'],
      'The source voice block. brand_analogy and traits anchor every downstream tone choice; not_this bounds them.',
      filled,
      4,
      provenance,
    ),
  };
};

export const voiceDimensions: BlockNormalizer = (p, provenance) => {
  // Source dimension keys → the contract's nngroup axes and their fixed scales.
  const axes: Array<[string, string, string]> = [
    ['formal', 'formal_casual', '1=formal 10=casual'],
    ['serious', 'serious_funny', '1=serious 10=funny'],
    ['respectful', 'respectful_irreverent', '1=respectful 10=irreverent'],
    ['enthusiastic', 'matteroffact_enthusiastic', '1=matter-of-fact 10=enthusiastic'],
  ];
  const dims = arrMap(p['dimensions']);
  const meanings = arrMap(p['dimensionMeanings'] ?? p['dimension_meanings']);

  const nngroup: Record<string, unknown> = {};
  const meaningOut: Record<string, string> = {};

  for (const [src, axis, scale] of axes) {
    if (src in dims && isNumeric(dims[src])) {
      nngroup[axis] = { value: toInt(dims[src]), scale };
    }
    const meaning = str(meanings[src]);
    if (meaning !== '') {
      meaningOut[axis] = meaning;
    }
  }

  const adjectives = strList(p['adjectives']);
  const semantic = {
    summary: str(p['summary']),
    brand_adjectives: adjectives,
    adjective_meaning: str(p['adjectiveMeaning'] ?? p['adjective_meaning']),
    dimension_meanings: meaningOut,
  };

  const filled =
    (Object.keys(nngroup).length > 0 ? 1 : 0) + (adjectives.length > 0 ? 1 : 0);

  return {
    precision_layer: { nngroup_dimensions: nngroup },
    semantic_layer: semantic,
    relationship_layer: emptyObject(),
    ...envelope(
      ['tone', 'dimensions', 'adjectives', 'register'],
      'The baseline tone coordinates. Tone modulation shifts from these; it never replaces them.',
      filled,
      2,
      provenance,
      ['voice.identity'],
    ),
  };
};

export const toneModulation: BlockNormalizer = (p, provenance) => {
  const rules = arrayMembers(p['behavioralRules'] ?? p['behavioral_rules']).map((r) => ({
    priority: str(r['priority']),
    enforcement: str(r['enforcement']),
    rule: str(r['rule']),
  }));

  const vocabulary = arrMap(p['vocabulary']);
  const swaps = arrayMembers(vocabulary['swaps']).map((s) => ({
    use: str(s['use']),
    not: str(s['not']),
  }));

  const channels: Record<string, unknown> = {};
  for (const channel of arrayMembers(p['channels'])) {
    const name = str(channel['name']);
    const key = name !== '' ? slug(name) : or(str(channel['id']), 'channel');
    const overrides = arrMap(channel['dimensions']);
    channels[key] = {
      max_sentence_words: isNumeric(channel['maxWords']) ? toInt(channel['maxWords']) : null,
      dimension_overrides: Object.keys(overrides).length > 0 ? overrides : 'inherit_base',
      note: str(channel['note']),
      channel_constraint: str(channel['constraint']),
    };
  }

  const relationship = {
    base_instruction:
      'Voice Identity always applies. Entries here are deltas — what changes per channel.',
    mechanics: arrMap(p['mechanics']),
    behavioral_rules: rules,
    vocabulary: {
      preferred_swaps: swaps,
      banned: strList(vocabulary['banned']),
    },
    channels,
  };

  const filled = (rules.length > 0 ? 1 : 0) + (Object.keys(channels).length > 0 ? 1 : 0);

  return {
    precision_layer: emptyObject(),
    semantic_layer: emptyObject(),
    relationship_layer: relationship,
    ...envelope(
      ['tone', 'channel', 'modulation', 'social', 'email', 'UI', 'long-form'],
      'Per-channel deltas from the voice baseline. Apply Voice Identity first, then these overrides only when the channel is known.',
      filled,
      2,
      provenance,
      ['voice.identity', 'voice.dimensions'],
    ),
  };
};

export const toneSamples: BlockNormalizer = (p, provenance) => {
  const sets = arrayMembers(p['sampleSets']).map((s) => {
    const doSide = arrMap(s['do']);
    const dontSide = arrMap(s['dont']);
    const close = isRecord(s['closeButNotQuite']) ? s['closeButNotQuite'] : null;

    const channels = channelRefs(s['relevantChannels']).length > 0
      ? channelRefs(s['relevantChannels'])
      : channelRefs(s['channel']);

    return compact(
      {
        id: str(s['id']),
        context: {
          channels,
          channel: channels.length === 1 ? channels[0] : '',
          audience_ref: or(str(s['audienceRef']), 'all'),
          intent_brief: str(s['intentBrief']),
        },
        do: {
          text: str(doSide['text']),
          why_mechanical: str(doSide['whyMechanical']),
          why_semantic: str(doSide['whySemantic']),
        },
        dont: {
          text: str(dontSide['text']),
          failure_modes: strList(dontSide['failureModes']),
          why_mechanical: str(dontSide['whyMechanical']),
          why_semantic: str(dontSide['whySemantic']),
          rewrite_delta: str(dontSide['rewriteDelta']),
        },
        close_but_not_quite: close
          ? {
              text: str(close['text']),
              decision_edge: str(close['note'] ?? close['decision_edge']),
            }
          : null,
      },
      (v) => v !== null,
    );
  });

  const semantic = {
    sample_sets: sets,
    drift_prevention: {
      drift_signals: strList(p['driftSignals']),
    },
  };

  // A sample set only teaches when both sides of the boundary are worked out — a
  // set missing its do or dont text must not grade as sufficient.
  const filled = sets.filter((set) => {
    if (Array.isArray(set)) {
      return false;
    }
    const doText = isRecord(set['do']) ? set['do']['text'] : '';
    const dontText = isRecord(set['dont']) ? set['dont']['text'] : '';

    return doText !== '' && dontText !== '';
  }).length;

  return {
    precision_layer: emptyObject(),
    semantic_layer: semantic,
    relationship_layer: emptyObject(),
    ...envelope(
      ['examples', 'on-brand', 'off-brand', 'boundary', 'tone samples'],
      'Worked do/dont examples. Use them to calibrate borderline copy against the voice rules.',
      filled,
      Math.max(1, sets.length),
      provenance,
      ['voice.identity', 'voice.dimensions', 'tone.modulation'],
    ),
  };
};

export const voiceAudience: BlockNormalizer = (p, provenance) => {
  const segments = arrayMembers(p['segments']).map((s) => ({
    id: str(s['id']),
    name: str(s['name']),
    identity: {
      role: strList(s['role']),
      context: str(s['roleContext'] ?? s['context']),
    },
    relevant_channels: channelRefs(s['relevantChannels']),
    knowledge_layer: {
      knowledge_level: or(str(s['knowledgeLevel']), 'practitioner'),
      assumed_knowledge: strList(s['assumedKnowledge']),
      do_not_assume: strList(s['doNotAssume']),
    },
    content_objective: or(str(s['contentObjective']), 'validate'),
    emotional_layer: {
      emotional_posture: strList(s['emotionalPosture']),
      what_they_fear: str(s['fear']),
      what_they_want: str(s['want']),
    },
    prompt_fragment: str(s['promptFragment']),
  }));

  const relationship = {
    block_instruction:
      'Before generating content, identify which audience segment applies. If context is unavailable, ask for clarification before proceeding.',
    segments,
    default_segment: str(p['defaultSegment'] ?? p['default_segment']),
    prompt_for_clarification: str(p['clarificationPrompt'] ?? p['prompt_for_clarification']),
  };

  return {
    precision_layer: emptyObject(),
    semantic_layer: emptyObject(),
    relationship_layer: relationship,
    ...envelope(
      ['audience', 'reader', 'segment', 'persona', 'target'],
      'Audience segments and how to select one. Resolve the segment before generating; each segment carries its own prompt_fragment.',
      segments.length > 0 ? 1 : 0,
      1,
      provenance,
      ['voice.identity'],
    ),
  };
};
