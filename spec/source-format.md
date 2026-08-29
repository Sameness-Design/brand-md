# Source format

What you author. Version `1.0`.

## Layout

```
brand/
├── brand.yml                     required — name and description
├── foundation/
│   ├── colors.yml
│   ├── types.yml
│   ├── logos.yml
│   └── motions.yml
├── identity/identity.essence.yml
├── verbal/voice.identity.yml
├── visual/color.palette.yml
├── motion/motion.principles.yml
└── assets/                       optional local files
```

Media blocks (`media/imagery/*.yml` and friends) are part of the standard and
are read if present, but the toolkit does not scaffold them: executable image
generation parameters need real reference assets, which a conversation cannot
supply.

**A block file is named after its block type, verbatim.**
`visual/color.palette.yml` holds `color.palette`. There is no mapping table and
no transformation, so a block type added to the registry needs nothing else to
become authorable.

The directory is organisational only. A file in the wrong system directory still
builds and produces a warning. Reorganising your folders never breaks a build.

Everything except `brand.yml` is optional.

## Why the source is flat

Block files hold the flat, authored payload — not the three-layer contract
shape. The layers are computed at build time.

Two reasons. Authoring three layers by hand is miserable and nobody would do it
consistently. And the reference implementation stores exactly this flat shape and
normalizes on export, so a source file here and a stored payload there are the
same object — which is what makes byte-level parity achievable rather than
aspirational.

## Foundation

### `foundation/colors.yml`

```yaml
- token_id: color.primary.1     # permanent — see below
  display_name: Deep Forest
  hex: '#184F35'                # leading # required here
  role: primary
  group_name: Core
  sort_order: 0                 # optional; controls render order
```

### `foundation/types.yml`

One row per weight and style actually in use.

```yaml
- token_id: type.display.1
  display_name: Geist Bold
  font_family: Geist
  weight: 700
  style: normal
  role: display                 # the primary role
  roles: [display, headline]    # every role it fills; roles[0] must equal role
  font_files:                   # optional, relative paths
    - path: assets/fonts/Geist-Bold.woff2
      weight: 700
      style: normal
```

### `foundation/logos.yml`

```yaml
- token_id: logo.primary.1
  display_name: Primary mark
  role: primary
  color_mode: light             # light | dark | monochrome
  asset_path: assets/logos/mark-light.svg
```

### `foundation/motions.yml`

```yaml
- token_id: motion.standard.1
  display_name: Standard
  role: standard
  value_ms: 240
  x1: 0.4                       # bounded 0–1
  y1: 0.0                       # unbounded, so overshoot curves work
  x2: 0.2
  y2: 1.0
  description: Ordinary state changes.
```

## Token IDs are permanent

`<category>.<role>.<n>`, assigned once. Every downstream reference points at it.

Changing a token ID silently breaks every reference to it. Changing a token's
`role` does **not** renumber it — the ID keeps the old role name, which looks
wrong and is correct. Add new tokens rather than repurposing old ones.

## Block files

Any mapping. Known keys are read; unknown keys are carried through untouched.

```yaml
# visual/color.palette.yml
provenance: user_input          # optional: user_input | ai_generated | brand_import
colors:
  - id: color.primary.1         # must match a Foundation token_id
    title: Deep Forest
    hex: '#184F35'              # leading # optional in block payloads
    role: primary
    apiData:                    # the semantic layer
      ai_optimised_name: deep forest green
      name: British racing green
      prompt_fragment:
        positive: dark British racing green, deep and muted
        negative: hunter green, olive
```

Four block types have precise schemas, because a structural mistake in them is
silent — a malformed entry vanishes from the export and takes every reference to
it along: `color.palette`, `type.typeface`, `logo.variants`,
`identity.decisions`.

Everything else is validated permissively. What catches real mistakes in those
blocks is the reference lint, not the schema.

To see every available block type with a commented stub:

```bash
npx brand-context init --full
```

## Media

```yaml
# media/imagery/editorial.yml
id: img.editorial
label: Editorial photography
applies_to: [website, social_post]
analysis:                       # carried through untouched
  subject: Real people at work, mid-action.
  prompt_fragment:
    positive: documentary editorial photograph, available light
    negative: stock photo, staged smiling, HDR
```

`analysis` is deliberately unconstrained: what a generator needs differs by model
and by brand, and freezing its shape would date the standard fast.

Imagery style sets carry named looks and reference an Image DNA block to become
executable:

```yaml
# media/imagery-styles/library.yml
label: Imagery
styles:
  - id: style-editorial
    name: Editorial
    medium: photography
    applies_to: [website]
    image_dna_ref: img.editorial
    images:
      - path: assets/imagery/editorial-01.jpg
        caption: Approved reference.
```

## Editor support

Scaffolded files carry a schema header:

```yaml
# yaml-language-server: $schema=https://sameness.design/schema/v1/brand.json
```

## Validation

```bash
npx brand-context validate            # exits 1 on schema errors
npx brand-context validate --strict   # also exits 1 on unresolved references
```

Two failure modes, deliberately different exits. A schema error means nothing can
be built. An unresolved reference means the build works but something inside it
points at nothing — normal while authoring, so it does not fail by default. Use
`--strict` in a release pipeline.
