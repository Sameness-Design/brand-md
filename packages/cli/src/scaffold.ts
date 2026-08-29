import { BLOCK_REGISTRY, CORE_PROFILE, blockLabel, systemKeyFor } from '@sameness/brand-context-schema';

/**
 * The files `brand-context init` writes.
 *
 * Foundations and the three source blocks carry a worked example, because the
 * shape is easier to copy than to describe and they have to agree with each
 * other. Everything else ships with its structure empty and the example
 * commented out — an empty block grades as `empty` and exports an explicit gap,
 * which is correct, whereas placeholder content someone forgets to replace
 * exports as fact.
 */

const HEADER = '# yaml-language-server: $schema=https://sameness.design/schema/v1/';

const FILES: Record<string, string> = {};
const add = (path: string, body: string): void => {
  FILES[path] = body.replace(/^\n/, '');
};

// ── brand ────────────────────────────────────────────────────────────────────

add('brand.yml', `${HEADER}brand.json

# The only required file. Everything else is optional — a brand that defines
# colour and nothing else still compiles, and the missing systems are reported
# as "not defined" rather than silently omitted.

name: Acme
description: >-
  One or two sentences. This is the first thing an AI reads about the brand,
  so say what it is, not what it aspires to.
`);

// ── foundations ──────────────────────────────────────────────────────────────

add('foundation/colors.yml', `${HEADER}foundation-colors.json

# The source of every colour value in the brand. Everything else references
# these token IDs — nothing downstream should introduce a raw hex.
#
# token_id is permanent. Renaming a role does NOT renumber the token, because
# every reference points at the id. Add new tokens rather than repurposing old.

- token_id: color.primary.1
  display_name: Deep Forest
  hex: '#184F35'
  role: primary
  group_name: Core

- token_id: color.neutral.1
  display_name: Bone
  hex: '#F4F1EA'
  role: neutral
  group_name: Core
`);

add('foundation/types.yml', `${HEADER}foundation-types.json

# One row per weight and style you actually use. "roles" lists every role the
# token fills; "role" is the primary and must be the first of them.
#
# font_files are optional local paths. Supplying them is what lets a consumer
# render the brand rather than substitute a lookalike.

- token_id: type.display.1
  display_name: Geist Bold
  font_family: Geist
  weight: 700
  style: normal
  role: display
  roles: [display, headline]
  group_name: Core
  # font_files:
  #   - path: assets/fonts/Geist-Bold.woff2
  #     weight: 700
  #     style: normal

- token_id: type.body.1
  display_name: Geist Regular
  font_family: Geist
  weight: 400
  style: normal
  role: body
  group_name: Core
`);

add('foundation/logos.yml', `${HEADER}foundation-logos.json

# asset_path is relative to this brand/ directory. Point it at the real file:
# an AI image generator cannot reproduce a logo, so the only correct behaviour
# is to composite the approved artwork.

# - token_id: logo.primary.1
#   display_name: Primary mark
#   role: primary
#   color_mode: light
#   asset_path: assets/logos/mark-light.svg
`);

add('foundation/motions.yml', `${HEADER}foundation-motions.json

# Duration and easing primitives. x1/x2 are bounded 0-1; y1/y2 are not, so an
# overshoot curve is expressible.
#
# Skip this file entirely if the brand has no motion system. An absent motion
# system exports as an explicit "not defined", which is the honest answer.

# - token_id: motion.standard.1
#   display_name: Standard
#   role: standard
#   value_ms: 240
#   x1: 0.4
#   y1: 0.0
#   x2: 0.2
#   y2: 1.0
#   description: Ordinary state changes.
`);

// ── identity ─────────────────────────────────────────────────────────────────

add('identity/identity.essence.yml', `
# The source premise, mission and vision.
#
# Everything in every other system expresses this block, and conflicts resolve
# here first. Write it plainly — an AI cannot act on an aspiration.
#
# premise is the belief the company is a response to, not what it does.

premise: ''
mission: ''
vision: ''
`);

