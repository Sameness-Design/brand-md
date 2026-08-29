# Audit an existing brand.md

Use this to assess a built `brand.md` — yours or someone else's — and say
plainly what it can and cannot do.

Be blunt. A generous audit produces a file people trust more than it deserves.

## 1. Read the completeness grades

Every block carries one:

- `empty` — nothing usable. The block exists as a placeholder.
- `partial` — some required fields filled.
- `sufficient_for_generation` — enough to act on.

Count them. A file where most blocks are `empty` is a scaffold, not a brand
definition, and should be described that way.

## 2. Read the Known Gaps section

If it is present, the file contains references that point at nothing. Every one
is a place where a consumer will hit a dead end. List them.

## 3. Check the semantic layer, not just the facts

This is where most brand files fail, and it will not show up in any grade.

- **Colour:** does each colour carry a `nearest_established_name` and a negative
  prompt fragment? Without them the palette is unusable for image generation —
  the hexes are there, and no generator can act on them.
- **Typography:** does each family carry `styleRefs`? Without them, any
  substitution is arbitrary.
- **Voice:** are the rules mechanical (checkable) or just adjectives? Count how
  many could actually be verified.
- **Tone samples:** are there worked do/dont pairs with both sides written? A
  file with none has no way to calibrate borderline copy.

## 4. Test it

Do not just read it. Use it.

Give the file to a model with no other context and ask for three things:

1. A landing page hero — does it use the real hex values and the real voice?
2. A social post for a specific channel — does it apply the channel's tone
   deltas, or only the baseline?
3. A claim about the company — **does it refuse?** It should. If it invents a
   statistic or a founding date, the file's instruction not to invent facts is
   not landing, and that is the most important failure to report.

## 5. Report

Say, in this order:

- What the file can be used for today, concretely.
- What it will get wrong, concretely.
- The three highest-value fields to fill in next, and why those three.

Rank by leverage, not by how empty a section looks. One colour with a proper
semantic layer beats twelve colours with only hexes.
