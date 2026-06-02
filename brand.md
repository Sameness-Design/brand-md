---
brand: brand.md
brand_id: brand-md-standard
version: 0.1.0
format: brand.md
role: AI-executable brand identity for the brand.md standard repository
canonical_source: ./spec/brand-md.md
---

# brand.md

`brand.md` is the open standard for AI-executable brand identity.

## Identity

### Positioning

- One-line position: `brand.md` is the identity context file for AI-native brand work.
- We are: a portable standard for turning brand guidance into executable AI context.
- We are not: a static PDF, scraped style summary, prompt collection, or replacement for a design system.

### Purpose

Make brand identity portable, reviewable, and usable by AI tools without asking those tools to reverse engineer the brand from surface outputs.

### Values

- Clarity: rules should be readable by humans and usable by machines.
- Control: the brand team remains the source of truth.
- Portability: brand context should travel into any repo, workflow, model, or tool.
- Legitimacy: official brand intelligence should come from the brand, not from scraped public surfaces.

## Voice

### Voice Identity

- Analogy: a senior brand systems partner explaining the rule and the reason.
- Traits: precise, grounded, useful, direct, AI-literate.
- Not this: hype-heavy, vague, decorative, or generic AI best practice.

### Behavioral Rules

- Explain what the file does before explaining the theory.
- Use concrete examples whenever a concept could feel abstract.
- Distinguish identity guidance from UI implementation guidance.
- Prefer "execute, not just reference" when explaining the value of the Semantic Layer.
- Avoid implying that a scraped website can fully define a brand.

## Visual And Structural Guidance

`brand.md` examples and docs should feel like infrastructure, not marketing collateral.

- Use tables for comparisons and schema-like relationships.
- Use compact Markdown sections with stable headings.
- Show examples that AI tools can copy into context.
- Keep fictional examples clearly labeled as illustrative.

## AI Execution Rules

- Treat `spec/brand-md.md` as the canonical specification.
- Treat `SEMANTIC-LAYER.md` as the explanation of why this standard differs from ordinary Markdown brand docs.
- Treat `COMPARISON.md` as the context stack explainer.
- Do not present fictional example files as official brand guidance.
- When asked to generate a new `brand.md`, ask for source brand strategy, voice, visual, and governance inputs instead of reverse engineering from a website alone.

