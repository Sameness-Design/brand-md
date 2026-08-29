import { arrayMembers, emptyObject, isRecord, str } from '../php.js';
import { envelope, filledCount, type BlockNormalizer } from './envelope.js';

export const identityEssence: BlockNormalizer = (p, provenance) => {
  const precision = {
    premise: str(p['premise']),
    mission: str(p['mission']),
    vision: str(p['vision']),
  };

  return {
    precision_layer: precision,
    semantic_layer: emptyObject(),
    relationship_layer: emptyObject(),
    ...envelope(
      ['identity', 'essence', 'premise', 'mission', 'vision', 'source premise'],
      'The source premise, mission, and vision. Everything in every system expresses this; resolve conflicts here first.',
      filledCount(precision),
      3,
      provenance,
    ),
  };
};

export const identityPurposeValues: BlockNormalizer = (p, provenance) => {
  const purpose = str(p['purpose']);
  const values = arrayMembers(p['values']).map((v) => ({
    name: str(v['name'] ?? v['title']),
    behavioral_implication: str(v['behavioral_implication'] ?? v['description']),
  }));

  const filled = (purpose !== '' ? 1 : 0) + (values.length > 0 ? 1 : 0);

  return {
    precision_layer: emptyObject(),
    semantic_layer: { purpose, values },
    relationship_layer: emptyObject(),
    ...envelope(
      ['identity', 'purpose', 'values', 'why we exist'],
      'The purpose and the behavioral implications of each value. Use values to justify or reject choices other blocks leave open.',
      filled,
      2,
      provenance,
    ),
  };
};

export const identityPositioning: BlockNormalizer = (p, provenance) => {
  // The editor stores camelCase; the contract's semantic layer uses snake_case.
  const semantic = {
    we_are: str(p['we_are'] ?? p['weAre']),
    we_are_not: str(p['we_are_not'] ?? p['weAreNot']),
    we_are_for: str(p['we_are_for'] ?? p['weAreFor']),
    unlike_others: str(p['unlike_others'] ?? p['unlikeOthers']),
    one_line: str(p['one_line'] ?? p['oneLine']),
  };

  return {
    precision_layer: emptyObject(),
    semantic_layer: semantic,
    relationship_layer: emptyObject(),
    ...envelope(
      ['identity', 'positioning', 'we are not', 'competitive frame'],
      'The competitive frame. we_are_not resolves conflicts other blocks cannot; it is the second-highest identity authority after essence.',
      filledCount(semantic),
      5,
      provenance,
    ),
  };
};

export const identityPersonality: BlockNormalizer = (p, provenance) => {
  const principles = Array.isArray(p['principles']) ? p['principles'] : [];
  const rules = (type: string): string[] =>
    principles
      .filter((item) => isRecord(item) && item['type'] === type && str(item['rule']) !== '')
      .map((item) => str((item as Record<string, unknown>)['rule']));

  const archetype = str(p['archetype'] ?? p['archetypeName']);
  const traits = (Array.isArray(p['traits']) ? p['traits'] : []).filter(
    (t): t is string => typeof t === 'string' && t !== '',
  );
  const hierarchy = {
    required: rules('required'),
    recommended: rules('recommended'),
  };

  const filled =
    (archetype !== '' ? 1 : 0) +
    (traits.length > 0 ? 1 : 0) +
    (hierarchy.required.length + hierarchy.recommended.length > 0 ? 1 : 0);

  return {
    precision_layer: emptyObject(),
    semantic_layer: {
      archetype,
      traits,
      principle_hierarchy: hierarchy,
      // Identity principles are judgement calls, not machine-checkable —
      // enforcement is always semantic.
      principle_enforcement: 'semantic',
    },
    relationship_layer: emptyObject(),
    ...envelope(
      ['identity', 'personality', 'traits', 'archetype', 'principle hierarchy'],
      'Personality traits and the principle hierarchy. When two principles apply, the one in principle_hierarchy.required wins over recommended.',
      filled,
      3,
      provenance,
    ),
  };
};

export const identityDecisions: BlockNormalizer = (p, provenance) => {
  const sourceStoryRaw = isRecord(p['source_story']) ? p['source_story'] : {};
  const sourceStory = {
    title: str(sourceStoryRaw['title'] ?? p['sourceStoryTitle']),
    text: str(sourceStoryRaw['text'] ?? p['sourceStoryText']),
  };

  const decisions = arrayMembers(p['decisions']).map((d) => ({
    title: str(d['title']),
    because: str(d['because']),
    governs: (Array.isArray(d['governs']) ? d['governs'] : []).filter(
      (g): g is string => typeof g === 'string',
    ),
  }));

  // Reverse index: block address -> the decision titles that govern it.
  const governedBy: Record<string, string[]> = {};
  for (const decision of decisions) {
    for (const address of decision.governs) {
      (governedBy[address] ??= []).push(decision.title);
    }
  }

  const filled =
    (sourceStory.title !== '' || sourceStory.text !== '' ? 1 : 0) + (decisions.length > 0 ? 1 : 0);

  return {
    precision_layer: emptyObject(),
    semantic_layer: emptyObject(),
    relationship_layer: {
      source_story: sourceStory,
      decisions,
      governed_by: governedBy,
      // Filled in by the validator once the whole graph is assembled and every
      // governs edge can actually be resolved.
      unresolved_governs_refs: [] as string[],
    },
    ...envelope(
      ['identity', 'decisions', 'governs', 'narrative', 'source story'],
      'The governs edges from identity into every other system. Each decision links to the exact block addresses it constrains; treat those edges as binding.',
      filled,
      2,
      provenance,
    ),
  };
};
