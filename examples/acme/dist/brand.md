# Acme

Brand infrastructure for teams shipping with AI in the loop. Acme is a fictional brand that exercises every field of the brand.md specification.

**Export Version:** 1.0  
**Contract Version:** 2026-07-30  
**Scope:** identity, voice, visual, motion, media  
**Generated:** 2026-08-29T05:09:35.975Z

## How To Use This File

This is the portable, AI-executable brand guideline for Acme. Use it as the public source of truth for brand identity, voice, visual systems, media guidance, and implementation rules.

- Start with Identity when making strategic or creative decisions.
- Use Voice for copy, tone, channel behavior, and audience calibration.
- Use Visual System for color, typography, logo, and motion execution.
- Use Media DNA only when the task involves imagery, curatorial image style selection.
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

### System Relationship Layer

```json
{
    "block_order": [
        "identity.essence",
        "identity.purpose_values",
        "identity.positioning",
        "identity.personality",
        "identity.decisions"
    ],
    "resolution_order": [
        "identity.essence (the source premise, mission, vision — everything expresses this)",
        "identity.positioning.we_are_not (competitive frame; resolves conflicts other blocks cannot)",
        "identity.personality.principle_hierarchy (which principle wins when two apply)",
        "identity.purpose_values values",
        "identity.decisions (the governs edges to other systems)"
    ],
    "conflict_instruction": "When two constraints conflict, the one earlier in resolution_order wins. Use positioning.we_are_not and personality.principle_hierarchy to resolve conflicts other blocks cannot."
}
```

### Essence

- Key: `identity.essence`
- Page: identity/identity.essence.yml
- Provenance: `user_input`
- Reading instruction: The source premise, mission, and vision. Everything in every system expresses this; resolve conflicts here first.

#### Precision Layer

```json
{
    "premise": "Brands drift the moment they leave the room they were designed in.",
    "mission": "Make brand executable by machines as well as people.",
    "vision": "Every AI interaction carries the brand it belongs to."
}
```

#### Semantic Layer

```json
{}
```

#### Relationship Layer

```json
{}
```

### Purpose & Values

- Key: `identity.purpose_values`
- Page: identity/identity.purpose_values.yml
- Provenance: `user_input`
- Reading instruction: The purpose and the behavioral implications of each value. Use values to justify or reject choices other blocks leave open.

#### Precision Layer

```json
{}
```

#### Semantic Layer

```json
{
    "purpose": "End brand drift.",
    "values": [
        {
            "name": "Precision",
            "behavioral_implication": "Exact beats approximate, always."
        },
        {
            "name": "Restraint",
            "behavioral_implication": "Say less; mean more."
        }
    ]
}
```

#### Relationship Layer

```json
{}
```

### Positioning

- Key: `identity.positioning`
- Page: identity/identity.positioning.yml
- Provenance: `user_input`
- Reading instruction: The competitive frame. we_are_not resolves conflicts other blocks cannot; it is the second-highest identity authority after essence.

#### Precision Layer

```json
{}
```

#### Semantic Layer

```json
{
    "we_are": "Brand infrastructure.",
    "we_are_not": "A design tool.",
    "we_are_for": "Teams shipping with AI in the loop.",
    "unlike_others": "We treat brand as data, not documentation.",
    "one_line": "The brand layer for AI."
}
```

#### Relationship Layer

```json
{}
```

### Personality

- Key: `identity.personality`
- Page: identity/identity.personality.yml
- Provenance: `user_input`
- Reading instruction: Personality traits and the principle hierarchy. When two principles apply, the one in principle_hierarchy.required wins over recommended.

#### Precision Layer

```json
{}
```

#### Semantic Layer

```json
{
    "archetype": "The Sage",
    "traits": [
        "precise",
        "calm",
        "unhurried"
    ],
    "principle_hierarchy": {
        "required": [
            "Never overstate."
        ],
        "recommended": [
            "Prefer the concrete noun."
        ]
    },
    "principle_enforcement": "semantic"
}
```

#### Relationship Layer

```json
{}
```

### Identity Decisions

- Key: `identity.decisions`
- Page: identity/identity.decisions.yml
- Provenance: `user_input`
- Reading instruction: The governs edges from identity into every other system. Each decision links to the exact block addresses it constrains; treat those edges as binding.

#### Precision Layer

```json
{}
```

#### Semantic Layer

```json
{}
```

#### Relationship Layer

```json
{
    "source_story": {
        "title": "Origin",
        "text": "Founded to end brand drift."
    },
    "decisions": [
        {
            "title": "One green, never two",
            "because": "Recognition compounds; a second green halves it.",
            "governs": [
                "color.palette",
                "color.combination"
            ]
        },
        {
            "title": "No exclamation marks",
            "because": "Calm reads as certain.",
            "governs": [
                "tone.modulation"
            ]
        }
    ],
    "governed_by": {
        "color.palette": [
            "One green, never two"
        ],
        "color.combination": [
            "One green, never two"
        ],
        "tone.modulation": [
            "No exclamation marks"
        ]
    },
    "unresolved_governs_refs": []
}
```

## Voice System

### Voice Identity

- Key: `voice.identity`
- Page: verbal/voice.identity.yml
- Provenance: `user_input`
- Reading instruction: The source voice block. brand_analogy and traits anchor every downstream tone choice; not_this bounds them.

#### Precision Layer

```json
{}
```

#### Semantic Layer

