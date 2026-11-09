# Agent Instructions — Veyra Design System

## Project mission
Build and maintain **Veyra UI**, a framework-agnostic UI design system with multiple independently publishable visual themes. The repository is a pnpm Monorepo. The official website is **Veyra Design System**, a Vue 3 + TypeScript + Vite application. npm scope: `@veyra-ui`; current version: `0.3.0`. Repositories: primary Yunxiao Codeup `veyraui` in the Beijing Region organization (remote `codeup`, `veyraxplus@veyraxplus-cn-beijing.devops.aliyuncs.com:codeup/veyraui.git`, default branch `main`, test branch `develop`); GitHub mirror `weicheng333/veyra-ui` (remote `origin`) is kept in sync for public pushes.

## Current product scope (V1)
1. A public official landing page at `/` with a full-screen, SpaceX-inspired presentation and an **Explore** entry.
2. An internal library overview at `/explore` explaining product positioning and core capabilities.
3. An official website with a theme catalog at `/themes`.
4. A theme detail page for each available style (material, specs, install) plus a dedicated component gallery page with live samples, usage notes and Native/Element Plus code tabs.
5. Platform usage guidance (CSS/Web, Vue, React, Figma, SwiftUI, Android Compose; clearly distinguish implemented adapters from guidance/planned adapters).
6. Third-party component-library integration guidance and a working Element Plus adapter demonstration.
7. A project roadmap and handoff context so a future coding agent can continue the work.

## Explicitly deferred
Do not implement or add detailed documentation for the previously discussed topics:
- Workflow for creating entirely new visual styles from reference images.
- Historical image-to-code reconstruction diary.
These are deferred for a later discussion. Do not silently reintroduce them into V1 navigation or roadmap scope.

## Architecture decisions
- Use pnpm workspaces (Monorepo).
- `apps/showcase`: Vue 3 + TypeScript + Vite + Vue Router official website.
- `packages/core`: shared, style-independent design tokens (`@veyra-ui/core`).
- `packages/theme-flat-glass`: first independently publishable theme package (`@veyra-ui/theme-flat-glass`).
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
- Do not claim an adapter exists for a platform unless a working adapter is included. For V1, native CSS, the Element Plus CSS adapter and the Arco Design **Vue** CSS adapter (`@arco-design/web-vue`) are implemented. `@arco-design/web-react` has different DOM and is NOT covered; React itself uses the framework-agnostic CSS (no React component library is shipped). Figma, SwiftUI, Compose, and React Native are guidance/planned mappings only.
- i18n strings in `apps/showcase/src/i18n/locales/*.ts` are compiled by vue-i18n. Never start a message with `@`, `$` or `|` — a leading `@` is parsed as linked-message syntax and crashes the page. Use the `{'@'}` literal or rephrase, and keep exact scoped package names in code blocks.
- Prefer semantic tokens and small reusable component recipes over duplicated page-level CSS.
- When adding a component adapter, document the supported third-party library and tested version range.
- The component gallery has exactly three usage tabs: Native CSS, Element Plus, Arco Design Vue (`?mode=arco-vue`). Usage mode and color palette are independent axes: a new third-party adapter may get its own tab, but every color palette must keep repainting all samples in every mode. The Arco tab previews Arco Vue DOM shape via `arco-preview.css`; do not add `@arco-design/web-vue` as a showcase dependency (its stylesheet carries a global normalize pass).
- Quick start belongs below the hero on the theme detail page (`/themes/flat-glass`) and has its own three usage tabs (Native CSS / Element Plus / Arco Design Vue), mirrored into that page's `?mode=` only. Give each mode its own install command, app-entry import order (library CSS → theme CSS → adapter) and first component snippet; keep one shared, mode-independent block for the three peer color palettes. The component gallery does not repeat the quick start, and no single color palette gets its own quick-start block. Quick-start tabs and gallery usage tabs are **independent page-local state**: never carry the selected mode across the route (the "Explore components" link stays mode-neutral), because that silently forces the gallery open in a third-party tab the reader did not pick. Only an explicit `?mode=` on the gallery route may seed the gallery tab.
- The sticky component-gallery sidebar has a back-to-top control (`ThemeDetailSidebar.vue`) placed as the LAST child of the aside (`#components > aside > button`, bottom of the panel): it appears after scrolling and collapses to an arrow icon when the sidebar is collapsed.
- `/guides/platforms` only states WHICH platforms are satisfied: glass cards (`fg-card`) grouped by stack — Native CSS / Vue 3 / React — each with its support status. Do not re-add per-framework install or code tutorials there (they live in the theme detail quick-start), and do not re-add EP/Arco tutorial sections or live demos to `/guides/component-adapters` (it keeps only the architecture flow, the library status table, the compatibility caution card and one visual-testing explainer card). Each adapter's supported version range + verified version is stated inside the corresponding third-party component's quick-start install block on the theme detail page (`element-plus ≥2.8.0 <3`, verified 2.9.x; `@arco-design/web-vue ≥2.50.0 <3`, verified 2.59.0) — not as a separate explainer card.
- Check overlay/teleported popup behavior in the target library; do not assume scoped CSS reaches teleported DOM.
- Branch & release flow: `develop` is the **remote** Codeup integration branch, not a local working branch. Local development runs `pnpm dev` on `localhost:5173` and never triggers CI. Never accumulate local work on `develop` — branch off it with short-lived, lowercase-hyphen names: `feat/`, `fix/`, `docs/`, `refactor/`, `chore/` (e.g. `feat/add-rose-palette`). Delete the branch after merge. Pushing to remote `develop` deploys staging via `.workflow/staging.yml` (`triggerEvents: push`); a merge request into `main` deploys production via `.workflow/prod.yml` (`triggerEvents: mergeRequestMerged`). `main` is a protected branch in Codeup: direct push and force push are denied, merge via MR only. `test.cursortrial.top` is the staging site (`DEPLOY_ENV=staging`, `/var/www/veyra/staging`) — the test/staging naming mismatch is intentional and must not be renamed without updating deploy.sh, ci-publish.sh, Nginx and both pipelines together.
- Keep docs in sync with package exports and actual implementation.
- Title convention: never force line breaks inside headings with `<br />`. Short titles (page main titles / hero headlines / short section titles) must stay on one line — use `white-space: nowrap` (hero titles already do, with a small-screen fallback) or the `.title-nowrap` utility; longer titles wrap naturally.

