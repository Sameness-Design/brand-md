# brand.md

**The open specification and toolkit for executable brand context.**

Author your brand once. Compile context every AI tool can execute.

```bash
npx brand-context init
npx brand-context build
```

You get `brand.md` and `design-tokens.json`, built from source files you own,
with no account and no service.

---

## The problem

Your brand guidelines describe your brand to a person. An AI cannot act on them.

Give a model `#184F35` and ask for a hero image. It has never seen a hex code.
It has seen thousands of images captioned "British racing green". So it produces
some other green — usually brighter, because that is where "green" sits in
training data. Give it `Neue Haas Grotesk` for a design it renders without that
font, and it substitutes something with no relationship to the original.

Nothing is broken. Every tool did what it was told. The brand still drifts,
every time, in every tool, and nobody catches it until it ships.

## What this fixes

`brand.md` is an open specification for writing a brand down so that machines
can execute it. Every element carries three layers:

| Layer | Answers | Example |
|---|---|---|
| **Precision** | What is the exact value? | `#184F35`, `700`, `240ms` |
| **Semantic** | What does it mean? | "deep forest green", nearest established name "British racing green", avoid "hunter green, olive" |
| **Relationship** | When does it apply, and what governs it? | approved pairs, surfaces, the identity decision constraining it |

The precision layer is what every brand document already has. The semantic layer
is what makes it executable. The relationship layer is what stops a model
combining two things that should never meet.

## What you get

```
dist/brand.md              the readable, AI-executable guideline
dist/design-tokens.json    DTCG tokens for your build pipeline
```

`brand.md` is written for a model to act on. It carries the values, the meaning,
the pairing rules — and, just as importantly, explicit statements about what the
brand has *not* defined:

> Status: not defined for this brand. Do not invent Video guidance; ask for
> direction instead.

That sentence is the point. Silence is what lets a model fill a gap with
something plausible and wrong.

## How it works

You write small YAML files. The compiler does the rest.

```
brand/
├── brand.yml                     name and description
├── foundation/
│   ├── colors.yml                the hex values
│   ├── types.yml                 the fonts
│   ├── logos.yml                 the marks
│   └── motions.yml               duration and easing
├── identity/                     what the brand is
├── verbal/                       how it speaks
├── visual/                       colour, logo and typeface
└── motion/                       how it moves
```

Every file is optional except `brand.yml`. A brand that defines colour and voice
and nothing else is a real, useful brand file — and honest about its size.

## What it covers

The toolkit scaffolds and teaches **the part of the specification a person can answer
in conversation** — 21 blocks:

| | |
|---|---|
| **Identity** | essence, purpose and values, positioning, personality, decisions |
| **Voice** | voice identity, dimensions, tone modulation, tone samples, audience |
| **Colour** | palette, proportion, approved combinations |
| **Logo** | variants, minimum size, misuse |
| **Type** | typeface, guardrails |
| **Motion** | principles, motion tokens, safety rules |

Ten blocks sit outside that: gradients, colour scales, the type scale and style
system, logo clearspace and partnership, motion prompt scaffolding. They are not
missing — they compile, and `init --full` stubs them out. They are simply not
things you *know*. You build a type scale and adjust it at real sizes; you do
not recall one. That work wants a canvas, and doing it in a text file produces
confident guesses, which is the one outcome `brand.md` exists to prevent.

A brand exported from a full authoring tool round-trips through this toolkit
unchanged, all 31 blocks intact.

### You do not have to write it alone

`init` drops an agent prompt pack into your source directory. Hand
`brand/AGENTS.md` to Claude Code, Cursor, or whatever you use. It interviews
you, writes the files, and fills in the semantic layer — the nearest established
colour names, the comparable fonts, the prompt fragments, the scored voice
examples — from facts you gave it.

It is instructed never to invent a brand fact. Colours, fonts, values and claims
come from you; only their machine-readable descriptions are generated.

## Commands

```bash
brand-context init                     scaffold a source tree + the prompt pack
brand-context init --full              scaffold every block type
brand-context validate                 check the source; --strict to fail on gaps
brand-context build                    compile both outputs
brand-context build --scope identity,voice
brand-context check                    fail if committed output has drifted
```

`check` is the one to put in CI. A `brand.md` committed to a repository is read
by every agent that touches it, so one that has drifted from its source is worse
than no file at all — it is confidently wrong.

## Is this the same as the Sameness export?

Yes, for these two formats, and it is tested rather than asserted.

`tests/parity/` runs the Sameness platform's own PHP normalizer and this
TypeScript implementation over identical fixtures and requires the JSON to match
byte for byte, across all 31 block types.

Four things differ, all because a local build has no server: the scope guide
describes a CLI flag instead of a URL parameter, the source-of-truth section
names local files instead of hosted endpoints, the asset summary reads a local
directory, and there is no published-page section because there are no hosted
pages. Each is marked in the renderer where it happens.

## What Sameness adds

The specification and toolkit are open. What a file cannot do is stay true.

A `brand.md` is a snapshot of a brand at the moment someone ran a build. Three
things break it, and none of them are technical problems.

**It goes stale silently.** The palette changes in a meeting. The file in your
repo does not, nothing flags it, and every agent reading it keeps producing last
quarter's brand — confidently, because the file says so.

**The people who own the brand cannot edit it.** Brand lives with marketing and
design. YAML behind a pull request does not. In practice that means either
engineering becomes a bottleneck on every brand change, or the brand team keeps
a separate document that quietly becomes the real one.

**Reading a brand is not governing one.** Retrieval is passive: it tells an
agent what the brand is and nothing about what shipped. Checking output against
the brand, auditing a campaign afterwards, catching drift before it goes out —
that needs history and state, not a file.

Sameness is the platform for operating brand context across an organisation. It
adds team-facing authoring, hosted and versioned context, managed distribution,
access control, and workflows that a static file cannot provide.

The format belongs to everyone. Running it inside an organisation is the product.

## Packages

| Package | Purpose |
|---|---|
| [`brand-context`](packages/cli) | the CLI |
| [`@sameness/brand-context-core`](packages/core) | normalize, assemble, lint, render |
| [`@sameness/brand-context-schema`](packages/schema) | block registry, vocabularies, source schemas |

## Documentation

- [The specification](spec/brand-md.md) — the three layers, the envelope, the block catalogue
- [Source format](spec/source-format.md) — what you author
- [Changelog and known gaps](spec/CHANGELOG.md) — including the parts of the contract that are still incomplete
- [Examples](examples) — a fully worked fictional brand, and the smallest one that compiles

## Licence

Code is [Apache 2.0](LICENSE). The specification text is
[CC BY 4.0](LICENSE-SPEC). Fork it, implement it, compete with us on it.

`brand.md` is maintained by [Sameness](https://sameness.design).