```json
{
    "brand_analogy": "A senior editor who has read everything.",
    "not_this": "A hype man.",
    "traits": [
        "precise",
        "warm",
        "unhurried"
    ],
    "point_of_view_anchors": [
        "Show, do not tell.",
        "Name the trade-off."
    ],
    "message_pillars": [
        {
            "name": "Clarity",
            "description": "Say it plainly."
        }
    ],
    "brand_phrases": [
        "brand context",
        "source of truth"
    ],
    "recalibration_anchors": [
        "Read it aloud. If you would not say it, rewrite it."
    ]
}
```

#### Relationship Layer

```json
{}
```

### Voice Dimensions

- Key: `voice.dimensions`
- Page: verbal/voice.dimensions.yml
- Provenance: `user_input`
- Reading instruction: The baseline tone coordinates. Tone modulation shifts from these; it never replaces them.

#### Precision Layer

```json
{
    "nngroup_dimensions": {
        "formal_casual": {
            "value": 6,
            "scale": "1=formal 10=casual"
        },
        "serious_funny": {
            "value": 7,
            "scale": "1=serious 10=funny"
        },
        "respectful_irreverent": {
            "value": 8,
            "scale": "1=respectful 10=irreverent"
        },
        "matteroffact_enthusiastic": {
            "value": 4,
            "scale": "1=matter-of-fact 10=enthusiastic"
        }
    }
}
```

#### Semantic Layer

```json
{
    "summary": "Considered and direct.",
    "brand_adjectives": [
        "precise",
        "warm"
    ],
    "adjective_meaning": "Precise about facts, warm about people.",
    "dimension_meanings": {
        "formal_casual": "Structured, not stiff.",
        "serious_funny": "Dry, never grim."
    }
}
```

#### Relationship Layer

```json
{}
```

### Tone Modulation

- Key: `tone.modulation`
- Page: verbal/tone.modulation.yml
- Provenance: `user_input`
- Reading instruction: Per-channel deltas from the voice baseline. Apply Voice Identity first, then these overrides only when the channel is known.

#### Precision Layer

```json
{}
```

#### Semantic Layer

```json
{}
```

#### Relationship Layer

```json
{
    "base_instruction": "Voice Identity always applies. Entries here are deltas — what changes per channel.",
    "mechanics": {
        "oxford_comma": true,
        "sentence_case_headings": true
    },
    "behavioral_rules": [
        {
            "priority": "required",
            "enforcement": "mechanical",
            "rule": "No exclamation marks."
        },
        {
            "priority": "recommended",
            "enforcement": "semantic",
            "rule": "Lead with the finding."
        }
    ],
    "vocabulary": {
        "preferred_swaps": [
            {
                "use": "use",
                "not": "utilize"
            },
            {
                "use": "help",
                "not": "empower"
            }
        ],
        "banned": [
            "synergy",
            "game-changing"
        ]
    },
    "channels": {
        "social_post": {
            "max_sentence_words": 18,
            "dimension_overrides": "inherit_base",
            "note": "Lead with the point.",
            "channel_constraint": "One idea only."
        },
        "product_ui": {
            "max_sentence_words": 12,
            "dimension_overrides": {
                "formal": 4
            },
            "note": "",
            "channel_constraint": ""
        },
        "channel": {
            "max_sentence_words": null,
            "dimension_overrides": "inherit_base",
            "note": "",
            "channel_constraint": ""
        }
    },
    "governed_by": [
        {
            "decision": "No exclamation marks",
            "because": "Calm reads as certain.",
            "scope": "block"
        }
    ]
}
```

### Tone Samples

- Key: `tone.samples`
- Page: verbal/tone.samples.yml
- Provenance: `user_input`
- Reading instruction: Worked do/dont examples. Use them to calibrate borderline copy against the voice rules.

#### Precision Layer

```json
{}
```

#### Semantic Layer

```json
{
    "sample_sets": [
        {
            "id": "s1",
            "context": {
                "channels": [
                    "email"
                ],
                "channel": "email",
                "audience_ref": "seg-1",
                "intent_brief": "Welcome a new workspace owner."
            },
            "do": {
                "text": "Your workspace is ready.",
                "why_mechanical": "Six words, no adverbs.",
                "why_semantic": "States the fact and stops."
            },
            "dont": {
                "text": "WELCOME!!! We are SO excited to have you!!!",
                "failure_modes": [
                    "shouty",
                    "generic"
                ],
                "why_mechanical": "Three exclamation marks.",
                "why_semantic": "Performs enthusiasm instead of being useful.",
                "rewrite_delta": "Cut the exclamation marks; state what is ready."
            },
            "close_but_not_quite": {
                "text": "Hi there, your workspace is all set up and ready to go.",
                "decision_edge": "Padding before the fact."
            }
        },
        {
            "id": "s2",
            "context": {
                "channels": [],
                "channel": "",
                "audience_ref": "all",
                "intent_brief": ""
            },
            "do": {
                "text": "Only one side written.",
                "why_mechanical": "",
                "why_semantic": ""
            },
            "dont": {
                "text": "",
                "failure_modes": [],
                "why_mechanical": "",
                "why_semantic": "",
                "rewrite_delta": ""
            }
        }
    ],
    "drift_prevention": {
        "drift_signals": [
            "emoji creep",
            "exclamation marks returning"
        ]
    }
}
```

#### Relationship Layer

```json
{}
```

### Audience

- Key: `voice.audience`
- Page: verbal/voice.audience.yml
- Provenance: `user_input`
- Reading instruction: Audience segments and how to select one. Resolve the segment before generating; each segment carries its own prompt_fragment.

