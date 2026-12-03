# Forge Labs

`@tylertech/forge-labs`: experimental Forge components for teams on `@tylertech/forge` 3.x. Lab is **never stable**, and any release may break. The tier rules (lab vs. stable vs. `next`, graduation) live on the Confluence page "Forge release tiers: stable, lab and next".

## Lab contract

- Lab holds new, additive features. Breaking changes to stable APIs go to the `next` branch.
- A lab component keeps its `forge-*` tag when it graduates to `@tylertech/forge`, so consumers change an import, not markup. Lab must not define a tag core already defines unless it is the intended replacement.
- Every lab component is labelled experimental wherever it appears: Storybook (`Lab/` title, `tags: ['experimental']`, the 🧪 banner in its MDX), the docs site, `forge-mcp` and the plugin skills.

## Reaching into forge

Import from a forge component or core subpath such as `@tylertech/forge/calendar` or `@tylertech/forge/core`, never the root `@tylertech/forge` barrel: forge declares no `sideEffects`, so the root barrel puts all of forge in a consumer's bundle (about 190 KB gzip more for the picker). ESLint enforces this for shipped source, and type-only imports are allowed. forge's built `core` entry exports nothing at runtime even though its types do, so core utilities come from `@tylertech/forge/internal`. The lab build runs `scripts/check-forge-imports.js`, which fails when a built import has no runtime export in built forge, because the unit tests alias forge to its sources and cannot see that. Internals that lab needs come from `@tylertech/forge/internal` (`packages/forge/src/lib/internal/index.ts`). That entry is for first-party packages only. Lab peers on `@tylertech/forge` with `^`, so its exports stay stable within a forge major: changing or removing one is a breaking change that ships on `next`. Add an export there only when lab needs a forge internal **unchanged**.

When lab needs a forge internal to **behave differently**, fork it into lab instead of changing core: 3.x core changes stay conservative. `src/lib/core/mask/` is that kind of fork. It is the letter-guide mask stack from #1181, and it replaces core's `core/mask` when the date-time components graduate (re-verify `forge-time-picker` then).

SCSS reaches tokens through `@tylertech/forge-tokens/sass/*` and forge styles through `@tylertech/forge/sass/*`, never relative paths into forge.

## Tests

- **BDD**: behaviour is specified in Gherkin `*.feature` files next to the component, bound by `*.feature.test.ts` through `@amiceli/vitest-cucumber/browser` (pinned to 7.x, the last line that supports Vitest 4). Write the scenario first and watch it go **red**, then fix. Scenarios use the user's vocabulary so UX and PM can read and write them.
- vitest-cucumber runs each step as its own test. `vitest.setup.ts` holds cleanup until a scenario's last step, so state built in `Given` survives to `Then`. Plain `*.test.ts` files clean up after every test as usual.
- The browser time zone is pinned per Vitest instance: every test runs in `America/Los_Angeles`, and feature files run again in `Asia/Tokyo`. CI runs in UTC, where date-only parsing bugs hide. Pick dates in scenarios that would land on the wrong day on either side of UTC.

## Releases

Lab is versioned `0.<core major>.x` (0.3.x pairs with forge 3.x). Lab changesets are `patch`. A `minor` would mean "pairs with forge 4", and `pnpm lint` fails on one (`scripts/check-changesets.js`). The peer on `@tylertech/forge` is `workspace:^`, so publishing pins it to the forge version released alongside.

**Syncing `main` into `next`:** the sync carries lab at `0.3.x`, which would pair with forge 4. Whoever merges it adds a lab changeset with `FORGE_LABS_CORE_MAJOR_TRANSITION=true` set for `pnpm lint`, and bumps lab to `0.4.0`.

## Storybook and dev pages

Lab's stories (`packages/forge/src/stories/labs/`) and dev pages live in forge's Storybook and dev app. They resolve `@tylertech/forge-labs` to lab's built `esm/` through `packages/forge/plugins/vite/forge-labs-aliases.ts`, so those turbo tasks depend on `@tylertech/forge-labs#build`.
