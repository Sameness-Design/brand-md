# Contributing

```bash
npm install
npm run build
npm test
```

Node 20 or newer. No global tooling to install.

## Layout

```
packages/schema   block registry, vocabularies, source schemas — one dependency
packages/core     normalize → assemble → lint → render
packages/cli      init, validate, build, check
spec/             the standard (CC BY 4.0)
examples/         built and committed; tests fail if they drift
tests/parity/     differential suite against the reference implementation
```

## The rule that matters

**Output parity with the reference implementation is the product.**

If a change alters the bytes of `brand.md` or `design-tokens.json`, it needs a
matching change on the Sameness platform, or it is a bug — even when it is an
improvement. A file that is better but different breaks the one promise this
project makes.

Run the parity suite before proposing a renderer or normalizer change:

```bash
SAMENESS_PATH=/path/to/sameness-saas npm run test:parity
```

Without a platform checkout it skips, and the committed golden files in
`examples/` are your net. Rebuild them with:

```bash
node packages/cli/dist/index.js build --cwd examples/acme
node packages/cli/dist/index.js build --cwd examples/minimal
```

Commit the result and explain the diff in the PR. An unexplained diff in a
golden file is the thing reviewers should stop on.

## Adding a block type

1. It has to exist in the platform's `config/blocks.php` first. This repository
   tracks that registry; it does not fork it.
2. Regenerate `packages/schema/src/blocks.data.ts` from it.
3. Write the normalizer in `packages/core/src/normalizer/`.
4. Add a fixture to `tests/parity/fixtures/blocks.json`, including malformed
   members — empty ids, missing refs, wrong types. The edges are where two
   implementations drift.
5. Run the parity suite.

## PHP semantics

The reference is PHP and its coercion rules reach the output. `(object) []`
serialises as `{}`; an `array_filter()` that removes every key serialises as
`[]`. `packages/core/src/php.ts` keeps the two apart, and the tests assert on
serialised JSON rather than object equality so the difference cannot pass
unnoticed.

Use those helpers rather than reaching for the idiomatic TypeScript. Several of
them look wrong in isolation — `slug('')` returns `'channel'` — and are load
bearing. Where that is true, the comment says so.

## Style

Match the surrounding code. Comments explain why, not what; the code already
says what. If a piece of behaviour looks like a bug and is deliberate, say so at
the point it happens, because the next person will otherwise fix it.