#### Precision Layer

```json
{}
```

#### Semantic Layer

```json
{}
```

#### Relationship Layer

```json
{
    "block_instruction": "Before generating content, identify which audience segment applies. If context is unavailable, ask for clarification before proceeding.",
    "segments": [
        {
            "id": "seg-1",
            "name": "Design system owner",
            "identity": {
                "role": [
                    "Head of Design"
                ],
                "context": "Owns the system."
            },
            "relevant_channels": [],
            "knowledge_layer": {
                "knowledge_level": "expert",
                "assumed_knowledge": [
                    "design tokens",
                    "WCAG"
                ],
                "do_not_assume": [
                    "our product vocabulary"
                ]
            },
            "content_objective": "validate",
            "emotional_layer": {
                "emotional_posture": [
                    "sceptical",
                    "time-poor"
                ],
                "what_they_fear": "Another tool that adds work.",
                "what_they_want": "Governed consistency."
            },
            "prompt_fragment": "Write for a senior design system owner who is short on time."
        }
    ],
    "default_segment": "seg-1",
    "prompt_for_clarification": "Which audience is this for?"
}
```

## Visual System

### Foundation

#### Foundation Colors

| Token ID | Name | Hex | Role | Group |
|----------|------|-----|------|-------|
| `color.primary.1` | Deep Forest | `#184F35` | primary | Core |
| `color.neutral.1` | Bone | `#F4F1EA` | neutral | Core |
| `color.accent.1` | Bronze | `#A9752F` | accent | Expressive |

#### Foundation Typography

| Token ID | Name | Font | Weight | Style | Role |
|----------|------|------|--------|-------|------|
| `type.display.1` | Geist Bold | Geist | 700 | normal | display |
| `type.body.1` | Geist Regular | Geist | 400 | normal | body |

#### Foundation Logos

| Token ID | Name | Role | Color Mode | Format | Asset Path |
|----------|------|------|------------|--------|------------|
| `logo.primary.1` | Primary mark | primary | light | svg | assets/logos/acme-mark-light.svg |
| `logo.wordmark.1` | Wordmark | wordmark | dark | svg | assets/logos/acme-wordmark-dark.svg |

#### Foundation Motion

| Token ID | Name | Duration | Easing | Role |
|----------|------|----------|--------|------|
| `motion.standard.1` | Standard | 300ms | `cubic-bezier(0.4,0,0.2,1)` | standard |
| `motion.entrance.1` | Entrance | 240ms | `cubic-bezier(0,0,0.2,1)` | entrance |

### System Relationship Layer

```json
{
    "block_order": [
        "color.palette",
        "color.combination",
        "color.proportion",
        "color.gradient",
        "color.scales"
    ],
    "resolution_order": [
        "color.palette token exact values (the Foundation; everything else references these)",
        "color.combination approved_pairs (a pair must be approved before use)",
        "color.proportion default_set / context set (surface dominance)",
        "color.gradient and color.scales derived tokens (must reference color.palette)"
    ],
    "conflict_instruction": "When two constraints conflict, the one earlier in resolution_order wins. Derived tokens never override an approved combination or the Foundation palette."
}
```

### Color Palette

- Key: `color.palette`
- Page: visual/color.palette.yml
- Provenance: `user_input`
- Reading instruction: The Foundation palette — the source of every color value. Everything else references these token IDs; never introduce a raw hex outside this block.

#### Precision Layer

```json
{
    "tokens": {
        "color.primary.1": {
            "title": "Deep Forest",
            "role": "primary",
            "token_id": "color.primary.1",
            "proportion_target": 0.6,
            "values": {
                "hex": "#184F35",
                "rgb": "rgb(24, 79, 53)",
                "hsl": "hsl(152, 53%, 20%)",
                "hsb": "hsb(152, 70%, 31%)",
                "cmyk": "cmyk(70%, 0%, 33%, 69%)"
            },
            "accessibility": {
                "contrast_on_white": 9.51,
                "contrast_on_black": 2.21,
                "wcag_aa_on_white": true,
                "wcag_aaa_on_white": true,
                "wcag_aa_on_black": false,
                "recommended_text_color": "#FFFFFF"
            }
        },
        "color.neutral.1": {
            "title": "Bone",
            "role": "neutral",
            "token_id": "color.neutral.1",
            "proportion_target": null,
            "values": {
                "hex": "#F4F1EA",
                "rgb": "rgb(244, 241, 234)",
                "hsl": "hsl(42, 31%, 94%)",
                "hsb": "hsb(42, 4%, 96%)",
                "cmyk": "cmyk(0%, 1%, 4%, 4%)"
            },
            "accessibility": {
                "contrast_on_white": 1.13,
                "contrast_on_black": 18.62,
                "wcag_aa_on_white": false,
                "wcag_aaa_on_white": false,
                "wcag_aa_on_black": true,
                "recommended_text_color": "#000000"
            }
        }
    }
}
```

#### Semantic Layer

```json
{
    "tokens": {
        "color.primary.1": {
            "ai_optimised_name": "deep forest green",
            "nearest_established_name": "British racing green",
            "pantone": "3435 C",
            "hue_family": "green",
            "perceptual_descriptors": [
                "deep",
                "muted",
                "natural"
            ],
            "mood_associations": [
                "premium",
                "grounded"
            ],
            "prompt_fragment": {
                "positive": "dark British racing green",
                "negative": "hunter green, olive"
            },
            "drift_warnings": [
                "Do not drift toward olive."
            ]
        }
    }
}
```