add('identity/identity.purpose_values.yml', `
# Why the brand exists, and what each value actually makes you do differently.
#
# A value with no behavioural implication is decoration. Write the implication
# or drop the value.

purpose: ''
values: []
# values:
#   - name: Precision
#     behavioral_implication: Exact beats approximate, every time.
`);

add('identity/identity.positioning.yml', `
# The competitive frame.
#
# weAreNot resolves more downstream conflicts than any other field in the file.
# Push for a real answer: "we are not a design tool" beats "not for everyone".

weAre: ''
weAreNot: ''
weAreFor: ''
unlikeOthers: ''
oneLine: ''
`);

add('identity/identity.personality.yml', `
# Traits, and which principles win when two of them collide.
#
# type is "required" or "recommended". Required always wins.

archetype: ''
traits: []
principles: []
# principles:
#   - type: required
#     rule: Never overstate.
#   - type: recommended
#     rule: Prefer the concrete noun.
`);

add('identity/identity.decisions.yml', `
# The connecting layer — fill this in LAST.
#
# Each decision links a piece of brand story to the exact blocks it constrains.
# Those edges get pushed down into the governed blocks automatically, so an
# agent reading color.palette sees the constraint without knowing identity
# exists. You can only write this once the blocks it points at are filled in.
#
# Only certain addresses are governable. Run "brand-context validate" and it
# will tell you if one resolves to nothing.

source_story:
  title: ''
  text: ''
decisions: []
# decisions:
#   - title: One green, never two
#     because: Recognition compounds; a second green halves it.
#     governs: [color.palette, color.combination]
`);

// ── voice ────────────────────────────────────────────────────────────────────

add('verbal/voice.identity.yml', `
# The constant voice baseline.
#
# analogy does more work than any list of adjectives. "A senior editor who has
# read everything" is executable; "professional yet approachable" is not.
# notThis bounds it from the other side.

analogy: ''
notThis: ''
traits: []
povAnchors: []
# messagePillars:
#   - name: ''
#     description: ''
`);

add('verbal/voice.dimensions.yml', `
# Four axes, each 1-10. Give a number, then say what that number means in
# practice — the meaning is what an AI can actually apply.

dimensions: {}
# dimensions:
#   formal: 6        # 1 = formal, 10 = casual
#   serious: 7       # 1 = serious, 10 = funny
#   respectful: 8    # 1 = respectful, 10 = irreverent
#   enthusiastic: 4  # 1 = matter-of-fact, 10 = enthusiastic
dimensionMeanings: {}
adjectives: []
adjectiveMeaning: ''
`);

add('verbal/tone.modulation.yml', `
# What changes per channel. Only what CHANGES — the voice baseline always
# applies underneath.
#
# Mark a rule "mechanical" only if a script could check it. A judgement call
# flagged as mechanical produces false confidence.

behavioralRules: []
# behavioralRules:
#   - priority: required        # required | recommended | optional
#     enforcement: mechanical   # mechanical = checkable, semantic = judgement
#     rule: No exclamation marks.

vocabulary:
  swaps: []
  banned: []
# vocabulary:
#   swaps:
#     - use: use
#       not: utilize
#   banned: [synergy]

channels: []
# channels:
#   - name: Social post
#     maxWords: 18
#     note: Lead with the point; no wind-up.
`);

add('verbal/tone.samples.yml', `
# Worked examples. Worth more than everything above them, and the most often
# skipped.
#
# BOTH sides must be written. A set with only a "do" teaches nothing about the
# boundary, and the build grades it empty — correctly.
#
# closeButNotQuite is optional and disproportionately useful: the near-miss is
# where a model actually goes wrong.

sampleSets: []
# sampleSets:
#   - id: welcome-email
#     channel: email
#     intentBrief: Welcome a new workspace owner.
#     do:
#       text: Your workspace is ready.
#       whyMechanical: Four words, no adverbs.
#       whySemantic: States the fact and stops.
#     dont:
#       text: WELCOME!!! We are SO excited to have you!
#       failureModes: [shouty, generic]
#       whySemantic: Performs enthusiasm instead of being useful.
#       rewriteDelta: Cut the exclamations; state what is ready.
#     closeButNotQuite:
#       text: Hi there, your workspace is all set up and ready to go.
#       note: Pads before the fact.
driftSignals: []
`);

