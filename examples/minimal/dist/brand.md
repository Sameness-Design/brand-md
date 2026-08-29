# Minimal

A brand that defines two colours and nothing else.

**Export Version:** 1.0  
**Contract Version:** 2026-07-30  
**Scope:** identity, voice, visual, motion, media  
**Generated:** 2026-08-29T05:09:36.199Z

## How To Use This File

This is the portable, AI-executable brand guideline for Minimal. Use it as the public source of truth for brand identity, voice, visual systems, media guidance, and implementation rules.

- Start with Identity when making strategic or creative decisions.
- Use Voice for copy, tone, channel behavior, and audience calibration.
- Use Visual System for color, typography, logo, and motion execution.
- This brand defines no Media DNA blocks. For imagery, video, or audio tasks, compose from the Visual System and ask for direction instead of inventing media guidance.
- When a precise implementation value is needed, prefer the precision layer over prose.

## Requesting A Narrower File

This file currently contains: Brand Identity, Voice System, Visual System, Motion, Media DNA.

Rebuild with `--scope` to change that. Available sections:

- `identity` — Brand Identity
- `voice` — Voice System
- `visual` — Visual System
- `motion` — Motion
- `media` — Media DNA

Combine sections with commas (`brand-context build --scope identity,voice`). Omitting `--scope` includes every section.

## Source Of Truth

This file is the readable guideline, generated from versioned source files. The machine-readable design tokens sit alongside it.

- Design tokens: `design-tokens.json` (DTCG format)
- Source of this file: the `brand/` directory it was built from
- Rebuild: `npx brand-context build`

This file is a snapshot. It cannot answer a query, tell you when it went stale, or enforce anything — for live retrieval, versioning and governance across a team, see https://sameness.design.

## Brand Identity

No visible blocks recorded.

## Voice System

No visible blocks recorded.

## Visual System

### Foundation

#### Foundation Colors

| Token ID | Name | Hex | Role | Group |
|----------|------|-----|------|-------|
| `color.primary.1` | Ink | `#111111` | primary |  |
| `color.neutral.1` | Paper | `#FAFAF8` | neutral |  |

No visible blocks recorded.

## Motion

No visible blocks recorded.

## Media DNA

### Imagery

Status: not defined for this brand. Do not invent Imagery guidance; ask for direction instead.

### Imagery Styles

Status: not defined for this brand. Do not invent Imagery Styles guidance; ask for direction instead.

### Video

Status: not defined for this brand. Do not invent Video guidance; ask for direction instead.

### Audio

Status: not defined for this brand. Do not invent Audio guidance; ask for direction instead.

## Surface Vocabulary

Canonical brand surfaces an image/video/audio style can target. Match a requested placement to a block via relationship_layer.applies_to. Surfaces with a spec carry exact deliverable dimensions and safe zones — use them instead of guessing sizes.

| Key | Label | Media | Hint |
|---|---|---|---|
| `website` | Website | image, video | Marketing site — landing pages, heroes, content, backgrounds |
| `digital_product` | Digital product | image, video, audio | In-product UI, onboarding, empty states, product imagery and sounds |
| `email` | Email | image, video | Newsletters, lifecycle and campaign emails |
| `social_post` | Social post | image, video, audio | Feed posts — square or landscape |
| `social_story` | Stories & reels | image, video, audio | Vertical short-form — stories, reels and shorts |
| `digital_ad` | Digital ads | image, video, audio | Paid display, paid social and video or audio ads |
| `ooh` | Out of home | image, video | Billboards, transit, signage and event spaces |
| `video_content` | Film & video | video, audio | Explainers, brand films and long-form video — and their soundtrack |
| `podcast` | Podcast | audio | Podcast intros, beds and episode audio |
| `thumbnail` | Thumbnail / cover | image, video | Video thumbnails, content cards and link previews |
| `presentation` | Presentation | image, video | Decks, pitches and keynote slides |
| `print` | Print | image | Printed collateral — brochures, posters and stationery |
| `physical_product` | Physical product | image | Packaging, labels, apparel, merch and hardware |
| `sonic_logo` | Sonic logo / sting | audio | Brand mnemonic — intro/outro stings and audio signature |

- Alias: `hero_banner` → `website`
- Alias: `product_ui` → `digital_product`

### Deliverable Spec — Social post

```json
{
    "deliverables": [
        {
            "key": "feed_square",
            "label": "Feed post — square",
            "width_px": 1080,
            "height_px": 1080,
            "aspect_ratio": "1:1"
        },
        {
            "key": "feed_portrait",
            "label": "Feed post — portrait",
            "width_px": 1080,
            "height_px": 1350,
            "aspect_ratio": "4:5"
        },
        {
            "key": "feed_landscape",
            "label": "Feed post — landscape / link card",
            "width_px": 1200,
            "height_px": 628,
            "aspect_ratio": "1.91:1"
        },
        {
            "key": "carousel",
            "label": "Carousel — multi-slide post",
            "width_px": 1080,
            "height_px": 1350,
            "aspect_ratio": "4:5",
            "notes": [
                "Every slide must share one size and aspect ratio — a mixed-ratio carousel is cropped inconsistently as the viewer swipes.",
                "Square (1080×1080) and landscape are also valid carousel sizes; portrait 4:5 is the default because it occupies the most feed height.",
                "Convention is 3 to 5 slides: the first earns attention, the middle develop the idea, the last closes it. Beyond about 7 the completion rate falls sharply.",
                "Design the first slide to stand alone — it is the only one guaranteed to be seen."
            ]
        }
    ],
    "notes": [
        "Keep critical content (text, logo) at least 5% away from every edge — platform crops vary.",
        "Feed previews may crop portrait posts to 1:1; keep the subject centered vertically."
    ]
}
```

