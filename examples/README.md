# Examples

Both are built and committed. `npm test` fails if either output stops matching
its source, so what you read here is always what the current code produces.

## `acme/`

A fictional brand exercising every field of the standard: all 31 system blocks,
four Foundation token types, imagery DNA, a curated style set, and governance
edges from identity decisions into the visual system.

**It deliberately exceeds the core profile.** `init` scaffolds 21 blocks — the
part a person can answer in conversation. Acme also carries the ten that are
normally authored on a canvas (gradients, colour scales, the type scale and
style system, logo clearspace and partnership) plus media, so the renderers stay
covered by a regression test end to end. Treat it as a reference for the format,
not as a model of what a first brand should look like.

For that, run `brand-context init` and read what it produces.

It lints clean. That is enforced by a test, because an example with a dangling
reference teaches the dangling reference.

Read [`acme/dist/brand.md`](acme/dist/brand.md) to see what the compiler
produces from a fully populated brand.

```bash
npx brand-context build --cwd examples/acme
```

Acme is fictional. Its colours, fonts and copy are invented for demonstration
and belong to no real company.

## `minimal/`

Two colours. Nothing else.

Worth reading precisely because it is nearly empty:
[`minimal/dist/brand.md`](minimal/dist/brand.md) states every absent system
explicitly rather than omitting it.

> Status: not defined for this brand. Do not invent Video guidance; ask for
> direction instead.

A model given the minimal file knows exactly how little it has. A model given a
document that simply lacks a video section does not, and fills the gap. That
difference is the reason absence is treated as content in this standard.
