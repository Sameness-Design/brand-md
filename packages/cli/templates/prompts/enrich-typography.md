# Enrich: typography

Run this once `foundation/types.yml` names the real fonts.

You are filling in `visual/type.typeface.yml`. The family names and weights are
facts. The classification, character and comparables are derived.

## Why this exists

The common failure is not that a tool ignores the font. It is that the font is
unavailable — not licensed, not installed, not supported by the surface — and
the tool substitutes something with no relationship to it. A geometric sans
becomes a humanist serif and the whole page stops looking like the brand.

`styleRefs` is the fix. It says: if you cannot have this, these are the ones
that preserve the intent.

## For each family, produce

```yaml
faces:
  - tokenId: type.display.1     # must match a Foundation token_id
    family: Geist
    role: display
    weights: [400, 500, 700]
    fallback: [Helvetica Neue, Arial, sans-serif]
    classification: neo-grotesque sans-serif
    moods: [precise, modern, neutral]
    visualTraits:
      aperture: open
      contrast: low
      terminals: horizontal
    bestContexts: [headlines, UI labels]
    avoidContexts: [long-form body at small sizes]
    styleRefs: [Helvetica Neue, Inter, Aktiv Grotesk]
    promptLLM: Write in a precise, unhurried register.
    promptCode: "font-family: Geist, 'Helvetica Neue', Arial, sans-serif;"
    promptImg: clean Swiss grotesque lettering, low contrast, open apertures
    promptNeg: script, handwritten, slab serif, condensed
```

## How to fill each field

**`classification`** — the real typographic category: geometric sans, humanist
sans, neo-grotesque, transitional serif, slab serif, monospace. Be accurate; this
is a factual claim about the typeface and you can be wrong.

**`moods`** — what the letterforms convey. Three to five words.

**`visualTraits`** — the specific characteristics: aperture, contrast, x-height,
terminals, width. Only what you actually know about this typeface.

**`styleRefs`** — two to four typefaces a substitution could reach for without
changing the character. Order them best-first. Say *why* in a comment if the
relationship is not obvious ("direct ancestor", "screen-optimised sibling").

**`bestContexts` / `avoidContexts`** — soft signals for selection, not
permissions. They say where a family tends to work, not where it is allowed.
Authoritative pairing rules live in the hierarchy block, which is authored in a
visual editor and outside this toolkit's scope — so do not treat these two
fields as if they settled a pairing question.

**`promptImg`** — for image generation, when lettering has to appear in a
rendered image. Describe the letterforms, never the font name — models do not
reliably know font names.

**`promptNeg`** — the categories a model drifts to by default. Script and
handwritten belong here for almost every brand.

## If the font is a webfont the brand owns

Add the files to `foundation/types.yml`:

```yaml
font_files:
  - path: assets/fonts/Geist-Bold.woff2
    weight: 700
    style: normal
```

This is what turns "the brand uses Geist" into something a build can act on.

## Check before you finish

- Every `tokenId` matches a `token_id` in `foundation/types.yml`.
- The classification is factually right for that typeface.
- You did not invent a weight the brand does not license.

Then run `npx brand-context validate`.