## Commands
- `pnpm install`
- `pnpm dev`
- `pnpm build` (Turborepo; local cache, no key required)
- `pnpm typecheck` (Turborepo)
- `bash scripts/ci-publish.sh` — release entry point (env: `DEPLOY_ENV`, `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_KEY_B64`, optional `DEPLOY_SHA`)

## Deployment contract
- `scripts/ci-publish.sh` runs in CI: decode the per-environment key → `ssh mkdir -p <env>/releases/.incoming-<sha>` → `rsync -rlptz --delete` (never `-a`: it tries to chown as a non-root user) → call the server-side script.
- `scripts/deploy.sh` runs on the ECS (`/var/www/veyra/deploy.sh`) and is the single source of truth: verify `index.html` + `assets/`, atomically swap `current` (`ln -sfn` + `mv -Tf`), run a four-probe health check (`/`, hashed main JS, `/themes/flat-glass/components`, `/explore`, all through `curl -k --resolve <host>:443:127.0.0.1`), auto-rollback on failure, keep the 5 newest releases. Manual firefighting and the pipeline must go through this same script — never add release logic to the pipeline YAML.
- `prod` deploys as `deploy-prod`, `staging` as `deploy-staging`; filesystem ownership enforces the boundary and `deploy.sh` re-checks the identity.
- `.workflow/staging.yml` / `.workflow/prod.yml` are Yunxiao Flow YAML pipelines and stay thin: one job, `corepack enable` + `pnpm build` in the same step (turbo needs a real pnpm binary), then `bash scripts/ci-publish.sh`.
- A `type: codeup` source in Flow YAML must use the **HTTPS** clone URL `https://veyraxplus-cn-beijing.devops.aliyuncs.com/codeup/veyraui.git` (Codeup page → 克隆/下载 → HTTPS). The console rejects the SSH form (`veyraxplus@veyraxplus-cn-beijing.devops.aliyuncs.com:codeup/veyraui.git`) with `codeup代码源不支持ssh地址，请使用http协议` and `endpoint地址格式不正确`. SSH is only for local git remotes. Both pipelines were created and validated in the Beijing Region console on 2026-11-09 (`veyra-staging` = pipeline 1408574, `veyra-prod` = 1408575), each with four variables and `DEPLOY_KEY_B64` in private mode.
- Full contract, rollback procedure and troubleshooting table: `docs/DEPLOYMENT.md`.

## Before finishing a task
1. Summarize changed files and behavior.
2. Update `docs/PROJECT_CONTEXT.md` and `docs/ROADMAP.md` if project status or tasks changed.
3. State what was actually verified and what still needs local testing.
