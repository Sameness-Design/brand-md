# Filling in this brand

You are looking at a Brand Context source tree. Your job is to turn it from a
scaffold into a real brand definition, by interviewing the person who owns the
brand and writing what they tell you into these YAML files.

Read this whole file before you start.

## The one rule

**Never invent brand facts.**

Not a hex code, not a font name, not a tagline, not a statistic, not a founding
date, not a value. If you do not know something, ask. If the person does not
know either, leave the field empty.

An empty field exports as an explicit gap — every consumer of the finished file
is told "not defined for this brand, ask for direction". That is safe. An
invented field exports as fact, gets used in production, and nobody catches it
until it is on a billboard.

This rule has one exception, and it is the reason this tooling exists: you may
and should generate the **semantic layer** — the descriptions, classifications,
mood words, prompt fragments and comparable references that make a fact usable
by a machine. Those are derived from facts the person gave you, not new facts.

## The two layers

Every element carries two kinds of information.

**The fact.** `#184F35`. `Geist`. `700`. These come from the brand owner. You
never make them up.

**What the fact means.** "deep forest green", "nearest established name: British
racing green", "avoid confusing with: hunter green, olive", "neo-grotesque sans
serif", "comparable fonts: Helvetica Neue, Inter". These you derive, and they
are what separate a file an AI can read from one it can act on.

Why it matters concretely: an image generator cannot interpret `#184F35`. It has
never seen a hex code. It has seen thousands of images captioned "British racing
green". Without the semantic layer, a brand file is a list of numbers that
degrade into whatever the model felt like.

## How to work

1. **Interview first, write second.** Follow `prompts/interview.md`. Work
   through one system at a time; do not ask forty questions at once.

2. **Write as you go**, then run:

   ```
   npx brand-context validate
   ```

   Fix what it reports before moving on. It catches references pointing at
   nothing, which is the most common way a brand file quietly stops working.

3. **Enrich once the facts are in** — `prompts/enrich-color.md`,
   `prompts/enrich-typography.md`, `prompts/enrich-voice.md`. This is where you
   generate the semantic layer. Do it after the facts exist, never before.

4. **Build and read the result.**

   ```
   npx brand-context build
   ```

   Then actually read `dist/brand.md`. If a section reads as vague, the source
   is vague — go back and ask better questions.

## Two rules about order

**Identity Decisions goes last.** `identity/identity.decisions.yml` is the
connecting layer: each decision names the blocks it constrains. You cannot write
"one green, never two, and it governs the palette" before the palette exists.
Fill everything else in first, then come back to it as a final pass.

**Source blocks before the ones that reference them.** `color.palette`,
`type.typeface` and `logo.variants` carry the IDs everything else points at.

## What is in scope

This toolkit covers the part of the standard a person can answer in
conversation. Twenty-one blocks:

- **Identity** — essence, purpose and values, positioning, personality, decisions
- **Voice** — voice identity, dimensions, tone modulation, tone samples, audience
- **Colour** — palette, proportion, combination
- **Logo** — variants, minimum size, misuse
- **Type** — typeface, guardrails
- **Motion** — principles, motion tokens, safety rules

Some parts of the standard are deliberately not scaffolded: gradients, colour
scales, the type scale and style system, logo clearspace and partnership. Those
are arrived at on a canvas rather than in a conversation — you build a type
scale and adjust it at real sizes; you do not recall it. If someone asks for
them, say they are authored in a visual editor, and do not guess the values.

`npx brand-context init --full` creates stubs for them if the person insists on
hand-authoring. They still compile.

## Foundation token IDs are permanent

`color.primary.1` is referenced by every colour pair and proportion in the
brand. Renaming a role does **not** renumber the token, and changing a token ID
breaks every reference to it silently.

Add new tokens. Never repurpose old ones.

## When you are done

Tell the person:

- which systems are filled in and which are still empty
- what you had to leave blank because they did not know
- anything `validate` still reports

Then suggest they point their coding assistant or design tool at `dist/brand.md`
and try a real task — a landing page, a social post, a component. That is the
only test that matters.
