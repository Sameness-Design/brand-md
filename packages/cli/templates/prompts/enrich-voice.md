# Enrich: voice

Run this once `verbal/voice.identity.yml` has an analogy and some traits.

## Why this exists

A model can verify "use contractions" and "keep sentences under 20 words". It
cannot verify "sounds warm". Every voice guideline that survives contact with an
AI is one that can be checked.

Your job is to turn adjectives into rules, and rules into worked examples.

## 1. Behavioural rules → `verbal/tone.modulation.yml`

For each trait in `voice.identity`, write the rule that would make it true.

```yaml
behavioralRules:
  - priority: required          # required | recommended | optional
    enforcement: mechanical     # mechanical = checkable, semantic = judgement
    rule: No exclamation marks.
  - priority: required
    enforcement: mechanical
    rule: Sentences under 25 words; one idea per sentence.
  - priority: recommended
    enforcement: semantic
    rule: Lead with the finding, then the reasoning.
```

Mark a rule `mechanical` only if a script could check it. Be honest — a
`semantic` rule flagged as mechanical produces false confidence.

Add the vocabulary while you are here:

```yaml
vocabulary:
  swaps:
    - use: use
      not: utilize
    - use: help
      not: empower
  banned: [synergy, game-changing, revolutionary]
```

Ask before banning anything. A word you find tiresome may be the brand's.

## 2. Channel deltas

Only what *changes* per channel. The baseline always applies.

```yaml
channels:
  - name: Social post
    maxWords: 18
    note: Lead with the point; no wind-up.
    constraint: One idea per post.
```

## 3. Worked examples → `verbal/tone.samples.yml`

This is the most valuable block in the verbal system and the one most often
skipped. Get real examples from the brand owner where you can; write candidates
and have them approved where you cannot.

```yaml
sampleSets:
  - id: welcome-email
    channel: email
    intentBrief: Welcome a new workspace owner.
    do:
      text: Your workspace is ready.
      whyMechanical: Four words, no adverbs, no exclamation.
      whySemantic: States the fact and stops. Trusts the reader.
    dont:
      text: WELCOME!!! We're SO excited to have you on board!
      failureModes: [shouty, generic]
      whyMechanical: Three exclamation marks; two intensifiers.
      whySemantic: Performs enthusiasm instead of being useful.
      rewriteDelta: Cut the exclamations and the intensifiers; state what is ready.
    closeButNotQuite:
      text: Hi there — your workspace is all set up and ready to go.
      note: Nothing wrong with it, but it pads before the fact.
```

**Both sides must be written.** A sample set with only a `do` teaches nothing
about the boundary, and the build grades it as empty — correctly.

`closeButNotQuite` is optional and disproportionately useful: the near-miss is
where a model actually goes wrong, and it is the only field that shows the edge
rather than the extremes.

## 4. Audience → `verbal/voice.audience.yml`

For each segment, the field that matters most is `promptFragment` — one sentence
that could be pasted into a prompt to calibrate for that reader.

Ask, per segment: what do they already know that you should not explain, and
what do they fear that you should not trigger?

## Check before you finish

- Every `mechanical` rule is genuinely checkable.
- Every sample set has both a `do` and a `dont` with text.
- Nothing here contradicts `identity.positioning.weAreNot`.

Then run `npx brand-context validate`.