#### Relationship Layer

```json
{
    "governed_by": [
        {
            "decision": "One green, never two",
            "because": "Recognition compounds; a second green halves it.",
            "scope": "block"
        }
    ]
}
```

### Proportion

- Key: `color.proportion`
- Page: visual/color.proportion.yml
- Provenance: `user_input`
- Reading instruction: How much of each token to use per surface. Applies after the palette and any approved combination; never overrides them.

#### Precision Layer

```json
{
    "proportions": {
        "ps-1": {
            "title": "Default surface",
            "description": "Marketing pages.",
            "source": "color.palette",
            "color_proportions": {
                "color.primary.1": 20,
                "color.neutral.1": 70
            },
            "context_overrides": [
                {
                    "surface": "email",
                    "note": "Lighter."
                }
            ],
            "dont_examples": [
                {
                    "label": "Muddy",
                    "description": "Primary above 40%."
                }
            ]
        }
    }
}
```

#### Semantic Layer

```json
{}
```

#### Relationship Layer

```json
{}
```

### Combination

- Key: `color.combination`
- Page: visual/color.combination.yml
- Provenance: `user_input`
- Reading instruction: The approved foreground/background pairs for this brand.

#### Precision Layer

```json
{}
```

#### Semantic Layer

```json
{}
```

#### Relationship Layer

```json
{
    "source": "color.palette",
    "approved_pairs": [
        {
            "pair_id": "p1",
            "background_ref": "color.primary.1",
            "foreground_ref": "color.neutral.1",
            "pair_type": "primary",
            "use_case": "Primary CTA"
        },
        {
            "pair_id": "p2",
            "background_ref": "color.neutral.1",
            "foreground_ref": "color.primary.1",
            "pair_type": "inverse",
            "use_case": "Body text on light surfaces"
        },
        {
            "pair_id": "p3",
            "background_ref": "color.primary.1",
            "foreground_ref": "color.accent.1",
            "pair_type": "expressive",
            "use_case": "Accent detail on dark surfaces only"
        }
    ],
    "governed_by": [
        {
            "decision": "One green, never two",
            "because": "Recognition compounds; a second green halves it.",
            "scope": "block"
        }
    ]
}
```

### Gradient

- Key: `color.gradient`
- Page: visual/color.gradient.yml
- Provenance: `user_input`
- Reading instruction: Derived gradients. Every stop must reference a color.palette token; gradients never introduce new primitives. gradient_usage lists the surfaces a gradient is approved for (applies_to) and prohibited in (excluded_from); a gradient absent from it is unrestricted.

#### Precision Layer

```json
{
    "gradients": {
        "grad-1": {
            "token_id": "grad-1",
            "name": "Canopy",
            "type": "linear",
            "angle": 135,
            "color_space": "sRGB",
            "stops": [
                {
                    "hex": "184F35",
                    "position": 0
                },
                {
                    "hex": "F4F1EA",
                    "position": 100
                }
            ]
        },
        "grad-2": {
            "token_id": "grad-2",
            "name": "",
            "type": "linear",
            "angle": null,
            "color_space": "sRGB",
            "stops": [
                {
                    "hex": "184F35"
                }
            ]
        }
    }
}
```

#### Semantic Layer

```json
{
    "gradients": {
        "grad-1": {
            "mood": [
                "natural",
                "deep",
                "calm"
            ],
            "midpoint_note": "Approx. midpoint color: #86A090 (sRGB interpolation). Use color_space: srgb for different midpoint behavior.",
            "prompt_fragment": "a deep forest-to-bone gradient",
            "negative_prompt": "neon, rainbow"
        }
    }
}
```

#### Relationship Layer

```json
{
    "source": "color.palette",
    "gradient_usage": {}
}
```

### Scales & Hues

- Key: `color.scales`
- Page: visual/color.scales.yml
- Provenance: `user_input`
- Reading instruction: Derived shade/tint ramps. Primitive scale tokens only; UI semantic aliases belong in a theme layer.

#### Precision Layer

```json
{
    "color_scale": {
        "scale-1": {
            "name": "Forest ramp",
            "palette_ref": "color.primary.1",
            "steps": {
                "100": "#E8F0EC",
                "500": "#184F35",
                "900": "#0A2117"
            }
        }
    }
}
```

#### Semantic Layer

```json
{}
```

#### Relationship Layer

```json
{
    "scale_usage_guidance": [
        {
            "band": "100-300",
            "usage": "backgrounds"
        }
    ]
}
```

### Photography Harmony

- Key: `color.photography`
- Page: visual/color.photography.yml
- Provenance: `user_input`

#### Precision Layer

```json
[]
```

#### Semantic Layer

```json
{
    "note": "Unregistered block type — must pass through untouched.",
    "arbitrary": {
        "nested": [
            "values",
            1,
            true
        ]
    }
}
```

#### Relationship Layer

```json
[]
```

### Logo Variants

- Key: `logo.variants`
- Page: visual/logo.variants.yml
- Provenance: `user_input`
- Reading instruction: The approved logo variants and when each applies. AI must never regenerate the logo — composite the Foundation asset instead.

#### Precision Layer

```json
{}
```

#### Semantic Layer

