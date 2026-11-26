# Project Context — Veyra Design System

> This file is the short handoff brief for Codex and other coding agents. Read it before changing architecture or scope.

## What we are building
**Veyra UI** is a reusable, framework-agnostic UI design system. It maintains multiple visual themes in one pnpm Monorepo; each theme is independently publishable as an npm package and contains its source tokens, framework-agnostic styles, component recipes/specifications and optional adapters for third-party component libraries.

The repository also contains the official **Veyra Design System** website with two presentation layers: a public, cinematic landing page at `/` and an internal documentation-style product platform from `/explore`. The website is the public-facing catalog and documentation portal, not the product application itself.

## Product goals
- Present the design system as a product through a memorable official landing page.
- Give the landing page one clear primary action, **Explore**, which enters the internal platform.
- Let a user understand what the library is and what it can do before browsing themes.
- Let a user browse available visual themes.
- Let a user open a theme and inspect its visual samples by component.
- Explain how to use a theme on different platforms.
- Explain how to adapt the theme to an existing component library without bundling that library.
- Allow consuming projects to install only the theme package they need.
- Preserve a clear path to publish each theme independently.

## V1 scope
- Vue 3 + TypeScript + Vite + Vue Router official website.
- Public landing page (`/`) with a full-screen hero, material showcase, capabilities, theme preview, and Explore entry.
- Internal library overview (`/explore`) covering product positioning and core capabilities.
- pnpm Monorepo.
- Shared core token package.
- First theme package: Flat Smoked Glass V5.
- Native CSS theme adapter.
- Element Plus adapter CSS and live examples.
- Theme catalog (`/themes`), theme detail/component gallery, platform guide, adapter guide, roadmap page.
- README, architecture, roadmap and this agent handoff file.

## Deferred by explicit user decision
Do not implement these now:
1. A repeatable process for creating future visual styles from reference images.
2. A historical record of the image-to-code reconstruction conversation.

These topics will be discussed later. Do not add them to the V1 website navigation or current task list.

## Architecture
```text
veyra-design-system/
├── apps/showcase/                  # Vue official site
├── packages/core/                  # @veyra-ui/core — shared design foundations
├── packages/theme-flat-glass/ # First independent theme package
│   ├── tokens/theme.tokens.json
│   ├── css/index.css
│   ├── adapters/element-plus/index.css
│   └── components/specs/*.json
├── docs/
├── AGENTS.md
└── pnpm-workspace.yaml
```

## Key technical decisions
- Monorepo: pnpm workspaces.
- Website: Vue 3, TypeScript, Vite, Vue Router.
- The landing page uses its own layout (`meta.layout = 'landing'`) and does not render `SiteShell`; every internal route renders inside the documentation shell.
- Landing styles live in `apps/showcase/src/styles/landing.css`; internal overview styles live in `overview.css`. Both are imported after the shared shell CSS.
- Route map: `/` landing → `/explore` overview → `/themes` catalog → `/themes/flat-glass/components` component gallery; guides remain at `/guides/platforms`, `/guides/component-adapters`, and `/roadmap`.
- Internal routes use a single full-width content column: the left sidebar was removed from `SiteShell`, so navigation is topbar-only. Topbar nav tabs are right-aligned (brand left, language switch rightmost). The active tab keeps a V5 glass pill at rest; the orange gooey liquid layer is transparent at rest and only appears during tab/locale changes, flowing for ~0.9s before fading out. The liquid is inset 2px on every side (4px smaller than the glass surface) and clipped by a pill-shaped frame (`.goo-clip`) using `clip-path: inset(0 round 999px)`. `overflow: hidden` alone does **not** clip the goo filter's blurred output, so `clip-path` is required to keep the orange liquid inside; it can still stretch horizontally between tabs but never spills above or below the smoked-glass pill. `prefers-reduced-motion` hides the orange liquid and keeps the static glass pill.
- The roadmap is hidden in production builds: `import.meta.env.PROD` removes the topbar roadmap tab and a `beforeEnter` guard redirects `/roadmap` to `/`. It stays visible in development (`pnpm dev`, DEV). Any staging served from a `pnpm build` artifact is treated as PROD.
- The theme detail page covers the material, specs and install command. The component gallery lives on a separate page (`/themes/flat-glass/components`), reached through the **Explore components** button: it contains the collapsible component-index sidebar (categories basic/form/data/feedback), single-column component sections, scroll-spy highlighting, `localStorage` persistence and a narrow icon rail when collapsed; the sidebar is hidden on ≤820px. Each sample adds a one-line usage note and a code block below the preview; Native / Element Plus tabs reuse the same `GooIndicator`, with the glass tab pill visible at rest and the orange liquid appearing only while switching tabs.
- Route changes always reset the page scroll position to the top instantly. The router uses `{ top: 0 }` and the global `html { scroll-behavior: smooth; }` was removed; in-page sidebar/anchor scrolling still opts into smooth explicitly.
- Component library used for demonstration: Element Plus.
- Element Plus is a dependency of the showcase app / peer integration target, not bundled into the theme package.
- Import order: Element Plus base CSS → theme native CSS → theme Element Plus adapter.
- Native CSS entry works without Element Plus.
- The npm organization scope is `@veyra-ui`. Packages: `@veyra-ui/core` (shared tokens) and `@veyra-ui/theme-flat-glass` (first theme). The root project is versioned `0.3.0`; the GitHub repository name is `veyra-ui`.
- V1 actual adapters: native CSS and Element Plus.
- React can use native CSS directly; no React-specific adapter is required for basic styling.
- Figma, SwiftUI, Android Compose and React Native are guidance only in V1; do not claim production adapters exist.