add('verbal/voice.audience.yml', `
# Who you are writing for.
#
# promptFragment matters most: one sentence that could be pasted into a prompt
# to calibrate for that reader.

segments: []
# segments:
#   - id: seg-1
#     name: Design system owner
#     role: [Head of Design]
#     knowledgeLevel: expert
#     assumedKnowledge: [design tokens]
#     doNotAssume: [our product vocabulary]
#     fear: Another tool that adds work.
#     want: Governed consistency.
#     promptFragment: Write for a senior design system owner who is short on time.
defaultSegment: ''
`);

// ── colour ───────────────────────────────────────────────────────────────────

add('visual/color.palette.yml', `
# The semantic layer over the Foundation colours.
#
# id must match a Foundation token_id. apiData is what makes a hex usable by an
# image model: a hex means nothing to one, but "dark British racing green" does.
#
# The "name" field is the highest-value thing in this file — it should be a
# colour name with real presence in training data. If none is close, leave it
# empty rather than reaching for one that is wrong.

colors:
  - id: color.primary.1
    title: Deep Forest
    hex: '#184F35'
    role: primary
    proportion: 60
    apiData:
      ai_optimised_name: deep forest green
      name: British racing green
      perceptual_descriptors: [deep, muted, natural]
      mood_associations: [premium, grounded]
      prompt_fragment:
        positive: dark British racing green, deep and muted
        negative: hunter green, olive, bright forest green
      drift_warnings:
        - Do not drift toward olive; it reads cheap at small sizes.
`);

add('visual/color.proportion.yml', `
# How much of each colour on a typical surface. The classic answer is 60/30/10.
#
# colorProps keys are Foundation token IDs; values are percentages.

proportions: []
# proportions:
#   - id: default
#     title: Default surface
#     description: Marketing pages.
#     colorProps:
#       color.neutral.1: 70
#       color.primary.1: 30
`);

add('visual/color.combination.yml', `
# Which text-on-background pairs are approved.
#
# A pair not listed here is treated as NOT approved — that is what lets the file
# say no rather than leaving it open.
#
# bgId and fgId are Foundation token IDs. Both are required for the pair to be
# usable; "brand-context validate" reports pairs missing either.

pairs: []
# pairs:
#   - id: p1
#     bgId: color.primary.1
#     fgId: color.neutral.1
#     pairType: primary
#     useCase: Primary CTA
`);

// ── logo ─────────────────────────────────────────────────────────────────────

add('visual/logo.variants.yml', `
# Which mark applies where.
#
# id must match a Foundation logo token_id.

formats: []
# formats:
#   - id: logo.primary.1
#     name: Primary mark
#     role: primary
#     colorMode: light
#     status: approved
#     usageNote: Default everywhere unless the background is dark.
#     aiRule: Never regenerate; composite the approved file.
`);

add('visual/logo.minimum_size.yml', `
# The smallest the logo may render, per context. Below the lowest threshold the
# logo must not be used at all.

unit: px
breakpoints: []
# breakpoints:
#   - label: Digital
#     minVal: 24
#   - label: Print (mm)
#     minVal: 12
`);

add('visual/logo.misuse.yml', `
# What may never be done to the logo.
#
# machine is a rule an automated check could apply; note is the human
# explanation. sev is "forbidden" or a softer severity.

customRules: []
# customRules:
#   - type: Stretching
#     machine: aspect_ratio != original
#     note: Never distort the mark.
#     sev: forbidden
#   - type: Recolouring
#     machine: fill not in approved tokens
#     note: Use an approved variant instead.
#     sev: forbidden
`);

// ── type ─────────────────────────────────────────────────────────────────────