```json
{
    "variants": [
        {
            "variant_id": "logo.primary.1",
            "token_id": "logo.primary.1",
            "display_name": "Primary mark",
            "role": "primary",
            "color_mode": "light",
            "background": {
                "type": "light"
            },
            "usage": {
                "status": "approved",
                "note": "Default everywhere.",
                "ai_rule": "Never regenerate."
            }
        },
        {
            "variant_id": "logo.wordmark.1",
            "token_id": "logo.wordmark.1",
            "display_name": "Wordmark",
            "role": "wordmark",
            "color_mode": "dark",
            "background": [],
            "usage": {
                "status": "approved",
                "note": "Use where the mark alone lacks context."
            }
        }
    ]
}
```

#### Relationship Layer

```json
{
    "preview_container": {
        "height_px": 120
    },
    "ai_generation_note": "AI image generators cannot reproduce this logo. Generate without the logo; composite the Foundation file in post."
}
```

### Clearspace

- Key: `logo.clearspace`
- Page: visual/logo.clearspace.yml
- Provenance: `user_input`
- Reading instruction: The minimum exclusion zone(s) around the logo, each as a ratio of the logo/symbol size. Each is a floor — more space is fine, less is never permitted.

#### Precision Layer

```json
{}
```

#### Semantic Layer

```json
{
    "constraint_type": "minimum — more acceptable, less never permitted"
}
```

#### Relationship Layer

```json
{
    "clearspaces": [
        {
            "mode": "simple",
            "lockup_file": "logo.primary.1",
            "unit_file": "",
            "unit_dims": {
                "w": null,
                "h": null
            },
            "rule": {
                "basis": "logo_height",
                "multiplier": 0.5,
                "minimum": {
                    "digital_px": 12,
                    "print_mm": 4
                }
            },
            "note": "Default."
        },
        {
            "mode": "detail",
            "lockup_file": "",
            "unit_file": "mark.svg",
            "unit_dims": {
                "w": 24,
                "h": 24
            },
            "rule": {
                "basis": "symbol_dimensions",
                "multiplier": 1,
                "minimum": {
                    "digital_px": 12,
                    "print_mm": 4
                }
            },
            "note": ""
        },
        {
            "mode": "custom",
            "lockup_file": "",
            "unit_file": "",
            "unit_dims": {
                "w": null,
                "h": null
            },
            "measurement_box": {
                "insets_normalized": {
                    "top": 0.475,
                    "right": 0.95,
                    "bottom": 0.475,
                    "left": 0
                },
                "note": "The clearspace zone grows outward from this box, not from the artwork bounding box. Insets are fractions of the artwork's own width and height, so they hold at any rendered size. The box changes only where the zone starts — one unit is still rule.basis × rule.multiplier."
            },
            "permitted_overshoot": {
                "amount_normalized": {
                    "top": 0.475,
                    "right": 0.95,
                    "bottom": 0.475,
                    "left": 0
                },
                "rule": "Parts of the logo sit outside the measurement box by design, by up to amount_normalized on each side. They may occupy the clearspace zone and do not violate clearspace. No element outside the logo may enter the zone."
            },
            "rule": {
                "basis": "logo_height",
                "measured_from": "measurement_box",
                "multiplier": 1.5,
                "minimum": {
                    "digital_px": 12,
                    "print_mm": 4
                }
            },
            "note": ""
        }
    ]
}
```

### Minimum Size

- Key: `logo.minimum_size`
- Page: visual/logo.minimum_size.yml
- Provenance: `user_input`
- Reading instruction: The smallest size the logo may render per context. Below the lowest threshold the logo must not be used.

#### Precision Layer

```json
{
    "unit": "px",
    "breakpoints": [
        {
            "label": "Digital",
            "min_size": {
                "value": 24,
                "unit": "px"
            }
        },
        {
            "min_size": {
                "value": 16,
                "unit": "px"
            }
        }
    ]
}
```

#### Semantic Layer

```json
{
    "fallback": "If below all thresholds, the logo is not usable at this size."
}
```

#### Relationship Layer

```json
{}
```

### Logo Misuse

- Key: `logo.misuse`
- Page: visual/logo.misuse.yml
- Provenance: `user_input`
- Reading instruction: What may never be done to the logo. Each rule carries a machine_rule for automated checks and a human_note for explanation.

#### Precision Layer

```json
{}
```

#### Semantic Layer

```json
{}
```

#### Relationship Layer

```json
{
    "prohibited_modifications": [
        {
            "violation_type": "stretch",
            "display_label": "Stretching",
            "machine_rule": "aspect_ratio != 1",
            "human_note": "Never distort.",
            "constraint_type": "prohibited",
            "enabled": true
        },
        {
            "violation_type": "recolouring",
            "display_label": "Recolouring",
            "machine_rule": "fill != token",
            "human_note": "Use approved variants.",
            "constraint_type": "discouraged",
            "enabled": true
        }
    ]
}
```

### Logo Partnership

- Key: `logo.partnership`
- Page: visual/logo.partnership.yml
- Provenance: `user_input`
- Reading instruction: How our logo may lock up with a partner logo. Never merge, recolour, or let the partner mark exceed ours or enter its clearspace.

#### Precision Layer

```json
{}
```

#### Semantic Layer

```json
{
    "constraint_type": "co-branding lockup",
    "do_arrangements": [
        {
            "text": "Place our mark first in reading order."
        }
    ],
    "dont_arrangements": [
        "Never merge the two marks into one lockup."
    ]
}
```

#### Relationship Layer

```json
{
    "lockup": {
        "arrangement": "horizontal",
        "divider": {
            "style": "line"
        },
        "spacing_rule": {
            "basis": "logomark_height",
            "multiplier": 1
        },
        "clearspace": {
            "basis": "logomark_height",
            "multiplier": 1.5
        },
        "size_relationship": {
            "text": "Partner mark matches our logomark height, never exceeds it."
        }
    }
}
```

