# brand.md Specification

**Version 1.0 · Contract `2026-07-30`**

*This specification text is licensed [CC BY 4.0](../LICENSE-SPEC). Implement it,
fork it, extend it.*

---

## 1. What this is

Brand Context is a way of writing a brand down so that software can execute it.

It is not a document format. A brand described for a human reader and a brand
described for a machine differ in what they must contain: a person reading
"deep, premium green" and looking at a swatch has everything they need; a model
generating an image has nothing it can use.

The standard defines what must be present for the second case to work.

## 2. The three layers

Every element in a brand carries up to three layers. The names are literal and
the separation is the whole design.

### Precision layer

The exact machine values. Hex codes, weights, durations, dimensions, token IDs.

Precision values are facts. They are authored, never derived. An implementation
must not compute, approximate, or substitute a precision value.

### Semantic layer

What the value means, in a form a generative model can act on.

This is what most brand documentation lacks entirely. A hex code is precise and
useless to an image model; "dark British racing green, deep and muted" is
imprecise and effective. Both are needed, and they are not interchangeable.

The semantic layer is *derived from* precision values and brand facts. Deriving
it is legitimate and expected — it is a description of something that already
exists. Inventing a precision value is not.

Fields that carry the most weight in practice:

| Field | Prevents |
|---|---|
| `nearest_established_name` | a model defaulting to the generic variant of a hue |
| `prompt_fragment.negative` | drift into an adjacent colour or style |
| `style_reference_fonts` | an arbitrary substitution when the real font is unavailable |
| scored do/dont examples | voice guidance that cannot be checked |
| `drift_warnings` | a reviewer missing a subtle failure |

### Relationship layer

When an element applies, what it may be combined with, and what constrains it.

This is where a standard stops being a data format and starts being governance.
Approved colour pairs mean an unlisted pair is *not approved* — the file can say
no. `applies_to` means a style has surfaces it is for. `governed_by` means an
identity decision constrains this block, and carries the reasoning with it.

## 3. The universal envelope

Every normalized block carries four fields beyond its layers.

```json
{
  "retrieval_tags": ["color", "palette", "brand colors"],
  "reading_instruction": "The Foundation palette — the source of every color value…",
  "completeness": {
    "required_filled": 2,
    "required_total": 3,
    "grade": "partial"
  },
  "meta": {
    "provenance": "user_edited",
    "generated_at": null,
    "source_blocks": ["color.palette"]
  }
}
```

**`reading_instruction`** is written for the agent reading the block, not for a
human browsing it. It says how to use the block, including when not to.

**`completeness.grade`** is `empty`, `partial`, or `sufficient_for_generation`.
This is the standard's most important honesty mechanism. A block graded `empty`
is a block to ask about, not to guess at. An implementation must not inflate a
grade — a block that looks filled but is not is worse than an empty one.

**`meta.provenance`** is one of `user_edited`, `imported`, `ai_generated`,
`default`. A consumer weighing conflicting guidance should know which was
written by a person.

**`meta.source_blocks`** names the blocks this one derives from, so a consumer
resolving a conflict knows which direction the dependency runs.

## 4. Absence is content

A brand that has not defined its video direction must say so:

> Status: not defined for this brand. Do not invent Video guidance; ask for
> direction instead.

An implementation **must** render an explicit negative statement for a system
the brand has not defined, rather than omitting the section.

This is a correctness requirement, not a presentation choice. A model reading a
document with no video section has no way to distinguish "this brand has no video
guidance" from "the video guidance was not included in what I was given", and
will resolve the ambiguity by inventing.

## 5. Foundation and tokens

Foundation is the primitive layer: colours, typefaces, logos and motion curves,
each with a stable `token_id` of the form `<category>.<role>.<n>`.

**Token IDs are permanent.** They are derived from the role at creation, and
every downstream reference — colour pairs, scales, gradients, type styles,
hierarchy sets — points at them. Renaming a role does not renumber the token.
An implementation must not regenerate a token ID for an existing token.

Everything downstream references Foundation by token ID. No block other than the
palette may introduce a raw colour value.

