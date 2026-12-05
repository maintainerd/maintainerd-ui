# Releasing @maintainerd/maintainerd-ui

`@maintainerd/maintainerd-ui` is published to the public npm registry under the
`@maintainerd` scope by `.github/workflows/release.yml`. Nobody publishes from a
laptop.

## Publish a version

1. Bump `version` in `package.json` (and `package-lock.json`) and add the
   entry to `CHANGELOG.md`, in a reviewed pull request.
2. After it merges, tag that commit and push the tag:
   ```sh
   git tag v0.2.0
   git push origin v0.2.0
   ```
3. The workflow checks that the tag equals `v` + `package.json` version, then
   runs `npm ci`, the type-check, the tests and the build, and publishes with
   `npm publish --provenance --access public`. Provenance links the package
   on npm to this repository and workflow run.

One-time setup (repository owner): the `@maintainerd` npm organisation exists,
and an npm automation token with publish rights is stored as the `NPM_TOKEN`
repository secret.

## Versioning

Semantic versioning, applied to the whole public surface: the exports in
`src/index.ts` and `src/form/index.ts`, the `--md-*` variable contract
(`tests/fixtures/md-variable-contract.txt`), the token names in
`src/styles/tokens/` and the `data-slot`/`data-md-*` attributes the brand layer
targets.

- **Patch**: fixes that keep every name and prop, such as a colour value that
  fails contrast or a broken state.
- **Minor**: additions, such as a component, prop, token or `--md-*` name.
  A deprecated name keeps working for at least one minor version.
- **Major**: removals or renames of any of the above, or a peer dependency
  range change. While the version is `0.x`, a minor bump may break; say so in
  the changelog.

## Upgrading a consumer

```sh
npm install @maintainerd/maintainerd-ui@^0.2.0
```

Then read the changelog entries between the two versions, run the app's
type-check, tests and build, and check the screens the changelog names. The
stylesheet is imported once, after Tailwind:

```css
@import "tailwindcss";
@import "@maintainerd/maintainerd-ui/styles.css";
```