add('visual/type.typeface.yml', `
# The families, and what they mean.
#
# styleRefs is the highest-value field: when the real font is unavailable, it is
# the only thing standing between the brand and an arbitrary substitute with no
# aesthetic relationship to it. Order best-first.
#
# promptImg describes the letterforms, never the font name — image models do not
# reliably know font names.

faces:
  - tokenId: type.display.1
    family: Geist
    role: display
    weights: [400, 500, 700]
    fallback: [Helvetica Neue, Arial, sans-serif]
    classification: neo-grotesque sans-serif
    moods: [precise, modern]
    styleRefs: [Helvetica Neue, Inter, Aktiv Grotesk]
    bestContexts: [headlines, UI]
    avoidContexts: [long-form body]
    promptImg: clean Swiss grotesque lettering, low contrast, open apertures
    promptNeg: script, handwritten, slab serif, condensed
`);

add('visual/type.guardrails.yml', `
# Typography rules an AI evaluates before applying type.
#
# priority is required | recommended | optional.
# enforcement is mechanical (a script could check it) or semantic (judgement).

rules: []
# rules:
#   - id: g1
#     enabled: true
#     priority: required
#     enforcement: mechanical
#     title: Never set body below 16px
#     description: Legibility floor.
`);

// ── motion ───────────────────────────────────────────────────────────────────

add('motion/motion.principles.yml', `
# What motion is FOR in this brand.
#
# If the honest answer is "it looks nice", skip the whole motion system. An
# absent motion system exports as an explicit "not defined", which is correct.

philosophy: ''
brandAnalogy: ''
notThis: ''
descriptors: []
antiDescriptors: []
`);

add('motion/motion.foundation.yml', `
# Duration and easing tokens.
#
# If you know your numbers, paste them in. If you do not, skip this file — the
# block will export as an explicit gap rather than a guess.
#
# Common published curves, if you use a standard one:
#   ease-out       0.0, 0.0, 0.58, 1.0
#   ease-in-out    0.42, 0.0, 0.58, 1.0
#   material std   0.4, 0.0, 0.2, 1.0
#
# The role is read from the middle segment of the id: motion.<role>.<n>

tokens: []
# tokens:
#   - id: motion.standard.1
#     ms: 240
#     x1: 0.4
#     y1: 0.0
#     x2: 0.2
#     y2: 1.0
#     desc: Ordinary state changes.
#     validIn: [toggles, hovers]
defaultToken: ''
`);

add('motion/motion.safety.rules.yml', `
# What happens for people who have turned motion off.
#
# essential motion must keep an accessible alternative; decorative motion is
# replaced outright.

essential: []
decorative: []
reducedMotionRule: ''
# reducedMotionRule: Replace all decorative motion with an instant state change.
`);

/** Files always written by `init`, keyed by path relative to the brand dir. */
export const CORE_FILES: Record<string, string> = FILES;

/**
 * A commented stub for a block outside the core profile, used by `init --full`.
 * Empty is a legitimate state: the block exports an explicit gap rather than
 * being quietly absent.
 */
export function stubFor(blockType: string): string {
  const def = BLOCK_REGISTRY[blockType];
  const upstream = def?.upstream ?? [];

  let out = `# ${blockType} — ${blockLabel(blockType)}\n#\n`;
  out += '# Outside the core profile. It compiles, but the toolkit does not walk\n';
  out += '# you through it, because the answer is usually arrived at on a canvas\n# rather than in a conversation.\n#\n';

  if (upstream.length > 0) {
    out += `# Derives from: ${upstream.join(', ')}.\n#\n`;
  }

  out += '# Leave it empty until you have something real to put in it.\n\n{}\n';

  return out;
}

/** Every system block outside the core profile, for `init --full`. */
export function fullScaffold(): Record<string, string> {
  const files: Record<string, string> = {};

  for (const [blockType, def] of Object.entries(BLOCK_REGISTRY)) {
    if (def.category !== 'system' || CORE_PROFILE.includes(blockType)) {
      continue;
    }

    const system = systemKeyFor(blockType);
    if (system === null) {
      continue;
    }

    files[`${system}/${blockType}.yml`] = stubFor(blockType);
  }

  return files;
}
