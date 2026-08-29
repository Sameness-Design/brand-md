# Releasing brand.md

This repository publishes three npm packages from one versioned contract:

1. `@sameness/brand-context-schema`
2. `@sameness/brand-context-core`
3. `brand-context`

Publish them in that order because each later package depends on the earlier one.

## Release requirements

- All package versions and internal dependency versions match the intended release.
- `spec/CHANGELOG.md` records source-format, export-contract, and package changes separately.
- The public test suite, build, typecheck, and golden checks pass.
- The authorised parity suite passes against the current Sameness platform checkout.
- Every package dry run contains its README, licence, declarations, JavaScript output, and only the intended templates.
- The repository contains no credentials, private customer data, private company context, or proprietary platform source.

## Verification

```bash
npm ci
npm run build
npm test
npm run typecheck
node packages/cli/dist/index.js --version
node packages/cli/dist/index.js check --cwd examples/acme
node packages/cli/dist/index.js check --cwd examples/minimal
SAMENESS_PATH=/path/to/sameness-saas npm run test:parity
npm pack --dry-run --workspaces --json
```

## Publication

After the release commit is reviewed and merged:

1. Publish the schema package with public access.
2. Publish the core package with public access.
3. Publish the CLI package.
4. Verify installation in an empty directory with `npx brand-context --version` and a minimal `init`, `build`, and `check` cycle.
5. Tag the exact commit as `v1.0.0`.
6. Publish a GitHub release whose notes explain the user-visible contract, known gaps, and upgrade boundary.

Do not publish packages or create the public release from an unreviewed working tree.