### Typeface

- Key: `type.typeface`
- Page: visual/type.typeface.yml
- Provenance: `user_input`
- Reading instruction: The typeface families (T1). Pairing is authoritative only via T5 hierarchy.

#### Precision Layer

```json
{
    "typefaces": {
        "type.display.1": {
            "$type": "fontFamily",
            "$value": "Geist",
            "$extensions": {
                "sameness": {
                    "face_id": "",
                    "font_value": "geist",
                    "weights_available": [
                        400,
                        500,
                        700
                    ],
                    "fallback_stack": [
                        "Helvetica Neue",
                        "Arial",
                        "sans-serif"
                    ],
                    "family_tokens": [
                        "type.display.1",
                        "type.headline.1"
                    ],
                    "semantic": {
                        "classification": "neo-grotesque sans-serif",
                        "mood_keywords": [
                            "precise",
                            "modern"
                        ],
                        "visual_traits": {
                            "aperture": "open",
                            "contrast": "low"
                        },
                        "style_reference_fonts": [
                            "Helvetica Neue",
                            "Inter"
                        ],
                        "prompt_fragments": {
                            "llm": "Write in a precise, modern register.",
                            "code_assistant": "font-family: Geist, 'Helvetica Neue', Arial, sans-serif;",
                            "image_generation": "clean Swiss grotesque lettering",
                            "image_generation_negative": "script, handwritten, serif"
                        }
                    }
                }
            }
        },
        "type.body.1": {
            "$type": "fontFamily",
            "$value": "Geist",
            "$extensions": {
                "sameness": {
                    "face_id": "",
                    "font_value": "geist",
                    "weights_available": [
                        400,
                        500
                    ],
                    "fallback_stack": [
                        "Helvetica Neue",
                        "Arial",
                        "sans-serif"
                    ],
                    "family_tokens": [],
                    "semantic": {
                        "classification": "neo-grotesque sans-serif",
                        "mood_keywords": [
                            "plain",
                            "legible"
                        ],
                        "visual_traits": {
                            "aperture": "open",
                            "contrast": "low"
                        },
                        "style_reference_fonts": [
                            "Inter",
                            "Helvetica Neue"
                        ],
                        "prompt_fragments": {
                            "code_assistant": "font-family: Geist, 'Helvetica Neue', Arial, sans-serif;"
                        }
                    }
                }
            }
        }
    }
}
```

#### Semantic Layer

```json
{}
```

#### Relationship Layer

```json
{}
```

### Type Scale

- Key: `type.scale`
- Page: visual/type.scale.yml
- Provenance: `user_input`
- Reading instruction: The type size ramp (T2) as DTCG dimension tokens with responsive values. Reference these token IDs; do not hardcode px.

#### Precision Layer

```json
{
    "scale": {
        "type.scale.xl": {
            "$type": "dimension",
            "$value": "48px",
            "$description": "Page titles",
            "$extensions": {
                "sameness": {
                    "responsive": {
                        "mobile": "32px",
                        "tablet": "40px",
                        "desktop": "48px"
                    },
                    "is_base": false
                }
            }
        },
        "type.scale.base": {
            "$type": "dimension",
            "$value": "16px",
            "$description": "Body",
            "$extensions": {
                "sameness": {
                    "responsive": {
                        "mobile": "16px",
                        "tablet": null,
                        "desktop": "16px"
                    },
                    "is_base": true
                }
            }
        }
    },
    "scale_config": {
        "mode": "modular",
        "base": 16,
        "ratio": "1.25"
    }
}
```

#### Semantic Layer

```json
{}
```

#### Relationship Layer

```json
{}
```

### Styles

- Key: `type.styles`
- Page: visual/type.styles.yml
- Provenance: `user_input`
- Reading instruction: Named type styles (T3). applies_to lists approved contexts and excluded_from the prohibited ones; unlisted contexts are undefined — ask before use.

#### Precision Layer

```json
{
    "styles": {
        "type.style.h1": {
            "$type": "typography",
            "$value": {
                "fontFamily": "Geist",
                "fontSize": "48px",
                "fontWeight": 700,
                "letterSpacing": "-0.96px",
                "lineHeight": 1.1
            },
            "$extensions": {
                "sameness": {
                    "name": "Heading 1",
                    "previous_ids": [],
                    "role": "display",
                    "text_case": "none",
                    "defaulted": [],
                    "letter_spacing_em": "-0.02em",
                    "applies_to": [
                        "website",
                        "presentation"
                    ],
                    "excluded_from": [
                        "email"
                    ],
                    "font_value": "geist",
                    "fallback_stack": [
                        "Helvetica Neue",
                        "Arial"
                    ],
                    "family_token": "type.display.1",
                    "typeface_ref": null,
                    "size_token": "type.scale.xl",
                    "unlinked_size_token": null,
                    "size_px": 48,
                    "mobile_px": 32,
                    "sample": "Brand context, executable."
                }
            }
        },
        "type.style.body": {
            "$type": "typography",
            "$value": {
                "fontFamily": "Geist",
                "fontSize": "16px",
                "fontWeight": 400,
                "letterSpacing": "0px",
                "lineHeight": 1.55
            },
            "$extensions": {
                "sameness": {
                    "name": "Body",
                    "previous_ids": [],
                    "role": "body",
                    "text_case": "none",
                    "defaulted": [],
                    "letter_spacing_em": null,
                    "applies_to": [
                        "website",
                        "email",
                        "presentation"
                    ],
                    "excluded_from": [],
                    "font_value": "geist",
                    "fallback_stack": [
                        "Helvetica Neue",
                        "Arial"
                    ],
                    "family_token": "type.body.1",
                    "typeface_ref": null,
                    "size_token": "type.scale.base",
                    "unlinked_size_token": null,
                    "size_px": 16,
                    "mobile_px": 16,
                    "sample": "Everything downstream references these token IDs."
                }
            }
        }
    }
}
```

