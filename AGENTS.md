# Agent Instructions — Veyra Design System

## Project mission
Build and maintain **Veyra UI**, a framework-agnostic UI design system with multiple independently publishable visual themes. The repository is a pnpm Monorepo. The official website is **Veyra Design System**, a Vue 3 + TypeScript + Vite application. npm scope: `@veyra-ui`; current version: `0.3.0`. Repositories: primary Yunxiao Codeup `veyraui` in the Beijing Region organization (remote `codeup`, `veyraxplus@veyraxplus-cn-beijing.devops.aliyuncs.com:codeup/veyraui.git`, default branch `main`, test branch `develop`); GitHub mirror `weicheng333/veyra-ui` (remote `origin`) is kept in sync for public pushes.

## Task routing and reuse

Before editing, open the matching standards and real usage examples in the [task and capability routes](docs/guides/AGENT_ROUTING.md). Identify the existing implementation, applicable constraint and observable acceptance check. Inspect available wrappers and installed APIs before adding dependencies or duplicating behavior. On changes to dependencies, wrappers or standards, update the affected route and run `pnpm check:agent-routes`. Review the actual diff and correct violations before reporting completion.

## Current product scope (V1)
1. A public official landing page at `/` with a full-screen, SpaceX-inspired presentation and an **Explore** entry.
2. An internal library overview at `/explore` explaining product positioning and core capabilities.
3. An official website with a theme catalog at `/themes`.
4. Theme details, Native CSS and Element Plus quick start, and one categorized component gallery with reusable examples and code.
5. Platform usage guidance (CSS/Web, Vue, React, Figma, SwiftUI, Android Compose; clearly distinguish implemented adapters from guidance/planned adapters).
6. Third-party component-library integration guidance and a working Element Plus adapter demonstration.
7. A project roadmap and handoff context so a future coding agent can continue the work.

## Explicitly deferred
Do not implement or add detailed documentation for the previously discussed topics:
- Workflow for creating entirely new visual styles from reference images.
- Historical image-to-code reconstruction diary.
These are deferred for a later discussion. Do not silently reintroduce them into V1 navigation or roadmap scope.

## Design System and UI Kit work

