# Enrich: colour

Run this once `foundation/colors.yml` holds real hex values.

You are adding the semantic layer to `visual/color.palette.yml`. The hexes are
facts and stay exactly as given. Everything you add here is derived from them.

## Why this exists

An image generator has never seen a hex code. Give it `#184F35` and it produces
whatever green it feels like — usually a brighter, more saturated one, because
that is what "green" trends toward in training data. Give it "dark British
racing green, deep and muted" and it lands close, every time.

This is the single highest-leverage enrichment in the whole file.

## For each colour, produce

```yaml
colors:
  - id: color.primary.1        # must match the Foundation token_id exactly
    title: Deep Forest
    hex: '#184F35'             # unchanged, copied from foundation/colors.yml
    role: primary
    proportion: 60             # optional: rough share of a typical surface
    apiData:
      ai_optimised_name: deep forest green
      name: British racing green
      pantone: '3435 C'
      perceptual_descriptors: [deep, muted, natural]
      mood_associations: [premium, grounded, heritage]
      prompt_fragment:
        positive: dark British racing green, deep forest tone, muted and natural
        negative: hunter green, olive, bright forest green, neon
      drift_warnings:
        - Do not drift toward olive — it reads cheap at small sizes.
```

## How to fill each field

**`ai_optimised_name`** — a plain-language name for the actual colour. Two or
three words. What you would say to a person holding a paint chip.

**`name`** — the *nearest established colour name*: one with real presence in
training data. British racing green, Klein blue, ultramarine, terracotta,
oxblood. This is the field that does the work. If no established name is close,
leave it empty rather than reaching for one that is wrong — a wrong anchor is
worse than none.

**`pantone`** — only if the brand owner gave you one. Do not estimate it.

**`perceptual_descriptors`** — how it looks: deep, chalky, saturated, dusty,
muted, luminous.

**`mood_associations`** — what it evokes in this brand's context, not in general.
Check these against the identity block; if the brand's positioning is "we are
not premium", do not write "premium".

**`prompt_fragment.positive`** — a phrase you would paste directly into an image
prompt. Concrete, no brand names, no hex.

**`prompt_fragment.negative`** — the neighbouring colours it must not drift into.
Derive these by asking: which named colours sit within a small distance of this
hue, and which would a model reach for by default? Those are the drift risks.

**`drift_warnings`** — plain-language notes for a human reviewer.

## Check before you finish

- Every `id` matches a `token_id` in `foundation/colors.yml`. A mismatch means
  the colour silently disappears — `validate` will catch it.
- No hex was changed.
- Nothing in `mood_associations` contradicts the identity system.

Then run `npx brand-context validate`.