#### Semantic Layer

```json
{}
```

#### Relationship Layer

```json
{}
```

### Guardrails

- Key: `type.guardrails`
- Page: visual/type.guardrails.yml
- Provenance: `user_input`
- Reading instruction: Typography rules (T4) an AI evaluates before applying type. priority is required|recommended|optional; enforcement is mechanical|semantic.

#### Precision Layer

```json
{}
```

#### Semantic Layer

```json
{}
```

#### Relationship Layer

```json
{
    "rules": [
        {
            "id": "g1",
            "enabled": true,
            "priority": "required",
            "enforcement": "mechanical",
            "title": "Never set body below 16px",
            "description": "Legibility floor."
        }
    ]
}
```

### Hierarchy

- Key: `type.hierarchy`
- Page: visual/type.hierarchy.yml
- Provenance: `user_input`
- Reading instruction: Curated hierarchy sets (T5) per context. The typefaces co-occurring here are the only authoritative pairings; do not infer new ones.

#### Precision Layer

```json
{
    "hierarchy": {
        "set-web": {
            "$type": "other",
            "$value": "Website stack",
            "$extensions": {
                "sameness": {
                    "contexts": [],
                    "ordered_stack": [
                        {
                            "position": 1,
                            "style_ref": "type.style.h1",
                            "style_name": "Heading 1"
                        },
                        {
                            "position": 2,
                            "style_ref": "type.style.body",
                            "style_name": "Body"
                        }
                    ],
                    "dont_examples": [
                        {
                            "label": "Skipped level",
                            "description": "H1 straight to body."
                        }
                    ],
                    "body": "type.style.body"
                }
            }
        }
    }
}
```

#### Semantic Layer

```json
{}
```

#### Relationship Layer

```json
{}
```

### Type Specimen

- Key: `type.specimen`
- Page: visual/type.specimen.yml
- Provenance: `user_input`
- Reading instruction: Featured typefaces for display (T6). Presentation only — the authoritative tokens live in type.typeface.

#### Precision Layer

```json
{
    "featured_tokens": [
        {
            "token_id": "type.display.1",
            "source_face_id": "",
            "typeface_ref": null,
            "family": "Geist",
            "label": "Display",
            "fallback_stack": [
                "Arial"
            ],
            "weights_available": [
                400,
                700
            ]
        }
    ]
}
```

#### Semantic Layer

```json
{
    "active_token_id": "type.display.1",
    "active_glyph": "Aa"
}
```

#### Relationship Layer

```json
{}
```

## Motion

### Motion Principles

- Key: `motion.principles`
- Page: motion/motion.principles.yml
- Provenance: `user_input`
- Reading instruction: The source motion block. descriptors/anti_descriptors guide generation; behavioral_constraints govern what motion may do.

#### Precision Layer

```json
{}
```

#### Semantic Layer

```json
{
    "philosophy": "Motion explains, it does not decorate.",
    "analogy": "A calm elevator.",
    "not_this": "A bouncing notification.",
    "descriptors": [
        "settled",
        "deliberate"
    ],
    "anti_descriptors": [
        "bouncy",
        "springy"
    ]
}
```

#### Relationship Layer

```json
{
    "behavioral_constraints": [
        {
            "priority": "required",
            "enforcement": "mechanical",
            "rule": "Never exceed 400ms",
            "description": "Longer reads as lag."
        }
    ]
}
```

### Foundation Motion Tokens

- Key: `motion.foundation`
- Page: motion/motion.foundation.yml
- Provenance: `user_input`
- Reading instruction: Reusable duration + easing primitives. Reference these token IDs; do not introduce raw durations or beziers elsewhere.

#### Precision Layer

```json
{
    "tokens": {
        "motion.standard.1": {
            "$type": "transition",
            "$value": {
                "duration": "300ms",
                "delay": "0ms",
                "timingFunction": [
                    0.4,
                    0,
                    0.2,
                    1
                ]
            },
            "$description": "",
            "$extensions": {
                "sameness.role": "standard",
                "sameness.css": "300ms cubic-bezier(0.4,0,0.2,1)"
            }
        },
        "motion.entrance.1": {
            "$type": "transition",
            "$value": {
                "duration": "240ms",
                "delay": "0ms",
                "timingFunction": [
                    0,
                    0,
                    0.2,
                    1
                ]
            },
            "$description": "Elements arriving.",
            "$extensions": {
                "sameness.role": "entrance",
                "sameness.css": "240ms cubic-bezier(0,0,0.2,1)"
            }
        }
    }
}
```

#### Semantic Layer

```json
{
    "token_usage": {
        "motion.standard.1": {
            "valid_in": [
                "toggles"
            ],
            "usage_note": "Ordinary state changes."
        },
        "motion.entrance.1": {
            "valid_in": [],
            "usage_note": ""
        }
    }
}
```

#### Relationship Layer