Read [UI Kit Showcase v2.0](docs/design-system/UI_KIT_SHOWCASE.md) before creating or changing any UI Kit, Foundation, material, interaction capability, component, block, adapter, or theme. Universal asset taxonomy follows `ui-theme-classification` (6 categories: `foundations`, `materials`, `interaction-motion`, `components`, `layouts-blocks`, `page-templates`). Follow the [implementation sequence](docs/design-system/UI_KIT_IMPLEMENTATION.md#新增与修改物料的执行顺序) and [verification checklist](docs/design-system/UI_KIT_IMPLEMENTATION.md#验证清单). For Flat Glass, also read the [theme specification](docs/themes/flat-glass/THEME_SPEC.md) and its material and composition guides.

- **Shared capabilities & bundling**: Read [Shared Design Capabilities](docs/design-system/SHARED_CAPABILITIES.md). Maintain reusable cross-theme interaction/motion/lighting engines once in internal `packages/shared-capabilities/` (`registry.json`), parameterize per theme in `capabilities.config.json`, and bundle into each theme's `dist/` via `node scripts/build-theme-capabilities.mjs` so end users never install internal capability packages.
- **Theme handoff & extension**: Intake standardized `ui-theme-classification` packages using [Theme Handoff Contract](docs/guides/DESIGN_HANDOFF.md) and `.agents/skills/veyra-theme-integration/SKILL.md` (never put VEYRUI governance into `ui-theme-classification`). Derive new components and validate motion/material compositions via [Theme Extension](docs/design-system/THEME_EXTENSION.md) with independent `designSource` and `implementationSource` tracking.
- For a theme change, read [Theme Design Specification](docs/design-system/THEME_DESIGN.md) and the theme’s Material Application Policy. Declare language roles and depth in the existing theme schema, keep `theme-manifest.json` in sync, and preserve stable IDs, routes, palette keys, CSS selectors and Element Plus APIs.
- Before generating or changing component appearances, follow [Component Appearance Compatibility](docs/design-system/COMPONENT_APPEARANCE.md). Analyze anatomy and each candidate against the theme policy and actual recipes, regenerate the coverage matrix, and verify affected runtime states. Use the matrix as the source of Showcase appearance options.
- Before coding, determine a single primary taxonomy owner, check for existing Token, shared capability, material and component definitions, and verify the actual Element Plus version. Do not force empty categories or fabricate filler assets.
- Compare a new or changed preview with the closest Foundation. Record one [ownership decision](docs/design-system/UI_KIT_IMPLEMENTATION.md#目录条目的职责判定) in the catalog and cover any overlapping subject with a distinct, browser-tested component behavior.
- Use the shared Preview → Toolbar → Detail Panel structure in `MaterialShowcaseContainer.vue`. Reuse `FoundationSection.vue` and `FoundationTokens.vue` for Foundations and `GallerySample.vue` for the catalog. Render real components, disclose technical values on demand, and verify overlays at their actual mount point. Use Element Plus Icons for authored UI examples.
- Run `pnpm check:design-system` for design system changes. For rendering, behavior, Token mapping, or adapter changes, also run `pnpm typecheck` and `pnpm check:design-system:browser`, then inspect the screenshots for the affected examples. Record actual browser results and any unverified scope before describing a visual task as complete.
- When changing rules, use the [change process](docs/design-system/UI_KIT_IMPLEMENTATION.md#规范变更流程) and sync affected code, examples, tests, and compatibility notes.

## Architecture decisions
- Use pnpm workspaces (Monorepo).
- `apps/showcase`: Vue 3 + TypeScript + Vite + Vue Router official website.
- `packages/core`: shared, style-independent design tokens and canonical JSON schemas (`@veyra-ui/core`).
- `packages/shared-capabilities`: private internal monorepo layer (`@veyra-ui/shared-capabilities`) holding framework-agnostic cross-theme motion/lighting engines and `registry.json`; tree-shaken and inlined into each theme's `dist/` at build time.
- `packages/theme-flat-glass`: primary independently publishable theme package (`@veyra-ui/theme-flat-glass`, Dark Minimal Glass).
- `packages/theme-liquid-glass`: second reference theme package (`@veyra-ui/theme-liquid-glass`) verifying multi-theme shared capability isolation and tree-shaking.
- Theme packages own their tokens, native CSS adapter, component recipes/specs, and optional third-party library adapters.
- Do not bundle Element Plus, Ant Design, or other component libraries inside a theme package. They are peer integrations; the showcase app may install Element Plus to demonstrate the adapter.
- Keep the native CSS adapter framework-agnostic. Keep Element Plus overrides in a separate adapter entry point.
- The approved Flat Glass V5 (Smoked palette) material must retain its exact background layer order and corner lighting: top-left and bottom-right light; top-right and bottom-left dark. V5 does not include `backdrop-filter`.
- The JSON tokens are the design-intent source. CSS is currently a hand-maintained adapter; automatic JSON-to-CSS generation is not yet implemented.
- Color palettes are peers: `smoked`, `rose` and `polar-lavender` are equal color themes of the `theme-flat-glass` package. Never give one palette its own page, gallery/component sample, dedicated showcase component or separate quick-start block. They are presented only as the three-way `data-palette` switch, plus their exported CSS / token / schema files.
- A color palette is one stylesheet under `css/palettes/` plus one design-intent token under `tokens/palettes/`. Keep the seven-layer order, diagonal lighting and no-blur rule; override only `--fg-*` color/geometry hooks. Import palette CSS after the theme CSS and the Element Plus adapter. `css/palettes/smoked.css` holds the complete default hook reset for nested scopes.

## Development rules
- Keep package boundaries clear. Do not put website-only dependencies in theme packages.
- Do not change approved V5 material values without a documented change and visual review.
- Native CSS and the Element Plus CSS adapter are implemented. React uses framework-agnostic CSS. Figma, SwiftUI, Compose, and React Native are guidance or planned mappings.
- i18n strings in `apps/showcase/src/i18n/locales/*.ts` are compiled by vue-i18n. Never start a message with `@`, `$` or `|` — a leading `@` is parsed as linked-message syntax and crashes the page. Use the `{'@'}` literal or rephrase, and keep exact scoped package names in code blocks.
- Use full V5 glass for independent objects and substantial overlays. Use quiet surfaces for nested cards, short feedback, poppers, and skeletons. Use flat actions for regular button groups, inset surfaces for inputs, and reserve the native glass button for standalone actions.
- Prefer semantic tokens and small reusable component recipes over duplicated page-level CSS.
- When adding a component adapter, document the supported third-party library and tested version range.
- Flat Glass UI Kit Showcase lives at `/themes/flat-glass/components` and follows `docs/design-system/UI_KIT_SHOWCASE.md` (v2.0, aligned with `ui-theme-classification` six categories). The 82-entry Element Plus 2.14.7 inventory maps to 78 component previews and four Foundations references, plus derived Flat Glass system/business components. Foundations, Visual Materials, Interaction & Motion, Components and Layouts & Blocks share the same palette switch; empty categories (e.g. Page Templates) are omitted dynamically.
- Quick start is an alternate view of the component gallery. The gallery opens on Components. Integration tabs are local to Quick start. The public **Shared Interaction & Motion** workbench lives at `/interaction-motion` (`/capabilities` redirects there); it is a global cross-theme workbench, not a 7th theme category. The legacy material notes route remains linked in development only.
- The UI Kit shares a sticky top-level section navigation driven by `@veyra-ui/core/taxonomy` (exact 6 top-level categories + 63 initial subcategories from `ui-theme-classification`) and each theme's `theme-manifest.json`, plus one responsive material index. Components use the 14 official `components` subcategories from `@veyra-ui/core/taxonomy` (omitting empty subcategories dynamically). Legacy `?section=extended` / `?section=examples` route to `layouts-blocks`, and `#component-scan` / `#component-laser` route to `interaction-motion`.
- The platform guide shows supported stacks. The adapter guide shows library status, the CSS mapping flow, and compatibility and visual testing guidance. Element Plus is exercised in the showcase. Keep install steps in the theme quick start and adapter documentation.
- Check overlay/teleported popup behavior in the target library; do not assume scoped CSS reaches teleported DOM.
- Branch & release flow: `develop` is the **remote** Codeup integration branch, not a local working branch. Local development runs `pnpm dev` on `localhost:5173` and never triggers CI. Never accumulate local work on `develop` — branch off it with short-lived, lowercase-hyphen names: `feat/`, `fix/`, `docs/`, `refactor/`, `chore/` (e.g. `feat/add-rose-palette`). Delete the branch after merge. Pushing to remote `develop` deploys staging via `.workflow/staging.yml` (`triggerEvents: push`); a merge request into `main` deploys production via `.workflow/prod.yml` (`triggerEvents: mergeRequestMerged`). `main` is a protected branch in Codeup: direct push and force push are denied, merge via MR only. `test.cursortrial.top` is the staging site (`DEPLOY_ENV=staging`, `/var/www/veyra/staging`) — the test/staging naming mismatch is intentional and must not be renamed without updating deploy.sh, ci-publish.sh, Nginx and both pipelines together.
- Keep docs in sync with package exports and actual implementation.
- Title convention: never force line breaks inside headings with `<br />`. Short titles (page main titles / hero headlines / short section titles) must stay on one line — use `white-space: nowrap` (hero titles already do, with a small-screen fallback) or the `.title-nowrap` utility; longer titles wrap naturally.

## Commands
- `pnpm install`
- `pnpm dev`
- `pnpm build` (static design gate, then Turborepo build)
- `pnpm typecheck` (Turborepo)
- `pnpm check:design-system` (read-only design contracts, Token checks, coverage, and composition rules)
- `pnpm check:design-system:browser` (build, run production Showcase checks, save visual evidence)
- `bash scripts/ci-publish.sh` — release entry point (env: `DEPLOY_ENV`, `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_KEY_B64`, optional `DEPLOY_SHA`)

## Deployment contract

Follow the [deployment contract](docs/guides/DEPLOYMENT.md) for pipeline, identity, atomic release, health check and rollback rules.

## Before finishing a task
1. Summarize changed files and behavior.
2. Update `docs/planning/PROJECT_CONTEXT.md` and `docs/planning/ROADMAP.md` if project status or tasks changed.
3. State what was actually verified and what still needs local testing.
