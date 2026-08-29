# brand.md repository instructions

This public repository contains the `brand.md` specification and its TypeScript reference toolkit.

## Required context

Before substantive work:

1. Read `README.md`, `spec/brand-md.md`, and `spec/CHANGELOG.md`.
2. Read `CONTRIBUTING.md` before changing code, schemas, generated output, or fixtures.
3. Treat the source-format version, export-contract version, package version, and Sameness platform release state as separate facts.
4. Do not infer current Sameness SaaS capabilities from this repository. Verify product claims against an authorised current source.

## Compatibility rules

- `brand.md` and `design-tokens.json` are generated from the same normalized graph.
- Changes to normalized or rendered output require updated golden files and an explicit compatibility explanation.
- The optional parity suite compares this implementation with a local Sameness platform checkout. It must skip cleanly when that private checkout is unavailable.
- Do not add fields to the public contract only because the platform contains them; document and version intentional contract changes.
- Keep examples fictional unless the brand owner has explicitly approved public use.

## Verification

For code or contract changes, run:

```bash
npm run build
npm test
```

When an authorised Sameness platform checkout is available, also run:

```bash
SAMENESS_PATH=/path/to/sameness-saas npm run test:parity
```

Never add credentials, private customer data, internal company context, or proprietary platform source to this public repository.