```json
{
    "source_blocks": [
        "motion.principles"
    ],
    "default_token": "motion.standard.1",
    "css_property_rules": [
        {
            "property": "transform",
            "allowed": true
        }
    ]
}
```

### Motion Safety Rules

- Key: `motion.safety.rules`
- Page: motion/motion.safety.rules.yml
- Provenance: `user_input`
- Reading instruction: Reduced-motion governance. Honour reduced_motion_rule; essential motion must keep an accessible alternative.

#### Precision Layer

```json
{}
```

#### Semantic Layer

```json
{}
```

#### Relationship Layer

```json
{
    "source_blocks": [
        "motion.principles",
        "motion.foundation"
    ],
    "wcag": "WCAG 2.3.3 - Animation from Interactions",
    "essential": [
        "Loading indicators"
    ],
    "decorative": [
        "Hover lifts",
        "Parallax"
    ],
    "reduced_motion_rule": "Replace all decorative motion with an instant state change."
}
```

### Motion Prompt Context

- Key: `motion.prompt_fragments`
- Page: motion/motion.prompt_fragments.yml
- Provenance: `user_input`
- Reading instruction: Prompt scaffolding for motion generation. Compose from principles + tokens + safety; keep an accessibility fallback.

#### Precision Layer

```json
{}
```

#### Semantic Layer

```json
{
    "sample_prompt": "Animate the launch with settled, deliberate motion under 400ms.",
    "output_mode": "prompt_writing_llm"
}
```

#### Relationship Layer

```json
{
    "source_blocks": [
        "motion.principles",
        "motion.foundation",
        "motion.safety.rules"
    ]
}
```

## Media DNA

### Imagery

#### Editorial photography

- ID: `img.editorial`
- Kind: `imagery`
- Reading instruction: When choosing among image styles for a target surface, prefer one whose relationship_layer.applies_to includes that surface. Resolve surface keys via vocabularies.surfaces.

##### Precision Layer

```json
[]
```

##### Semantic Layer

```json
{
    "subject": "Real people at work, mid-action, never posed to camera.",
    "composition": "Off-centre subject, generous negative space, eye level.",
    "lighting": "Available light, soft directional. No on-camera flash.",
    "palette": "Muted naturals that sit beside color.primary.1 without competing.",
    "post": "Minimal grade. No heavy contrast curves, no vignette.",
    "prompt_fragment": {
        "positive": "documentary editorial photograph, available light, natural muted tones, shallow depth of field, candid mid-action",
        "negative": "stock photo, staged smiling, direct eye contact, heavy vignette, HDR, oversaturated"
    }
}
```

##### Relationship Layer

```json
{
    "applies_to": [
        "website",
        "social_post",
        "presentation"
    ]
}
```

### Imagery Styles

#### Imagery

- ID: `is.imagery`
- Kind: `imagery_styles`
- Reading instruction: Curatorial imagery guide: named styles with example imagery, a description, mood, characteristics, and keywords. Each styles[].images[].url is a fetchable approved reference image for that style — use them to see the look, and as visual references when generating or selecting new imagery. To choose a style, match the target medium (styles[].medium) first, then prefer one whose applies_to includes the target surface, then match content against usage, description, mood, and keywords. Only styles with executable=true carry generation parameters, via the Image DNA block referenced by image_dna_ref. Styles with executable=false are descriptive only — never substitute a different style's Image DNA to generate them; if no matching style is executable, say so and ask instead of generating off-style.

##### Precision Layer

```json
[]
```

##### Semantic Layer

```json
{
    "styles": [
        {
            "id": "style-editorial",
            "display_order": 0,
            "name": "Editorial",
            "medium": "photography",
            "description": "How Acme shows people doing the work.",
            "usage": "Case studies, about pages, conference decks.",
            "applies_to": [
                "website",
                "presentation"
            ],
            "images": [
                {
                    "url": "assets/imagery/editorial-01.jpg",
                    "asset_ref": null,
                    "caption": "Approved reference — note the off-centre framing."
                }
            ],
            "mood": [
                "candid",
                "considered"
            ],
            "characteristics": [
                "available light",
                "muted palette"
            ],
            "keywords": [
                "documentary",
                "workplace"
            ],
            "image_dna_ref": "img.editorial",
            "executable": true
        },
        {
            "id": "style-diagram",
            "display_order": 1,
            "name": "System diagrams",
            "medium": "illustration",
            "description": "Flat structural diagrams for explaining the model.",
            "usage": "Documentation and technical posts.",
            "applies_to": [
                "website"
            ],
            "images": [
                {
                    "url": "assets/imagery/diagram-01.svg",
                    "asset_ref": null,
                    "caption": "Two-colour, no gradients, labelled nodes."
                }
            ],
            "mood": [
                "precise",
                "plain"
            ],
            "characteristics": [
                "flat",
                "two-colour"
            ],
            "keywords": [
                "diagram",
                "architecture"
            ],
            "image_dna_ref": null,
            "executable": false
        }
    ]
}
```

##### Relationship Layer

```json
{
    "applies_to": [
        "website",
        "presentation"
    ]
}
```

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

1. Choose the matching media block; this brand defines imagery, curatorial image style selection.
2. Match the target surface against relationship_layer.applies_to.
3. For imagery styles, match medium first, then usage, mood, characteristics, and keywords.
4. Use referenced DNA blocks for executable generation parameters when a style points to one.
5. No blocks exist for video, audio — do not invent guidance for those media.

---

*Generated with brand.md — https://github.com/Sameness-Design/brand.md*