## Approved V5 visual constraints
- Flat dark smoked surface; no convex/domed top highlight.
- Surface colors: #29292E → #2B2B30 → #2E2E33.
- Diagonal lighting: top-left light, top-right dark, bottom-left dark, bottom-right light.
- Small lower-right surface glow.
- Inner rim and restrained outer/inner shadows.
- No `backdrop-filter` in the approved V5 baseline.
- Preserve the seven-layer background ordering in the native CSS adapter.

## Current status
- Version 0.3.0, branded as **Veyra Design System** (official website) / **Veyra UI** (component library); npm scope `@veyra-ui`, GitHub repository `veyra-ui`.
- V1 repository structure and website source are generated.
- Official landing page, internal library overview, theme catalog and detail pages are implemented.
- Platform usage and third-party adapter guides are implemented.
- Element Plus adapter CSS is included and used by the showcase.
- `pnpm typecheck` and `pnpm build` pass locally. Browser checks cover all routes at 1440px, 390px and 320px, including Explore navigation, browser back/forward, mobile menu, locale switch, sidebar removal, topbar alignment, indicator alignment, gooey stretch, reduced-motion fallback, production roadmap hiding and horizontal-overflow checks.
- Internal shell navigation was revamped (sidebar removed, full-width content, right-aligned topbar nav with a gooey V5-glass active indicator, and roadmap hidden in production). The gooey indicator, responsive behavior and CSS scoping were verified with Playwright; the production build hides the roadmap tab and redirects `/roadmap` to `/`.
- Theme detail documentation was added and browser-verified: component gallery split to its own page, single-column component sections, collapsible component-index sidebar (basic/form/data/feedback, scroll-spy + `localStorage` + 48px rail), per-sample usage notes with inline code, and Native/Element Plus code tabs reusing the shared gooey indicator. Playwright checks cover 1440/390/320px, all 7 sidebar targets, scroll-spy including page-bottom fallback, no initial indicator flash, page navigation starting at scroll 0, tab switching/fade-out, reduced motion, and production roadmap hiding.
- Build and typecheck run through **Turborepo** (`turbo run build` / `turbo run typecheck`). Local build caching works (`FULL TURBO` on repeat); no Turborepo key is required for local builds. Remote caching is optional and would require Vercel Remote Cache credentials.
- Development environment includes **Vue DevTools** via `vite-plugin-vue-devtools` (dev-only, `apply: serve`): a floating devtools panel plus the `http://localhost:5173/__devtools__/` window and `⌥+Shift+D` toggle. Production builds do not include it. Its "Open in editor" target defaults to **Zed** (`vite.config.ts`: `process.env.LAUNCH_EDITOR ?? 'zed'`); override per shell with `LAUNCH_EDITOR=code pnpm dev` for VS Code. The Zed CLI currently fails with "cannot start app bundle Zed 1.27.0" because the app bundle is quarantined — clear the quarantine and re-register LaunchServices before relying on "open in editor".
- The active-tab gooey liquid was contained and trimmed: `GooIndicator` insets the back liquid 2px on every side and wraps it in a `.goo-clip` frame. Because `overflow: hidden` does not clip the SVG goo filter's blurred output, the frame also uses `clip-path: inset(0 round 999px)`; the orange layer now keeps a clear inset and never overflows above/below the smoked-glass surface while keeping the horizontal goo stretch.
- Typography system: **Smiley Sans (得意黑)** by atelierAnchor is self-hosted at `apps/showcase/src/assets/fonts/SmileySans-Oblique.woff2` (SIL OFL 1.1; license `SmileySans-OFL.txt`) and used for UI/body text. **DM Mono** (self-hosted via `@fontsource/dm-mono`) is used for code at 12px. Type scale: landing hero max 66px, internal h1 46–56px, section display max 56px, access/quote 88/84px, landing metadata 10.5–13px, internal metadata 12–14px, body 15–16px.
- Landing scroll: native scrolling is preserved. When the next block (the first section not fully visible at the last snap point) has entered the viewport by 100px, and the user has moved at least 100px, the page smooth-scrolls to that block. Fully visible short sections are treated as one group; tall sections can be read before snapping. Disabled for `prefers-reduced-motion` and while the mobile menu is open.
- The "一个内核。三层交付。" capabilities heading was removed; landing hero and quote statements are single-line. Trailing full stops were removed from landing/overview/platforms/roadmap/catalog/detail/component titles and descriptions (zh/en); the catalog hero title renders on one line.
- Phase 2 token/component quality is complete (`docs/reports/COMPONENT_QUALITY.md`): JSON Schema contracts for core/theme/component spec data, six implemented specs (Button, Input, Select, Card, List Item, Drawer), control size/density tokens and state classes, a visual state matrix at `/themes/flat-glass/components#states`, responsive/empty/loading/error demos, and an accessibility pass (skip link, focus ring, code-tab keyboard model, contrast, reduced motion). Other legacy component specs (checkbox, dialog, etc.) remain drafts.
- Theme class API: `.fg-glass` is the material-only layer, so a bare div with width/height renders the smoked glass. Single-class recipes `.fg-button` / `.fg-card` / `.fg-list-item` / `.fg-panel` bundle material + shape + layout + interaction; the long-form `.fg-glass` + `.fg-glass--*` + `.fg-*--v1` composition remains supported for custom surfaces. The theme README documents the class model.
- Code-tab indicator fix: `.goo-surface` carries a uniform 1px hairline (`border-color: rgba(255,255,255,.14)`) so the 22px code-tab capsule keeps a complete rounded outline instead of its top-right edge vanishing into the dark canvas. `.code-head button:not(.code-tab)` keeps the copy button accent without tinting the tab labels.
- Package renamed `@veyra-ui/theme-flat-smoked-glass` → `@veyra-ui/theme-flat-glass` (directory `packages/theme-flat-glass`, workspace dep and all imports updated).
- New dev-only **架构 / Architecture** page (`/architecture`) with a hierarchy tree (theme → sub-theme → content → third-party plugin), a **color pipeline** section (tokens → palette → recipes → adapter) with native and Element Plus switching snippets, and extension rules; nav entry is hidden in production.
- Theme detail page: the install band and the standalone app-fit section were removed; the three app-fit cards now sit in the hero's preview slot.
- Hover treatment uses a neutral smoked glow (`--fg-hover-light` / `--fg-hover-glow`) instead of a warm accent, so hover reads as the same material while gaining a subtle layer.
- Focus treatment follows the same idea: `--fg-focus-light` / `--fg-focus-halo` give a neutral smoked-grey 1px ring plus a soft halo (no warm accent), so focus stays clearly stronger than hover without changing the material color.
- Element Plus adapter: messages and notifications now use the glass material; cards, dialogs, drawers, messages, notifications and poppers get the same inner rim as the native `::before`; input/textarea focus uses the neutral focus color; the glass composition is also declared on `:root` and `[data-palette]` so the adapter's `var(--fg-glass-background)` resolves and scoped palettes repaint EP surfaces. Only `.el-card` gets `position: relative` for its inner rim; drawer, poppers and toasts keep Element Plus's own `absolute`/`fixed` positioning so their slide-in and placement are not broken.
- Class prefix renamed `dsg` → `fg` (Flat Glass) across theme CSS, adapter, component specs, showcase and docs; user-facing theme names are now 「平面玻璃」/「Flat Glass」 (the stable package name stays `@veyra-ui/theme-flat-glass`).
- Component gallery usage-mode split: `/themes/flat-glass/components` has a top-level **原生 CSS / Element Plus** switch. The sample grid, the single code template under each sample and the sidebar all filter to the selected mode (native: card / status-dot / button / list-item; Element Plus: input / select / table / drawer); empty sidebar categories are hidden. Samples are numbered card 01 → status-dot 02 → button 03 → input 04 → select 05 → list-item 06 → table 07 → drawer 08, and each carries a "为<组件>添加 <class> 类" hint (`fg-card`, `fg-dot`, `fg-button`, `el-input`, …). Card 01 is a bare, content-free `fg-card`. Status-dot 02 is its own sample (`.fg-dot` + `fg-dot--danger / --success / --warning`) placed above the button. Button 03 is extracted into `components/ButtonShowcase.vue` and spreads its five state buttons across the row (default / hover / pressed / focus / disabled); the default `.fg-button` height is the standard control height (56px) instead of comfortable (72px). Button interaction states were strengthened so the state demo is visibly distinct: live hover `brightness(1.15)` and active `translateY(1px) scale(0.98)` + `brightness(0.88)`; the static `.is-hover` / `.is-pressed` demo classes are intentionally stronger (`brightness(1.3)` / `scale(0.95)` + `brightness(0.78)`) so the state reads clearly without an interaction transition. Optional `.fg-laser` adds a white diagonal laser sheen to any material element (`.fg-glass` / `.fg-button` / `.fg-card` / `.fg-list-item` / `.fg-panel`); it sweeps across once on hover (0.55s — faster than the landing card's 6s scan) and falls back to no animation under `prefers-reduced-motion`. The card sample and the button showcase's sixth specimen (激光) both demonstrate it. The old component state matrix and its async/empty/error block were removed; input/select stay in the Element Plus mode. Added `.fg-scan` (a looping amber scan line, distinct from the hover-only white `.fg-laser`) and `.fg-skeleton-dot`; the skeleton is a plain `fg-card` with padding, composed of `fg-skeleton-dot` / `fg-skeleton-line` (no dedicated skeleton class), and the empty state is kept as its own sample (to be refined later). Samples are now numbered 01-11 across native and Element Plus modes. The gallery opens with a **内容与元素** sample (status dots + `fg-text-muted` + `fg-device-icon`, extracted from the list row) and a **水平扫描** sample (a Visa-card demo using `.fg-scan--horizontal`, a vertical line looping left→right); the standalone status-dot sample was merged into the former and the skeleton no longer carries the scan. The gallery is now grouped by **layer** rather than component type: 内容与元素 (Elements) → 组件 (Components) → 附加效果 (Effects) → 组合 (Compositions). Effects are `.fg-laser` (hover sheen) and `.fg-scan` / `.fg-scan--horizontal` (looping scan), applied on top of components; composites combine a component + content/elements + effect. Sample order: elements 01, card 02, button 03, list-item 04, skeleton 05, empty 06, input 07, select 08, table 09, drawer 10, scan 11 (vertical `.fg-scan` on a device status card + horizontal `.fg-scan--horizontal` on the Visa card), laser 12, combo 13. The grid renders a heading per layer (内容与元素 / 组件 / 附加效果) so the content order matches the sidebar. The list-item, empty-state and composition samples were removed; only surface / elements / card / button / skeleton / input / select / table / drawer / scan / laser remain. A new **内容表面 (Flat Surface)** layer was added as `.fg-surface` (+ `--spec` / `--note` / `--stat`): the quiet page-level surface with the same palette but no edge lighting, inner rim or shadows. The gallery sidebar is now 内容表面 / 内容与元素 / 组件 / 附加效果. The material page documents the **Flat Glass** family: one palette, two material layers (Flat Surface + Smoked Glass) plus the effects layer, with future colors planned as palette variants. This material page is **dev-only**: its route has a `beforeEnter` guard that redirects to the theme detail in production, and the theme-detail "材质说明" link is rendered only when `import.meta.env.DEV`. The glass background is now composed from palette hooks (`--fg-surface-*`, `--fg-glow-*`, `--fg-border-*`, `--fg-edge-*`), so palettes can swap colors without touching the layer structure. The seven-layer composition is declared on the material classes (`.fg-glass` / `.fg-button` / `.fg-card` / `.fg-list-item` / `.fg-panel`), **not on `:root`**, so each element resolves it against the color variables in its own scope and a palette class on any ancestor repaints only that subtree — two palettes can coexist on one page. An experimental **Rose** palette lives in `css/palettes/rose.css` and is switched from the components page's **配色 (Palette)** tab (烟熏 / 玫瑰), applied as `data-palette` on `<html>` so both native and Element Plus components repaint; the components page lists the available palettes next to the color tabs and annotates every snippet with the active palette — material elements (`fg-card` / `fg-button` / `fg-panel` / `fg-glass` / `fg-list-item` / `fg-surface`) each get `data-palette` on the tag, while palette-neutral atoms (`fg-dot`, `fg-text-muted`, `fg-device-icon`, `fg-skeleton-*`, `fg-scan`, `fg-laser`) deliberately do not; Element Plus snippets are wrapped in `<section data-palette>` instead. The focus glow has a wider bottom bloom than hover; an explicit `smoked` scope (`[data-palette="smoked"]` / `.fg-palette--smoked`) exists so the default palette can be re-applied inside another palette scope. The theme-detail page carries a code-only **Quick start** (install, import/use, color switching, Element Plus setup). The Element Plus adapter maps `--el-*` to the theme's palette hooks and re-declares them under `[data-palette]`, so third-party widgets follow a scoped palette too. The tab toggles `.fg-palette--rose` on `<html>` — not a subtree — so the composed `--fg-glass-background` re-resolves with the rose color variables; the choice persists in `localStorage`. Title convention (also recorded in AGENTS.md): never force breaks with `<br />`; short page/hero/section titles stay on one line via `white-space: nowrap` (`.docs-hero h1`, `.detail-hero h1`, or the `.title-nowrap` utility) with a ≤720px fallback that allows wrapping; longer titles wrap naturally. The docs-hero titles are on one flowing line. The footer dropped the "built with VUE" suffix; the explore page removed the live showcase stage and refreshed its facts (10 samples, V0.3.0); the material page now renders the material description as a single styled paragraph instead of the spec list. The sidebar collapse/expand uses an elastic `cubic-bezier(.34,1.56,.64,1)` width transition. The theme detail page adds a "适合什么样的 App" section (smart home / financial / media & automotive). Focus is now a soft `--fg-focus-glow` box-shadow (tight at the top, flowing down below in a narrow tail — like a fluid running down) instead of an orange outline ring.
- Added **极地薰衣草紫 / Polar Lavender** as the third **peer color palette** of `@veyra-ui/theme-flat-glass` (alongside `smoked` and `rose`, equal alternatives switched with `data-palette`, never a separate theme or component): `css/palettes/polar-lavender.css` carries the exact signature gradient `linear-gradient(110deg, #E8EDF7 0%, #BCC8E6 55%, #9299C9 100%)`, replacing only layer 2 of the V5 seven-layer stack. Approved V5 default values, layer order, diagonal lighting and no-blur rule are untouched.
- Palette geometry hooks added to `css/index.css`: `--fg-surface-angle`, `--fg-surface-mid-stop`, `--fg-border-angle` (defaults `135deg` / `62%` / `135deg`, so Smoked and Rose are unchanged); Polar Lavender sets `110deg` / `55%` / `110deg`.
- `css/palettes/smoked.css` now holds the complete default hook reset and is imported by both `rose.css` and `polar-lavender.css`, so nesting `data-palette="smoked"` resets geometry, shadows, accents, surfaces and third-party hooks.
- The Element Plus adapter's hard-coded colors were replaced with `--fg-*` hooks (accent scale, text, borders, table, overlay, popper, switch, placeholder, skeleton). Defaults equal the original V5 values, so the dark palette renders as before and the light palette repaints Element Plus widgets.
- Sub-theme design intent lives in `tokens/palettes/polar-lavender.tokens.json` with `schemas/palette.tokens.schema.json`; package exports add `./tokens/palettes/*.json` and `./schema/palette`. CSS is still a hand-maintained adapter.
- Showcase: three-way palette switch (`smoked` / `rose` / `polar-lavender`, URL `?palette=` + `localStorage`), zh/en copy, palette quick-start / architecture snippets, and a narrow-screen palette-tab fallback. The gallery contains components only — no color palette has a dedicated sample.
- The sticky `ThemeDetailSidebar.vue` now has a back-to-top button at the bottom of the aside (its last child, `#components > aside > button`): it appears after ~240px of page scroll, scrolls smoothly to the top, and collapses to a bare arrow when the sidebar is collapsed.
- No JSON-to-CSS generator yet.
- No automated tests or visual regression pipeline yet.
- No npm publish configuration / credentials yet.
- The production JS bundle is still a single large chunk because Element Plus is registered globally; route-level/code-splitting optimization is still open.
- Remote deployment runs Alibaba Cloud Yunxiao Flow (SSH + rsync) with hostnames `www.cursortrial.top` and `test.cursortrial.top`: staging by push on `develop`, production by `mergeRequestMerged` on `main` (decided 2026-11-09; production is no longer manual-only, direct push to main does not trigger, manual run remains available). Repositories: primary Yunxiao Codeup `veyraui` in the Beijing Region organization (remote `codeup`, default branch `main`, test branch `develop`), GitHub mirror `weicheng333/veyra-ui` (remote `origin`), both pushed and in sync; AGENTS.md documents both. Infrastructure completed on the Beijing ECS (CentOS Stream 9): Origin CA certificate, dual-server Nginx with SPA fallback and cache headers, `deploy-staging`/`deploy-prod` users with per-environment ed25519 keys, and the release contract — all documented in the remote deployment section of `docs/guides/LOCAL_DEVELOPMENT.md`. On 2026-11-09 the release contract went live and was tested: `scripts/deploy.sh` runs on the ECS (`/var/www/veyra/deploy.sh`) and owns verification, the atomic symlink swap (`ln -sfn` + `mv -Tf`), a four-probe health check (`/`, the hashed main JS, `/themes/flat-glass/components`, `/explore` all via `curl -k --resolve <host>:443:127.0.0.1` so it works before the filing), automatic rollback on failure, and retention of the 5 newest releases; `scripts/ci-publish.sh` is the thin CI side (decode key → `ssh mkdir -p` → `rsync -rlptz --delete` into `releases/.incoming-<sha>` → call `deploy.sh`). Both environments now serve the real site at the origin — staging and prod were published from commit `9ca68a1`, every route returned 200, `/assets/*` carried `immutable` and `/` carried `no-store`, and both a rollback and a deliberately broken release (auto-rollback, exit 1) were rehearsed. `.workflow/staging.yml` (develop push) and `.workflow/prod.yml` (main, manual) are the Yunxiao Flow YAML pipelines; on 2026-11-09 their resource IDs were verified in the **region-site console** (`https://veyraxplus-cn-beijing.devops.aliyuncs.com/workbench`, Flow at `/flow` — the older `devops.aliyun.com` console belongs to a different organization and its IDs do not apply): Codeup service connection `kd14niw97xy6mhfy`, Beijing public build cluster `public/cn-beijing`), so no VPC build cluster is needed — what remains is creating the two pipelines in Flow and setting their encrypted variables. Contract, troubleshooting table and known gaps live in `docs/guides/DEPLOYMENT.md`. However, HTTPS from outside is blocked by ICP-filing SNI interception on mainland servers (domain-SNI ClientHellos get reset, so Cloudflare origin pulls return 525 while IP-SNI handshakes succeed); on 2026-11-09 the user chose decision A: the ECS filing service code is already marked as used (filing 冀ICP备2025124587号-1, 2025-07-30), but `cursortrial.top` itself has no ICP filing record (verified via chinaz), so the plan is an Aliyun add-site filing under the existing entity (~1-2 weeks) — zero server changes once granted, and pipeline work proceeds over the unaffected port 22 meanwhile. The build cluster is the region site's public Beijing cluster `public/cn-beijing` (no VPC-hosted cluster or NAT gateway needed); a visual-editor pipeline provisioned its runtime in 25s on 2026-11-11. **YAML requires the full public image address** `build-steps-public-registry.cn-beijing.cr.aliyuncs.com/build-steps/alinux3:latest` plus an official `SetupNode` step — `China-Build-Node22` is only the visual editor's display name, and using it in YAML stalls 「申请运行环境」 with empty logs (run #7, 17 min, cancelled). The earlier 31-minute stall came from a custom Docker Hub image; #6's `request runtime success.` was scheduling only, cancelled before the image was pulled.

## Shared data display

The gallery combines Native CSS and Element Plus into one categorized directory and uses the native example where both exist. The theme quick start still offers both integration paths. The gallery aligns shared data display and loading examples across those modes. Both skeleton previews use the same quiet surface, line sizes, shimmer and leading placeholders. Element Plus inputs, textareas and selects share the same palette-aware focus halo.


The Element Plus gallery also includes Tree, Pagination, Steps and Tabs, with Flat Glass colors for selected, active and pending states. Chrome verification with Element Plus 2.14.7 covered tree expansion and selection, pagination, tabs, step state, all three palettes and a 390px viewport. The expansion covers data display and navigation.

Element Plus Feedback includes gallery examples for Alert, Message and Notification. Alert uses the quiet surface and semantic icons. Message and Notification use a glass surface with palette-aware text and semantic icons. All ten entries in the official Feedback category are tracked in [the adapter inventory](../design-system/ADAPTER_COVERAGE.md). Image participates through its themed placeholder and failure states.

The Element Plus gallery also covers Checkbox, Radio, Slider and Input Number for form controls, Segmented and Result for data display, and Breadcrumb for navigation. Documentation records the selection criteria and remaining candidates in [the adapter inventory](../design-system/ADAPTER_COVERAGE.md).

The Element Plus gallery now contains one example for each of the 82 entries in the official Overview, including layout, media, utility, virtualized and feedback examples. It runs on Element Plus 2.14.7. Newer library components require their introduction versions, as listed in [the adapter inventory](../design-system/ADAPTER_COVERAGE.md).

## Flat Glass material hierarchy

The gallery uses separators and on-demand code disclosure. The Native CSS button sample shows flat actions and one standalone glass button. The segmented preview reuses the site navigation indicator while keeping Element Plus radio semantics. Only the component index list scrolls inside the sticky sidebar, keeping the header and visible back-to-top control in place. Skeleton previews use quiet surfaces in both usage modes. The Element Plus adapter reserves the full V5 material for independent cards and substantial overlays, with flat default buttons, a filled primary action, inset inputs and lighter transient feedback. The Drawer preview follows the active palette through the adapter. See [material tiers](../design-system/MATERIAL_TIERS.md) for composition guidance.


## Current integration contract

The previous v1.1 Flat Glass UI Kit Showcase opened at `/themes/flat-glass/components` with Foundations, Style Materials, Components and Style Extensions. The three peer palettes shared all modules. The component catalog uses Element Plus 2.14.7 with retained Native CSS recipes, plus both integration paths in Quick Start. The UI Kit replaces earlier gallery grouping rules. [Architecture](../architecture/ARCHITECTURE.md) · [Product standard](../design-system/UI_KIT_SHOWCASE.md) · [Adapter coverage](../design-system/ADAPTER_COVERAGE.md)

The Foundations tab guides visitors through nine modules with live specimens, compact specifications, actual component use and expandable mappings. `FlatGlassFoundations.vue` reads CSS variables under the current palette. The registry in `apps/showcase/src/data/flatGlassFoundations.ts` supplies roles and variable names. The typography scale applies and displays the same 24 Core values. Colors measures representative text pairs from computed styles. The Native CSS / Element Plus sizing comparison reports the height of the actual controls.

The v1.1 presentation refactor introduced `MaterialShowcaseContainer.vue` for all four sections, with optional specifications, code and usage slots. The toolbar opens one detail panel per material and preserves mounted example state. Each Foundation supplies a localized title for its mapping or example code. Each color swatch shows its HEX value, full CSS token and copy icon inside the swatch, with its semantic name below. The color registry supplies both the swatches and the full mappings. The radius panel describes the Native CSS and Element Plus rules, and its example code follows the same six specimens as the scale. The three extracted Style Extensions examples expose the source of the same Vue component used in the preview.

## Next work (priority order)

The root `AGENTS.md` directs UI Kit work to the four-level design standard. Keep the current presentation and runtime mappings when extending a Foundation. Track remaining coverage in the [Foundations roadmap](ROADMAP.md#foundations-重构与验收).

### Design System validation

Flat Glass 0.3.1 has deterministic component metadata, versioned composition rules and an offline Validator. The current ruleset is `proposal-2`. The validator also supports replay with `proposal-1`. The read-only `pnpm check:design-system` includes Foundation token, template and asset checks. `pnpm check:design-system:browser` builds and exercises the production Showcase with Chrome, covers all nine Foundations modules and saves evidence to `coverage/foundations/`. Regenerate metadata and the Validator fingerprint together with `node scripts/build-validator-release.mjs` when updating published component guidance. [Browser workflow](../../tests/fixtures/visual-baseline.md) · [Theme and composition verification](../reports/DESIGN_SYSTEM_VERIFICATION.md)

### Existing Design System and website backlog

1. Verify Element Plus adapter selectors against the actual installed Element Plus version, especially Drawer and teleported poppers.
2. Refine Button, Input, Select, Card, List Item and Drawer component specifications and states.
3. Extend JSON-to-CSS parity checks to additional mappings as the Foundations work identifies stable counterparts.
4. Add JSON-to-CSS generation so JSON and CSS cannot drift.
5. Consider lazy-loading internal routes and Element Plus so the landing page ships less JavaScript.
6. Add Changesets / CI and prepare independent theme package publishing.
7. Create the VPC-hosted build cluster in the Beijing Region, fill the two pipeline placeholders, and run the first pipeline-driven release (the manual release path is already verified — see `docs/guides/DEPLOYMENT.md`).

## How an agent should work
- Start by reading `AGENTS.md`, this file, `docs/architecture/ARCHITECTURE.md` and `docs/planning/ROADMAP.md`.
- Keep the site, core tokens and theme package boundaries intact.
- Avoid changing approved V5 material values without explicit user approval.
- If adding a new third-party adapter, put it under the theme package's `adapters/<library>/` directory and document peer version support.
- Update the roadmap and project context when tasks are completed or scope changes.
- At the end, report actual verification only. If dependencies could not be installed or the build could not run, say so clearly.

### UI Kit Showcase v1.2

The current gallery keeps nine Foundations modules and four material entries. Element Plus 2.14.7 supplies 82 inventory entries, of which 78 have component previews and four link to Foundations. Patterns & Examples contains three patterns and two application examples. The old extended query and foundational component anchors route to their new owners. Local appearance toggles drive Native CSS Button and ElCard. Read the [v1.2 product standard](../design-system/UI_KIT_SHOWCASE.md), [implementation rules](../design-system/UI_KIT_IMPLEMENTATION.md), and [migration audit](../reports/UI_KIT_V1_2_MIGRATION.md).

Independent preview groups own their specifications and adapter panel. Color mappings follow the four swatch groups, with measured contrast next to the relevant button or text samples. Layout and appearance switches display the specifications for the active preview.

Dark Minimal Glass is the display name of the existing `flat-glass` theme. The theme token export is the source for design languages, depth, appearances, and the Material Application Policy. Flat Glass V5 remains a display alias. [Theme Design Specification](../design-system/THEME_DESIGN.md)

### Shared Showcase navigation

All four UI Kit sections use the same sticky material index. It follows real content IDs, with component categories from the Element Plus v1.2 inventory. The mobile index opens as a scrollable panel. The fourth top-level entry is labeled Style-Extended Components and opens the existing Patterns & Examples showcase.

Component appearance decisions live in the theme coverage matrix and drive the Showcase switches. The build discovers theme packages with themeDesign, evaluates shared anatomy profiles and theme-specific recipes, and exports the result through coverage.

Foundation-adjacent entries declare `foundationDependency` in the catalog. The gallery links Layout and Layout Container to Grid, Text to Typography, Space to Spacing, and Divider to Borders. Their live previews exercise specific Element Plus APIs.

Agent tasks start at the [task and capability routes](../guides/AGENT_ROUTING.md). The design check verifies route targets, selected usage examples and reviewed Showcase dependency versions.