### Deliverable Spec — Stories & reels

```json
{
    "deliverables": [
        {
            "key": "story",
            "label": "Story / reel / short",
            "width_px": 1080,
            "height_px": 1920,
            "aspect_ratio": "9:16",
            "safe_zones": {
                "top_px": 250,
                "bottom_px": 310
            }
        }
    ],
    "notes": [
        "Platform UI (username, reply bar, CTA) overlays the top and bottom safe zones — keep text and logos inside the remaining center band."
    ]
}
```

### Deliverable Spec — Digital ads

```json
{
    "deliverables": [
        {
            "key": "medium_rectangle",
            "label": "Medium rectangle (IAB)",
            "width_px": 300,
            "height_px": 250,
            "aspect_ratio": "6:5"
        },
        {
            "key": "leaderboard",
            "label": "Leaderboard (IAB)",
            "width_px": 728,
            "height_px": 90,
            "aspect_ratio": "8.09:1"
        },
        {
            "key": "wide_skyscraper",
            "label": "Wide skyscraper (IAB)",
            "width_px": 160,
            "height_px": 600,
            "aspect_ratio": "4:15"
        },
        {
            "key": "mobile_banner",
            "label": "Mobile banner (IAB)",
            "width_px": 320,
            "height_px": 50,
            "aspect_ratio": "32:5"
        },
        {
            "key": "billboard",
            "label": "Billboard (IAB)",
            "width_px": 970,
            "height_px": 250,
            "aspect_ratio": "97:25"
        }
    ],
    "notes": [
        "Check the logo minimum-size rules before placing the logo in the small formats; below the minimum, omit the logo rather than shrink it."
    ]
}
```

### Deliverable Spec — Thumbnail / cover

```json
{
    "deliverables": [
        {
            "key": "video_thumbnail",
            "label": "Video thumbnail / cover",
            "width_px": 1280,
            "height_px": 720,
            "aspect_ratio": "16:9"
        }
    ],
    "notes": [
        "Thumbnails render small — keep one focal subject and text legible at 25% scale."
    ]
}
```

### Deliverable Spec — Presentation

```json
{
    "deliverables": [
        {
            "key": "slide_16_9",
            "label": "Slide — 16:9",
            "width_px": 1920,
            "height_px": 1080,
            "aspect_ratio": "16:9"
        }
    ],
    "slide_anatomy": {
        "margins": {
            "fraction_of_width": 0.06,
            "fraction_of_height": 0.08
        },
        "zones": [
            {
                "key": "title",
                "area": "top ~18% of the slide",
                "type_role": "heading"
            },
            {
                "key": "content",
                "area": "center between title and footer",
                "type_role": "body"
            },
            {
                "key": "footer",
                "area": "bottom ~8% — page number, brand mark, confidentiality",
                "type_role": "caption"
            }
        ]
    },
    "notes": [
        "Map slide text to the brand type styles: title zone uses the heading style, content uses body, footer uses caption.",
        "One idea per slide; prefer whitespace over filling every zone."
    ]
}
```

## AI Execution Rules

- Use the precision layer for exact values, token IDs, dimensions, durations, and asset references.
- Use the semantic layer for meaning, creative guidance, generation prompts, examples, and explanations.
- Use the relationship layer for selection logic, dependencies, pairings, governance, and conflict resolution.
- When a block carries relationship_layer.governed_by, those identity decisions constrain it: apply the decision and its reasoning before using the block's values. A scope naming an item id constrains that item specifically.
- Do not invent brand values, colors, fonts, logos, voice traits, media styles, or motion rules that are absent from this file.
- Do not state facts, statistics, dates, program names, or proof points that do not appear in this file. If a task requires facts the file lacks, ask for them instead of inventing them.
- Resolve conflicts by reading Identity first, then the relevant system relationship layer, then the most specific block for the target surface.
- Ask for clarification when a required token, asset, surface, audience, or channel is missing.

## Task Recipes

### Copy And Messaging

1. Read Brand Identity for premise, positioning, personality, and decisions.
2. Apply Voice Identity as the constant voice baseline.
3. Apply Tone Modulation only when the channel or situation is known.
4. Calibrate for Audience without changing the core brand voice.
5. Use Tone Samples as examples, not as new rules.

### Visual And UI Work

1. Use Foundation colors, type, logos, and motion tokens as primitives.
2. Apply Color, Typography, Logo, and Motion relationship layers before composing layouts.
3. Use approved pairings, proportions, hierarchy, and logo rules instead of freeform styling.
4. Never recreate the logo with AI; use approved logo assets.

### Media Generation

No media DNA blocks are defined for this brand. Do not invent imagery, video, or audio guidance; compose from the Visual System and ask for direction.

---

*Generated with brand.md — https://github.com/Sameness-Design/brand.md*
