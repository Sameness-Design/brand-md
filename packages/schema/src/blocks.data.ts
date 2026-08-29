// Generated from the Sameness platform `config/blocks.php` — the single source
// of truth for block types. Tiptap-specific keys (`node_type`, `enrichment`)
// are dropped: they describe the platform editor, not the standard.
//
// `is_source` marks a block nothing else derives from — the root of a
// dependency chain. `upstream` names the blocks a block derives from, and
// `foundation` the Foundation sections it copies tokens from directly.

export type BlockCategory = 'system' | 'reference' | 'media' | 'utility';

export interface BlockDefinition {
  category: BlockCategory;
  label: string;
  is_source: boolean;
  upstream: string[];
  foundation: string[];
  guide_affinity: string[];
}

export const BLOCK_REGISTRY: Record<string, BlockDefinition> = {
    "color.palette": {
        "category": "system",
        "label": "Color Palette",
        "is_source": true,
        "upstream": [],
        "foundation": [],
        "guide_affinity": [
            "visual"
        ]
    },
    "color.proportion": {
        "category": "system",
        "label": "Proportion",
        "is_source": false,
        "upstream": [
            "color.palette"
        ],
        "foundation": [],
        "guide_affinity": [
            "visual"
        ]
    },
    "color.combination": {
        "category": "system",
        "label": "Combination",
        "is_source": false,
        "upstream": [
            "color.palette"
        ],
        "foundation": [],
        "guide_affinity": [
            "visual"
        ]
    },
    "color.gradient": {
        "category": "system",
        "label": "Gradient",
        "is_source": false,
        "upstream": [
            "color.palette"
        ],
        "foundation": [],
        "guide_affinity": [
            "visual"
        ]
    },
    "color.scales": {
        "category": "system",
        "label": "Scales & Hues",
        "is_source": false,
        "upstream": [
            "color.palette"
        ],
        "foundation": [],
        "guide_affinity": [
            "visual"
        ]
    },
    "color.photography": {
        "category": "system",
        "label": "Photography Harmony",
        "is_source": false,
        "upstream": [
            "color.palette"
        ],
        "foundation": [],
        "guide_affinity": [
            "visual"
        ]
    },
    "logo.variants": {
        "category": "system",
        "label": "Logo Variants",
        "is_source": true,
        "upstream": [],
        "foundation": [],
        "guide_affinity": [
            "visual"
        ]
    },
    "logo.clearspace": {
        "category": "system",
        "label": "Clearspace",
        "is_source": false,
        "upstream": [
            "logo.variants"
        ],
        "foundation": [],
        "guide_affinity": [
            "visual"
        ]
    },
    "logo.minimum_size": {
        "category": "system",
        "label": "Minimum Size",
        "is_source": false,
        "upstream": [
            "logo.variants"
        ],
        "foundation": [],
        "guide_affinity": [
            "visual"
        ]
    },
    "logo.misuse": {
        "category": "system",
        "label": "Logo Misuse",
        "is_source": false,
        "upstream": [
            "logo.variants"
        ],
        "foundation": [],
        "guide_affinity": [
            "visual"
        ]
    },
    "logo.partnership": {
        "category": "system",
        "label": "Logo Partnership",
        "is_source": false,
        "upstream": [
            "logo.variants"
        ],
        "foundation": [],
        "guide_affinity": [
            "visual"
        ]
    },
    "type.typeface": {
        "category": "system",
        "label": "Typeface",
        "is_source": true,
        "upstream": [],
        "foundation": [
            "types"
        ],
        "guide_affinity": [
            "visual"
        ]
    },
    "type.scale": {
        "category": "system",
        "label": "Type Scale",
        "is_source": false,
        "upstream": [
            "type.typeface"
        ],
        "foundation": [],
        "guide_affinity": [
            "visual"
        ]
    },
    "type.styles": {
        "category": "system",
        "label": "Styles",
        "is_source": false,
        "upstream": [
            "type.typeface",
            "type.scale"
        ],
        "foundation": [
            "types"
        ],
        "guide_affinity": [
            "visual"
        ]
    },
    "type.guardrails": {
        "category": "system",
        "label": "Guardrails",
        "is_source": false,
        "upstream": [
            "type.typeface",
            "type.scale",
            "type.styles"
        ],
        "foundation": [],
        "guide_affinity": [
            "visual"
        ]
    },
    "type.hierarchy": {
        "category": "system",
        "label": "Hierarchy",
        "is_source": false,
        "upstream": [
            "type.styles"
        ],
        "foundation": [],
        "guide_affinity": [
            "visual"
        ]
    },
    "type.specimen": {
        "category": "system",
        "label": "Type Specimen",
        "is_source": false,
        "upstream": [
            "type.typeface",
            "type.scale",
            "type.styles",
            "type.hierarchy"
        ],
        "foundation": [],
        "guide_affinity": [
            "visual"
        ]
    },
    "voice.identity": {
        "category": "system",
        "label": "Voice Identity",
        "is_source": true,
        "upstream": [],
        "foundation": [],
        "guide_affinity": [
            "verbal"
        ]
    },
    "voice.dimensions": {
        "category": "system",
        "label": "Voice Dimensions",
        "is_source": false,
        "upstream": [
            "voice.identity"
        ],
        "foundation": [],
        "guide_affinity": [
            "verbal"
        ]
    },
    "tone.modulation": {
        "category": "system",
        "label": "Tone Modulation",
        "is_source": false,
        "upstream": [
            "voice.identity",
            "voice.dimensions"
        ],
        "foundation": [],
        "guide_affinity": [
            "verbal"
        ]
    },
    "tone.samples": {
        "category": "system",
        "label": "Tone Samples",
        "is_source": false,
        "upstream": [
            "voice.identity",
            "voice.dimensions",
            "tone.modulation"
        ],
        "foundation": [],
        "guide_affinity": [
            "verbal"
        ]
    },
    "voice.audience": {
        "category": "system",
        "label": "Audience",
        "is_source": false,
        "upstream": [
            "voice.identity"
        ],
        "foundation": [],
        "guide_affinity": [
            "verbal"
        ]
    },
    "motion.principles": {
        "category": "system",
        "label": "Motion Principles",
        "is_source": true,
        "upstream": [],
        "foundation": [],
        "guide_affinity": [
            "motion"
        ]
    },
    "motion.foundation": {
        "category": "system",
        "label": "Foundation Motion Tokens",
        "is_source": false,
        "upstream": [
            "motion.principles"
        ],
        "foundation": [],
        "guide_affinity": [
            "motion"
        ]
    },
    "motion.safety.rules": {
        "category": "system",
        "label": "Motion Safety Rules",
        "is_source": false,
        "upstream": [
            "motion.principles",
            "motion.foundation"
        ],
        "foundation": [],
        "guide_affinity": [
            "motion"
        ]
    },
    "motion.prompt_fragments": {
        "category": "system",
        "label": "Motion Prompt Context",
        "is_source": false,
        "upstream": [
            "motion.principles",
            "motion.foundation",
            "motion.safety.rules"
        ],
        "foundation": [],
        "guide_affinity": [
            "motion"
        ]
    },
    "identity.essence": {
        "category": "system",
        "label": "Essence",
        "is_source": true,
        "upstream": [],
        "foundation": [],
        "guide_affinity": [
            "identity"
        ]
    },
    "identity.purpose_values": {
        "category": "system",
        "label": "Purpose & Values",
        "is_source": false,
        "upstream": [
            "identity.essence"
        ],
        "foundation": [],
        "guide_affinity": [
            "identity"
        ]
    },
    "identity.positioning": {
        "category": "system",
        "label": "Positioning",
        "is_source": false,
        "upstream": [
            "identity.essence"
        ],
        "foundation": [],
        "guide_affinity": [
            "identity"
        ]
    },
    "identity.personality": {
        "category": "system",
        "label": "Personality",
        "is_source": false,
        "upstream": [
            "identity.essence"
        ],
        "foundation": [],
        "guide_affinity": [
            "identity"
        ]
    },
    "identity.decisions": {
        "category": "system",
        "label": "Identity Decisions",
        "is_source": false,
        "upstream": [
            "identity.essence"
        ],
        "foundation": [],
        "guide_affinity": [
            "identity"
        ]
    },
    "image.dna": {
        "category": "reference",
        "label": "Image DNA",
        "is_source": false,
        "upstream": [
            "color.palette"
        ],
        "foundation": [],
        "guide_affinity": [
            "visual"
        ]
    },
    "video.dna": {
        "category": "reference",
        "label": "Video DNA",
        "is_source": false,
        "upstream": [
            "color.palette"
        ],
        "foundation": [],
        "guide_affinity": [
            "visual",
            "motion"
        ]
    },
    "audio.dna": {
        "category": "reference",
        "label": "Audio DNA",
        "is_source": false,
        "upstream": [],
        "foundation": [],
        "guide_affinity": [
            "motion",
            "verbal"
        ]
    },
    "motion.reference": {
        "category": "reference",
        "label": "Motion Reference",
        "is_source": false,
        "upstream": [
            "motion.foundation"
        ],
        "foundation": [],
        "guide_affinity": [
            "motion"
        ]
    },
    "application.artifact": {
        "category": "reference",
        "label": "Application",
        "is_source": false,
        "upstream": [
            "color.palette",
            "type.typeface",
            "logo.variants"
        ],
        "foundation": [],
        "guide_affinity": [
            "application"
        ]
    },
    "asset.download": {
        "category": "media",
        "label": "Asset Download",
        "is_source": false,
        "upstream": [],
        "foundation": [],
        "guide_affinity": []
    },
    "columns": {
        "category": "utility",
        "label": "Columns",
        "is_source": false,
        "upstream": [],
        "foundation": [],
        "guide_affinity": []
    },
    "masonry.grid": {
        "category": "utility",
        "label": "Masonry Grid",
        "is_source": false,
        "upstream": [],
        "foundation": [],
        "guide_affinity": []
    },
    "toggle.image": {
        "category": "utility",
        "label": "Toggle Image",
        "is_source": false,
        "upstream": [],
        "foundation": [],
        "guide_affinity": []
    },
    "do_dont.cards": {
        "category": "utility",
        "label": "Do / Don't Cards",
        "is_source": false,
        "upstream": [],
        "foundation": [],
        "guide_affinity": []
    }
};
