import {
  arrayMembers,
  emptyObject,
  isNumeric,
  or,
  str,
  strList,
  toFloat,
  toInt,
} from '../php.js';
import { envelope, type BlockNormalizer } from './envelope.js';

export const motionPrinciples: BlockNormalizer = (p, provenance) => {
  // Rule items are stored as {priority, enforcement, title, description}; the
  // contract wants a `rule` string, so title carries it and description stays.
  const constraints = arrayMembers(
    p['behavioralConstraints'] ?? p['behavioral_constraints'],
  ).map((c) => ({
    priority: str(c['priority']),
    enforcement: str(c['enforcement']),
    rule: str(c['rule'] ?? c['title']),
    description: str(c['description']),
  }));

  const semantic = {
    philosophy: str(p['philosophy']),
    analogy: str(p['brandAnalogy'] ?? p['brand_analogy'] ?? p['analogy']),
    not_this: str(p['notThis'] ?? p['not_this']),
    descriptors: strList(p['descriptors']),
    anti_descriptors: strList(p['antiDescriptors'] ?? p['anti_descriptors']),
  };

  const filled =
    (semantic.philosophy !== '' ? 1 : 0) +
    (semantic.descriptors.length > 0 ? 1 : 0) +
    (constraints.length > 0 ? 1 : 0);

  return {
    precision_layer: emptyObject(),
    semantic_layer: semantic,
    relationship_layer: { behavioral_constraints: constraints },
    ...envelope(
      ['motion', 'principles', 'philosophy', 'easing'],
      'The source motion block. descriptors/anti_descriptors guide generation; behavioral_constraints govern what motion may do.',
      filled,
      3,
      provenance,
    ),
  };
};

export const motionFoundation: BlockNormalizer = (p, provenance) => {
  const tokens: Record<string, unknown> = {};
  const tokenUsage: Record<string, unknown> = {};

  for (const token of arrayMembers(p['tokens'])) {
    const id = str(token['id']);
    if (id === '') {
      continue;
    }
    const ms = isNumeric(token['ms']) ? toInt(token['ms']) : 0;
    const bezier = [
      toFloat(token['x1'] ?? 0),
      toFloat(token['y1'] ?? 0),
      toFloat(token['x2'] ?? 0),
      toFloat(token['y2'] ?? 0),
    ];
    // Role is the middle segment of the token id (motion.<role>.<n>).
    const role = id.split('.')[1] ?? 'standard';

    tokens[id] = {
      $type: 'transition',
      $value: {
        duration: `${ms}ms`,
        delay: '0ms',
        timingFunction: bezier,
      },
      $description: str(token['desc'] ?? token['description']),
      $extensions: {
        'sameness.role': role,
        'sameness.css': `${ms}ms cubic-bezier(${bezier.join(',')})`,
      },
    };
    tokenUsage[id] = {
      valid_in: strList(token['validIn'] ?? token['valid_in']),
      usage_note: str(token['usageNote'] ?? token['usage_note']),
    };
  }

  const relationship = {
    source_blocks: ['motion.principles'],
    default_token: str(p['defaultToken'] ?? p['default_token']),
    css_property_rules: arrayMembers(p['cssPropertyRules'] ?? p['css_property_rules']),
  };

  return {
    precision_layer: { tokens },
    semantic_layer: { token_usage: tokenUsage },
    relationship_layer: relationship,
    ...envelope(
      ['motion', 'foundation', 'tokens', 'duration', 'easing', 'transition'],
      'Reusable duration + easing primitives. Reference these token IDs; do not introduce raw durations or beziers elsewhere.',
      Object.keys(tokens).length > 0 ? 1 : 0,
      1,
      provenance,
      ['motion.principles'],
    ),
  };
};

export const motionSafety: BlockNormalizer = (p, provenance) => {
  const essential = strList(p['essential']);
  const decorative = strList(p['decorative']);
  const reduced = str(p['reducedMotionRule'] ?? p['reduced_motion_rule']);

  const relationship = {
    source_blocks: ['motion.principles', 'motion.foundation'],
    wcag: 'WCAG 2.3.3 - Animation from Interactions',
    essential,
    decorative,
    reduced_motion_rule: reduced,
  };

  const filled =
    (essential.length > 0 || decorative.length > 0 ? 1 : 0) + (reduced !== '' ? 1 : 0);

  return {
    precision_layer: emptyObject(),
    semantic_layer: emptyObject(),
    relationship_layer: relationship,
    ...envelope(
      ['motion', 'safety', 'reduced motion', 'accessibility', 'wcag'],
      'Reduced-motion governance. Honour reduced_motion_rule; essential motion must keep an accessible alternative.',
      filled,
      2,
      provenance,
      ['motion.principles', 'motion.foundation'],
    ),
  };
};

export const motionPromptFragments: BlockNormalizer = (p, provenance) => {
  const outputModes: Record<string, string> = {
    token: 'token_aware',
    llm: 'prompt_writing_llm',
    direct: 'direct_generation',
  };
  const target = str(p['outputTarget'] ?? p['output_mode']);
  const sample = str(p['samplePrompt'] ?? p['sample_prompt']);

  const semantic = {
    sample_prompt: sample,
    output_mode: outputModes[target] ?? or(target, 'token_aware'),
  };

  return {
    precision_layer: emptyObject(),
    semantic_layer: semantic,
    relationship_layer: {
      source_blocks: ['motion.principles', 'motion.foundation', 'motion.safety.rules'],
    },
    ...envelope(
      ['motion', 'prompt', 'generation', 'video motion'],
      'Prompt scaffolding for motion generation. Compose from principles + tokens + safety; keep an accessibility fallback.',
      sample !== '' ? 1 : 0,
      1,
      provenance,
      ['motion.principles', 'motion.foundation', 'motion.safety.rules'],
    ),
  };
};
