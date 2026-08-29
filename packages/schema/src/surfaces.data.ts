// Generated from the Sameness platform `config/surfaces.php`. The canonical
// surface vocabulary: the keys a media style targets via
// `relationship_layer.applies_to`, plus exact deliverable specs so a consumer
// never guesses an output size.

export interface SurfaceDeliverable {
  key: string;
  label: string;
  width_px: number;
  height_px: number;
  aspect_ratio: string;
  safe_zones?: Record<string, number>;
  notes?: string[];
}

export interface SurfaceSpec {
  deliverables?: SurfaceDeliverable[];
  slide_anatomy?: Record<string, unknown>;
  notes?: string[];
}

export interface SurfaceDefault {
  key: string;
  label: string;
  hint: string;
  media: string[];
}

export interface SurfaceConfig {
  defaults: SurfaceDefault[];
  aliases: Record<string, string>;
  specs: Record<string, SurfaceSpec>;
}

export const SURFACE_CONFIG: SurfaceConfig = {
    "defaults": [
        {
            "key": "website",
            "label": "Website",
            "hint": "Marketing site — landing pages, heroes, content, backgrounds",
            "media": [
                "image",
                "video"
            ]
        },
        {
            "key": "digital_product",
            "label": "Digital product",
            "hint": "In-product UI, onboarding, empty states, product imagery and sounds",
            "media": [
                "image",
                "video",
                "audio"
            ]
        },
        {
            "key": "email",
            "label": "Email",
            "hint": "Newsletters, lifecycle and campaign emails",
            "media": [
                "image",
                "video"
            ]
        },
        {
            "key": "social_post",
            "label": "Social post",
            "hint": "Feed posts — square or landscape",
            "media": [
                "image",
                "video",
                "audio"
            ]
        },
        {
            "key": "social_story",
            "label": "Stories & reels",
            "hint": "Vertical short-form — stories, reels and shorts",
            "media": [
                "image",
                "video",
                "audio"
            ]
        },
        {
            "key": "digital_ad",
            "label": "Digital ads",
            "hint": "Paid display, paid social and video or audio ads",
            "media": [
                "image",
                "video",
                "audio"
            ]
        },
        {
            "key": "ooh",
            "label": "Out of home",
            "hint": "Billboards, transit, signage and event spaces",
            "media": [
                "image",
                "video"
            ]
        },
        {
            "key": "video_content",
            "label": "Film & video",
            "hint": "Explainers, brand films and long-form video — and their soundtrack",
            "media": [
                "video",
                "audio"
            ]
        },
        {
            "key": "podcast",
            "label": "Podcast",
            "hint": "Podcast intros, beds and episode audio",
            "media": [
                "audio"
            ]
        },
        {
            "key": "thumbnail",
            "label": "Thumbnail / cover",
            "hint": "Video thumbnails, content cards and link previews",
            "media": [
                "image",
                "video"
            ]
        },
        {
            "key": "presentation",
            "label": "Presentation",
            "hint": "Decks, pitches and keynote slides",
            "media": [
                "image",
                "video"
            ]
        },
        {
            "key": "print",
            "label": "Print",
            "hint": "Printed collateral — brochures, posters and stationery",
            "media": [
                "image"
            ]
        },
        {
            "key": "physical_product",
            "label": "Physical product",
            "hint": "Packaging, labels, apparel, merch and hardware",
            "media": [
                "image"
            ]
        },
        {
            "key": "sonic_logo",
            "label": "Sonic logo / sting",
            "hint": "Brand mnemonic — intro/outro stings and audio signature",
            "media": [
                "audio"
            ]
        }
    ],
    "aliases": {
        "hero_banner": "website",
        "product_ui": "digital_product"
    },
    "specs": {
        "social_post": {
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
        },
        "social_story": {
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
        },
        "digital_ad": {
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
        },
        "presentation": {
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
        },
        "thumbnail": {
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
    }
};
