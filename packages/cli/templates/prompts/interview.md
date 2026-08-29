# Interview

Work through these in order. Identity first — everything downstream resolves
against it, and a voice built before an identity ends up as adjectives.

Ask a few questions at a time and write the answers down before moving on. If
someone gives a vague answer, ask the follow-up. "Professional but approachable"
is not usable by anything; "we explain the trade-off instead of selling past it"
is.

Stop and write to disk after each system, then run `npx brand-context validate`.

**Skip anything they do not have.** A brand with no motion system is normal, and
an empty motion system exports as an explicit "not defined" — which is the right
answer. Breadth is worth much less than accuracy.

---

## 1. Identity

### `identity/identity.essence.yml`

- What is true about your market that most people in it get wrong?
  *(This is `premise`. If they answer with what the company does, ask again —
  the premise is the belief the company is a response to.)*
- What are you actually trying to make happen? → `mission`
- If it works, what is different in five years? → `vision`

### `identity/identity.positioning.yml`

The sharpest question in the whole interview is **"what are you not?"**
(`weAreNot`). It resolves more downstream conflicts than anything else in the
file. Push for a real answer — "we are not a design tool" beats "we are not for
everyone".

### `identity/identity.purpose_values.yml`

For each value, ask what someone would actually *do* differently because of it.
A value with no behavioural implication is decoration; write the implication or
drop the value.

### `identity/identity.personality.yml`

Traits, and which principles are `required` versus `recommended`. The
distinction is load-bearing: required wins when two principles collide.

*(Identity Decisions comes at the very end — see step 7.)*

---

## 2. Voice

### `verbal/voice.identity.yml`

- **If your brand were a person writing this, who?** → `analogy`
  Push for specificity. "A senior editor who has read everything" is executable.
  "Friendly and professional" is not.
- Who is it definitely not? → `notThis`
- What does it hold true that a competitor would not say out loud? → `povAnchors`

### `verbal/voice.dimensions.yml`

Four axes, each 1–10. Ask for a number, then ask what that number means in
practice. The meaning is the part an AI can apply.

### `verbal/tone.modulation.yml`

What changes per channel — only what *changes*, since the baseline always
applies. Also the vocabulary: words to prefer, words to swap out, words banned.
Ask before banning anything; a word you find tiresome may be theirs.

### `verbal/tone.samples.yml`

Worth more than everything above it, and the most often skipped. Get one real
on-brand sentence and one real off-brand sentence for the same situation, plus
why each is what it is. Both sides must be written or the sample teaches
nothing and grades as empty.

### `verbal/voice.audience.yml`

Per segment: what do they already know that you should not explain, and what do
they fear that you should not trigger? Then write the `promptFragment` — one
sentence that calibrates for that reader.

---

## 3. Colour

Facts first, into `foundation/colors.yml`: every colour, its hex, what it is
for, and a stable `token_id`.

Then `visual/color.palette.yml` for the semantic layer — see
`prompts/enrich-color.md`. Do not skip this; it is what makes the palette usable
by an image model.

Then, if they have rules:

- `visual/color.proportion.yml` — how much of each colour on a surface. Most
  brands answer this as 60/30/10.
- `visual/color.combination.yml` — which text-on-background pairs are approved.
  High value for UI work, because the file can then say a pair is *not*
  approved rather than leaving it open. Both `bgId` and `fgId` are required.

---

## 4. Logo

`foundation/logos.yml` for the files, then:

- `visual/logo.variants.yml` — which mark applies where, and its status.
- `visual/logo.minimum_size.yml` — the smallest it may render, per context.
  Below the lowest threshold it must not be used at all.
- `visual/logo.misuse.yml` — what may never be done to it. Pure statements;
  most brands can list four or five in a minute.

If they ask about clearspace or partner lockups: those are authored in a visual
editor. Do not guess the values.

---

## 5. Type

`foundation/types.yml` for the families and weights actually in use, then
`visual/type.typeface.yml` for the semantic layer — see
`prompts/enrich-typography.md`. The comparable-fonts field is the one that
matters most.

`visual/type.guardrails.yml` for written rules: "never set body below 16px",
"no all-caps in body". Mark a rule `mechanical` only if a script could check it.

If they ask for a full type scale or named text styles: authored in a visual
editor. You build a scale and test it at real sizes; you do not recall one.

---

## 6. Motion

Most brands have no motion system, and that is fine.

Only fill this in if they can answer: what is motion *for* here? If the answer
is "it looks nice", skip the system entirely.

- `motion/motion.principles.yml` — the philosophy and what it is not.
- `motion/motion.foundation.yml` — durations and curves. If they know their
  numbers, paste them in. If they use a standard easing, the published values
  are in the file's comments. If they know neither, skip it.
- `motion/motion.safety.rules.yml` — what happens for people who have turned
  motion off. Essential motion keeps an accessible alternative; decorative
  motion is replaced outright.

---

## 7. Identity Decisions — last

Now that the blocks exist, go back to
`identity/identity.decisions.yml`.

Each decision links a piece of brand story to the exact blocks it constrains:

```yaml
decisions:
  - title: One green, never two
    because: Recognition compounds; a second green halves it.
    governs: [color.palette, color.combination]
```

Those edges get pushed down into the governed blocks automatically, so an agent
reading `color.palette` sees the constraint without having to know the identity
system exists.

Ask: **what did you decide about this brand that someone might otherwise undo?**
That question produces better decisions than asking for decisions directly.

Only certain addresses are governable. Run `validate` — it reports any that
resolve to nothing.

---

## Finally

```
npx brand-context build
```

Read `dist/brand.md` yourself, top to bottom. Then tell the person what is
filled in, what is empty, and what you could not get an answer for.
