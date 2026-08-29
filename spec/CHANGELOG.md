# Changelog and known gaps

## Versions

Two version numbers matter, and they move independently.

**Source format** (`1.0`) — what an author writes. A change here means existing
`brand/` directories may need editing.

**Export contract** (`2026-07-30`) — the shape of the generated output. A change
here means existing consumers may need updating. It is dated rather than
semantic because it is pinned to the reference implementation, and both test
suites assert on it so a divergence is loud rather than silent.

---

## Known gaps in the contract

These are real limitations, inherited from the reference implementation and
reproduced faithfully here. Matching the reference matters more than improving
on it unilaterally: a divergence would make the parity claim false, which costs
more than any of these gaps.

Each will be fixed on both sides at the next contract bump.

### System relationship layers exist for only two systems

`identity` and `visual` carry a system-level `relationship_layer` with a
`block_order`, a `resolution_order` and a conflict instruction. `verbal` and
`motion` return nothing, so `## Voice System` and `## Motion` in `brand.md`
render no system-level guidance and a consumer resolving a conflict inside those
systems has only per-block information.

### The visual `block_order` covers colour only

`systems.visual.relationship_layer.block_order` lists the five `color.*` blocks
and omits every `type.*` and `logo.*` block, so the stated resolution order for
the visual system is incomplete.

### Design tokens read Foundation only

`design-tokens.json` is built from the Foundation tables. Colour scales,
gradients and type styles are normalized into the graph and reach `brand.md`,
but never reach the token file. A build pipeline consuming only design tokens
sees the primitives and none of the derived ramps.

### No contrast values on approved pairs

`color.combination` records which foreground/background pairs are approved but
carries no computed contrast ratio for the pair, so a consumer cannot check a
pair against WCAG without recomputing it. Per-colour accessibility figures
(contrast on white, on black, and the recommended text colour) *are* present, on
`color.palette` tokens.

---

## Divergences in this implementation

Four, all because a local build has no server. Each is marked in
`packages/core/src/render/markdown.ts` at the point it happens.

| Section | Platform | Here |
|---|---|---|
| Requesting A Narrower File | `?scope=` URL parameter | `--scope` CLI flag |
| Source Of Truth | links to hosted brand.json, MCP, JSON-LD, llms.txt | names the local files that exist, then states plainly what a static file cannot do |
| Asset Library | hosted media library with download URLs | walks `brand/assets/`, omitted when absent |
| Published Guide Content | authored page prose under `?scope=all` | dropped — there are no guide pages outside the platform |

One intentional removal: `legacy_path` in `design-tokens.json`. It is a
migration shim the reference marks for removal at the next contract bump, and a
new implementation should not be born carrying it.

Formats the platform serves and this does not: `brand.json`, `brand-context.md`,
`llms.txt`, `brand.schema.jsonld`, and the MCP endpoint.

---

## The core profile

The toolkit scaffolds and teaches 21 of the 31 system blocks. The other ten are
part of the standard, still compile, and round-trip from a full authoring
platform unchanged — they are simply not solicited, because they are arrived at
by building and adjusting rather than by recall.

Outside the core profile, with the reason recorded in
`packages/schema/src/profile.ts`:

| Block | Why |
|---|---|
| `color.gradient` | Multi-stop positions are tuned by eye. |
| `color.scales` | Ramps are generated then corrected on a canvas. |
| `type.scale` | A size ramp is tested at real sizes, not recalled. |
| `type.styles` | Derives from a scale the core profile does not define. |
| `type.hierarchy` | References styles the core profile does not define. |
| `type.specimen` | Presentation only. |
| `logo.clearspace` | Simple mode works; custom mode needs measurements off the artwork. Half-supported is worse than absent. |
| `logo.partnership` | Fully authorable, held back so the logo story stays coherent. |
| `motion.prompt_fragments` | Past what a core profile should promise. |
| `color.photography` | Not a real block — registered with no editor node and no export logic. |

Media blocks are read if present but not scaffolded: executable generation
parameters need real reference assets.

`brand-context init --full` stubs out everything.

## 1.0.0 — launch release candidate (2026-08-29)

This is the first package release of `brand.md`. It does not change the source
format or export contract documented above.

**Source format `1.0`**

- Source format: one YAML file per block type, named after the block type.
- A core conversational profile of 21 blocks, plus `init --full` for the full
  registry.

**Export contract `2026-07-30`**

- All 31 system blocks normalized to the three-layer contract.
- `brand.md` and `design-tokens.json` renderers.
- Reference lint: dangling colour, type, font, Image DNA and governance refs.
- Differential parity suite against the Sameness reference implementation,
  including registered blocks, unknown blocks, and malformed edge cases.

**Packages `1.0.0`**

- `brand-context` — initialize, validate, build, and check a local brand.
- `@sameness/brand-context-core` — normalize, assemble, lint, and render.
- `@sameness/brand-context-schema` — block registry, vocabularies, and schemas.
- Agent prompt pack for filling in the semantic layer.
