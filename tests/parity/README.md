# Parity

The claim that an open build produces the same file the Sameness platform
exports is a claim, not a fact, unless something checks it. This does.

`normalizer-parity.test.ts` runs the platform's own PHP normalizer and the
TypeScript implementation over identical fixtures and requires the serialised
JSON to match byte for byte, across all 31 block types plus one unregistered
type that must pass through untouched.

Comparison is on serialised JSON rather than deep object equality on purpose:
`{}` and `[]` satisfy a deep-equality check and are very much not the same thing
to a consumer.

## Running it

Needs a checkout of the platform with its Composer dependencies installed, plus
a PHP binary. It skips cleanly without them, so an outside contributor is never
blocked by a repository they cannot see.

```bash
SAMENESS_PATH=/path/to/sameness-saas npm run test:parity
```

The PHP side bootstraps the local Laravel application because the normalizer
uses the platform's canonical surface and vocabulary configuration. It does not
read or write customer data.

## Fixtures

`fixtures/blocks.json` holds one payload per block type. They deliberately
include malformed members — empty ids, half-filled pairs, a non-object where an
object belongs, an unparseable hex — because the edges are where two
implementations drift, and the middle is where they agree by accident.

Do not "clean up" the fixtures. The broken entries are the test. Use
`examples/acme` when you want a well-formed brand.
