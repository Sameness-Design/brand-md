# brand-context

The command-line toolkit for [`brand.md`](https://github.com/Sameness-Design/brand.md), the open specification for executable brand context.

## Quick start

```bash
npx brand-context init
npx brand-context build
```

This creates an authored `brand/` source tree and compiles:

- `dist/brand.md` for AI tools and people
- `dist/design-tokens.json` for build pipelines

## Commands

```bash
brand-context init
brand-context init --full
brand-context validate
brand-context validate --strict
brand-context build
brand-context build --scope identity,voice
brand-context check
brand-context --version
```

Read the [specification, examples, and contribution guide](https://github.com/Sameness-Design/brand.md) in the main repository.