## 6. Governance

`identity.decisions` connects brand narrative to the blocks it constrains:

```yaml
decisions:
  - title: One green, never two
    because: Recognition compounds; a second green halves it.
    governs: [color.palette, color.combination]
```

An implementation must push these edges down into the governed blocks as
`relationship_layer.governed_by`, each carrying the decision, its reasoning, and
a `scope` — either `block`, or the id of the single item governed
(`type.typeface#type.display.2`).

The reason for pushing rather than linking: a consumer reading `color.palette`
should see the constraint on it without having to know the identity system
exists, or having to resolve a reference to find out.

Edges that resolve to nothing must be reported, not silently dropped.

## 7. Block catalogue

Thirty-one system blocks across four systems. Blocks marked **source** have
nothing upstream of them; everything else derives from what they contain.

Blocks marked **[canvas]** are arrived at by building and adjusting rather than
by recall — a type scale is tested at real sizes, a tint ramp is generated and
then corrected by eye. They are part of the standard and any implementation must
carry them, but an implementation without a visual editor should not solicit
them: a guessed value that looks authoritative is worse than a stated gap.

### Identity — what the brand is

`identity.essence` **source** · `identity.purpose_values` ·
`identity.positioning` · `identity.personality` · `identity.decisions`

### Verbal — how it speaks

`voice.identity` **source** · `voice.dimensions` · `tone.modulation` ·
`tone.samples` · `voice.audience`

### Visual — how it looks

Colour: `color.palette` **source** · `color.proportion` · `color.combination` ·
`color.gradient` **[canvas]** · `color.scales` **[canvas]**

Typography: `type.typeface` **source** · `type.guardrails` ·
`type.scale` **[canvas]** · `type.styles` **[canvas]** ·
`type.hierarchy` **[canvas]** · `type.specimen` **[canvas]**

Logo: `logo.variants` **source** · `logo.minimum_size` · `logo.misuse` ·
`logo.clearspace` **[canvas]** · `logo.partnership` **[canvas]**

*(`color.photography` appears in the platform registry with no editor node and
no export logic. It is a reserved name, not a block.)*

### Motion — how it moves

`motion.principles` **source** · `motion.foundation` · `motion.safety.rules` ·
`motion.prompt_fragments` **[canvas]**

### Media

Image, video and audio DNA blocks carry executable generation parameters.
Imagery style sets are curatorial: named looks with approved reference images,
which become executable only when they name an Image DNA block.

## 8. Surfaces

A closed vocabulary of fourteen keys — `website`, `digital_product`, `email`,
`social_post`, `social_story`, `digital_ad`, `ooh`, `video_content`, `podcast`,
`thumbnail`, `presentation`, `print`, `physical_product`, `sonic_logo` — used by
`applies_to` throughout.

Unknown keys are dropped rather than carried, so a consumer matching a target
placement never has to guess whether a key is meaningful.

Several surfaces carry a deliverable spec with exact pixel dimensions and safe
zones. A consumer building for that surface uses them instead of guessing sizes.

## 9. Forward compatibility

A block type an implementation does not recognise **must** be carried through
with its authored payload intact, not rejected.

This is what lets the standard grow without every implementation updating in
lockstep. Consumers detect an uninterpreted block by the presence of a `payload`
key and route its contents to the semantic layer — meaning without guaranteed
structure, which is the honest reading of it.

## 10. Conformance

An implementation conforms if, for the same source:

1. Every registered block normalizes to the same three layers and envelope.
2. Unregistered block types pass through untouched.
3. Empty maps and empty lists remain distinguishable in serialised output.
4. Absent systems render explicit negative statements.
5. Token IDs are stable across reordering and deletion of neighbours.
6. Unresolved references are reported rather than dropped.

The reference implementations are the [Sameness](https://sameness.design)
platform and this repository. `tests/parity/` diffs the two directly and is the
practical definition of conformance.

## 11. Known gaps

The contract is not finished. Gaps are recorded in
[CHANGELOG.md](CHANGELOG.md) rather than papered over.
