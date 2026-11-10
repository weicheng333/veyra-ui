# Roadmap — V1 onward

This roadmap intentionally excludes the previously discussed new-style creation workflow and image-to-code reconstruction history. Those topics are postponed.

## V1 — Official portal and first theme (implemented)
- [x] pnpm Monorepo workspace.
- [x] Vue 3 + TypeScript + Vite + Vue Router showcase app.
- [x] SpaceX-inspired official landing page with full-screen hero, material showcase, capabilities and theme preview.
- [x] Explicit **Explore** entry from the landing page into the internal platform.
- [x] Internal library overview covering positioning, capabilities, style showcase, adapters and usage.
- [x] Theme catalog page.
- [x] Flat Smoked Glass V5 detail page and component sample gallery.
- [x] Platform usage guide.
- [x] Third-party component-library adapter guide.
- [x] Native CSS theme package entry.
- [x] Element Plus adapter entry and live showcase examples.
- [x] Agent handoff documentation (`AGENTS.md`, project context).
- [x] Install dependencies and run a local production build.
- [x] Browser review at 1440px, 390px and 320px, Explore navigation, back/forward, mobile menu, locale switch and overflow.
- [x] Showcase navigation/layout revamp: left sidebar removed (full-width content), topbar nav right-aligned, gooey V5-glass active indicator, and roadmap hidden in production builds (`import.meta.env.PROD` hides the entry and a `beforeEnter` guard redirects `/roadmap` → `/`). Verified with Playwright across 1440/390/320px; gooey stretch, reduced-motion fallback and production hiding all pass.
- [x] Theme detail documentation: transparent-at-rest gooey indicator (reusable `GooIndicator`), collapsible component-index sidebar (basic/form/data/feedback, scroll-spy + `localStorage`), single-column component sections, per-sample usage notes with inline code, and Native/Element Plus code tabs reusing the gooey indicator. Verified with Playwright at 1440/390/320px: all 7 sidebar targets, scroll-spy and bottom fallback, no initial indicator flash, code tab switching/fade, reduced motion and production roadmap hiding pass.
- [x] Veyra rebrand: brand **Veyra**, component library **Veyra UI**, official website **Veyra Design System**, GitHub repository **veyra-ui**, npm scope **@veyra-ui** (`@veyra-ui/core` + `@veyra-ui/theme-flat-glass`), version **0.2.0**. Git initialized with `main` and `feature/veyra-rebrand`.
- [x] Component gallery split into a dedicated page (`/themes/flat-glass/components`); the theme detail page keeps material/specs/install and the **Explore components** button now navigates to the gallery.
- [x] Route changes reset scroll to the top instantly (router `{ top: 0 }`, global smooth scrolling removed; in-page sidebar anchors remain smooth).
- [x] Turborepo build pipeline (`turbo run build` / `turbo run typecheck`), local cache verified with `FULL TURBO`; no Turborepo key required locally, remote cache optional.
- [x] Contained and trimmed the gooey active-tab liquid: inset 2px on every side, within a `.goo-clip` frame using `clip-path: inset(0 round 999px)` (the goo filter's blur escapes `overflow: hidden`), removing the orange layer's vertical overflow while preserving the horizontal goo stretch.
- [x] Global typography: Smiley Sans for UI/body text, DM Mono 12px for code, landing hero max 66px, internal h1 46–56px, section display max 56px, access/quote 88/84px, landing metadata 10.5–13px, internal metadata 12–14px.
- [x] Landing scroll: native scroll plus content-entry snapping. Snap when the next block has entered the viewport by 100px after at least 100px of movement; group fully visible short blocks; tall sections remain readable; reduced-motion and open-menu safe.
- [x] Copy cleanup: removed trailing full stops from landing/overview/platforms/roadmap/catalog/detail/component titles and descriptions (zh/en); single-line catalog hero; removed the "一个内核。三层交付。" capability heading.
- [x] Added Vue DevTools to the development environment via `vite-plugin-vue-devtools` (dev-only; production builds unaffected).
- [x] Nav active indicator edge fix: `.topnav` reserves 14px side padding (offset by `-14px` margins) so the frosted pill keeps symmetric 14px insets on the first and last tab; `measureActive()` now uses `getBoundingClientRect` floats while keeping the containment clamp. Verified at 320–1440px (`/explore`, `/themes`, `/roadmap` all 14/14).
- [x] Theme class API: added single-class `.fg-button` / `.fg-card` / `.fg-list-item` / `.fg-panel` recipes; `.fg-glass` alone still renders the material on a bare element. Updated the theme README, button spec and component samples.
- [x] Code-tab indicator fix: `.goo-surface` gets a uniform 1px hairline so the small capsule keeps a complete rounded outline (the top-right edge no longer disappears); `.code-head button:not(.code-tab)` keeps the copy accent without tinting the tab labels.
- [x] Component gallery usage-mode split: a top-level Native CSS / Element Plus switch filters the sample grid, each sample's single code template and the sidebar; empty categories are hidden. Samples are numbered card 01 → status-dot 02 → button 03 → … → drawer 08, with a per-sample "为<组件>添加 <class> 类" hint; card 01 is a bare `fg-card`. Status dots are their own sample (`.fg-dot` + `fg-dot--danger / --success / --warning`) placed above the button; the button sample is extracted into `ButtonShowcase.vue` with its state buttons spread across the row, and the default button height uses the standard control height (56px). Button hover/active states were strengthened (live hover `brightness(1.15)`, active `scale(0.98)` + `brightness(0.88)`); the static `.is-hover` / `.is-pressed` demo classes are stronger (`brightness(1.3)` / `scale(0.95)` + `brightness(0.78)`) so the demo is more obvious than the live transition. Added the generic optional `.fg-laser` class (a white diagonal sheen sweeping across any material element once on hover in 0.55s, reduced-motion aware); the card sample and a sixth button specimen demonstrate it. Focus uses a soft `--fg-focus-glow` shadow. Added `.fg-scan` (looping amber scan) and `.fg-skeleton-dot`; the skeleton is a plain `fg-card` + padding composed of dot/line placeholders (no dedicated class). Removed the component state matrix and the async/empty/error block; the empty state is kept as a sample. Added the **Flat Surface** layer (`.fg-surface` + `--spec`/`--note`/`--stat`) as the quiet page-level surface, documented the **Flat Glass** family (one palette, two material layers + effects), and migrated the material page's reason cards to `.fg-surface`. The material page is dev-only (production redirects to the theme detail and hides its entry link). The glass background was refactored to compose from palette variables, and an experimental Rose palette is switchable from the components page's 配色 tab (smoked / rose). Added a first **内容与元素** sample (dots + `fg-text-muted` + `fg-device-icon`) and a **水平扫描** Visa-card sample (`.fg-scan--horizontal`); removed the standalone status-dot sample and the skeleton scan. Sidebar collapse got an elastic width transition, and the theme detail page got a suitable-app-types section. The gallery sidebar is now grouped by layer (Elements / Components / Effects / Compositions); the grid repeats those layer headings so the content order matches the sidebar; effects (`fg-laser`, `fg-scan`, `fg-scan--horizontal`) are their own group; the 扫描 sample shows both the vertical scan (device status card) and the horizontal scan (Visa card). Removed the list-item, empty-state and composition samples, flattened the components hero title, and added a dev material page at `/themes/flat-glass/material` (naming rationale + material layers) while deleting the theme-detail spec-overview; the landing page no longer has the #material / #themes sections. Docs-hero titles flow on one line and a title convention was recorded (no `<br />`; short titles nowrap with a mobile fallback), the footer lost the Vue suffix, the explore page dropped its live showcase stage, and the material page uses a single styled paragraph instead of the spec list and composites show a card + elements + scan.
- [x] Add 极地薰衣草紫 / Polar Lavender as the third **peer color palette** of Flat Glass (alongside `smoked` and `rose`): exact 110deg three-stop gradient, palette geometry hooks, a complete smoked reset scope, design-intent JSON token + schema, Element Plus palette-hook refactor, three-way gallery switch and bilingual docs. Color palettes stay peers — no dedicated component sample, showcase component or page.
- [ ] Verify Element Plus selector compatibility against the installed version.

## V1.1 — Token and component quality
Phase 2 (roadmap page) is complete. Details: `docs/COMPONENT_QUALITY.md`.
- [x] Define JSON Schema for core tokens, theme tokens and component specs.
- [x] Complete Button, Input, Select, Card, List Item and Drawer specs.
- [x] Define size/density variants and interaction states.
- [x] Accessibility review: focus visibility, keyboard behavior, contrast, reduced motion.
- [x] Add a component preview state matrix.
- [ ] Lazy-load internal routes and Element Plus to reduce the landing page JavaScript bundle.
- [ ] Add a second theme slot so the style showcase can compare more than one visual language.

## V1.2 — Build and release automation
- [ ] Implement JSON token validation.
- [ ] Implement JSON → CSS generation.
- [ ] Add generated-file consistency checks.
- [ ] Add Changesets or equivalent independent package versioning.
- [ ] Add GitHub Actions for typecheck/build/package validation.
- [ ] Website deployment pipeline on Alibaba Cloud Yunxiao Flow (staging by push on develop, production by merge request merged into main) over SSH + rsync; baseline in the remote deployment section of `docs/LOCAL_DEVELOPMENT.md`.
- [ ] Prepare npm publishing for the `@veyra-ui` scope (secrets only in CI settings).

- [x] Rename the class prefix `dsg` → `fg` and the user-facing theme name to 「平面玻璃」/「Flat Glass」.
- [x] Rename the package to `@veyra-ui/theme-flat-glass`.
- [x] Add a dev-only architecture tree page (theme / sub-theme / content / plugin).
- [x] Simplify the theme detail page (remove install band and standalone app-fit section; hero shows app-fit cards).
- [x] Neutral smoked hover glow with a subtle layered lift.
- [x] Explicit `smoked` palette scope so the default palette can be nested inside another palette.
- [x] Show the available palettes in the gallery and annotate every sample snippet with its `data-palette` (only for palette-driven material elements; Element Plus samples use a `<section data-palette>` wrapper).
- [x] Neutral smoked focus ring (`--fg-focus-light` / `--fg-focus-halo`).
- [x] Apply the glass material and inner rim to more Element Plus surfaces (card, dialog, drawer, message, notification, popper).
- [x] Rename the theme route to `/themes/flat-glass` and the internal material ids to `flat-glass`.
- [x] Quick start stays below the hero on the theme detail page and now has its own three usage tabs: per-mode install command, entry import order and first component snippet (Native CSS / Element Plus / Arco Design Vue), plus one shared block for the three peer color palettes. The selected mode is mirrored into the detail page's own `?mode=` but is **not** propagated to the component gallery (its usage tab is independent page-local state; only the gallery's own `?mode=` deep link seeds it).
- [x] Map Element Plus `--el-*` variables to the palette hooks so scoped palettes repaint third-party widgets.
- [x] Document Rose palette usage (import → scope class → mixed palettes on the material page).

## Optional — Theme editor
Parked as an optional item; it depends on real demand. Safe boundary: hue, luminance, edge-light alpha and radius are editable; layer order, light direction and the no-blur rule stay locked.
- [x] Compose the glass background per component so multiple palettes can coexist (scoped palette classes).
- [ ] Parametric CSS-variable generation (hue / luminance / edge alpha / radius).
- [ ] Live preview plus CSS / JSON export.
- [ ] Save, name and share palette presets.

## V1.3 — Additional adapters
- [x] Arco Design Vue CSS adapter (`@arco-design/web-vue >=2.50.0 <3`): Button / Divider / Table / Skeleton, semantic token mapping, Vue-specific fixed colors, overlay tokens and three peer color palettes.
- [ ] Evaluate an Arco Design React adapter separately — `@arco-design/web-react` renders different DOM (Skeleton / Divider / popups), so the Vue adapter cannot be reused.
- [ ] Evaluate Ant Design adapter.
- [ ] Evaluate Naive UI adapter.
- [ ] Validate React usage with the native CSS entry.
- [ ] Figma token/style mapping.
- [ ] Assess SwiftUI and Android Compose implementation requirements.

## Deployment checklist
- [x] `pnpm install` succeeds on the target machine.
- [x] `pnpm typecheck` succeeds.
- [x] `pnpm build` succeeds.
- [x] `apps/showcase/dist` is generated.
- [x] Static host is configured with SPA history fallback (`try_files $uri $uri/ /index.html` on both server blocks).
- [x] Check root and nested routes on the deployed domain — verified on the origin with `curl -k --resolve <host>:443:127.0.0.1`; public access still needs the ICP filing.
- [x] Decide the staging hostname (`test.cursortrial.top`) and the code repository host (Yunxiao Codeup `veyraui`).
- [x] Confirm the build cluster (2026-11-09 console check, **re-confirmed 2026-11-11**): the region site **does** have Yunxiao public build clusters — `public/cn-beijing` under the 「云效默认」 group (also Beijing / Hangzhou / Hong Kong, China). No VPC-hosted cluster and no NAT gateway are needed. The earlier 31-minute 「申请运行环境」 stall came from a custom Docker Hub image failing to pull. **2026-11-11 second correction:** `China-Build-Node22` is only the visual-editor's image *display name*, not a valid YAML image address — `veyra-staging` #7 stalled 17 min with empty logs and was cancelled. YAML must use the full public image address `build-steps-public-registry.cn-beijing.cr.aliyuncs.com/build-steps/alinux3:latest` (per the official 「流水线任务 jobs」 doc), plus an official `SetupNode` step since alinux3 has no Node 22. `#6`'s `request runtime success.` only meant scheduling succeeded before a manual cancel, not that the image was usable. Beijing cluster egress IPs: `47.93.89.246`, `47.94.150.17` (add `/32` to TCP 22; keep the older VPC-plan IPs as fallback).
- [x] Add organization egress IPs `47.94.144.69/32` and `39.107.96.88/32` to the ECS security group for TCP 22; if builds reach the ECS over the VPC network, narrow the rule to the VPC CIDR instead.
- [x] Serve `index.html` with no-cache and hashed assets with long cache lifetimes.
- [ ] Complete the Alibaba Cloud ICP filing for `cursortrial.top` (decision A, 2026-11-09; the Hong Kong migration plan was dropped on cost). Precondition (official wording, 2026-11): China-mainland node, **prepaid**, **cumulative purchase duration > 3 months** — explicitly independent of the remaining term, so a nearly-expiring instance still qualifies while a pay-as-you-go one does not — plus public bandwidth purchased. Each ECS grants 5 free filing codes, one domain per code. Full runbook: `docs/ICP_FILING.md`.
- [ ] Show the ICP filing number in the site footer with a link to the MIIT query system once the filing is granted.
- [ ] Complete the public-security (公安联网) filing on the national security platform within 30 days after the ICP filing is granted — a separate obligation from the ICP filing.
- [x] Create both YAML pipelines in Flow and configure their four variables each (`DEPLOY_KEY_B64` encrypted). Both consoles now carry the same corrected YAML: full alinux3 image address, `SetupNode` with `customNodeVersion: "22.22.2"`, and a dnf/yum rsync install. `veyra-staging` (id `1408574`) triggers on `develop` push and is verified end to end; `veyra-prod` (id `1408575`) triggers on `mergeRequestMerged` into `main`. Resource IDs: Codeup service connection `kd14niw97xy6mhfy`, Beijing public cluster `public/cn-beijing`.
- [x] Publish and roll back by hand through the real release contract (`scripts/ci-publish.sh` → `scripts/deploy.sh`: atomic symlink swap, health-checked, auto-rollback on failure, 5 releases retained). See `docs/DEPLOYMENT.md`.
- [x] Verify the first pipeline-driven deployment end to end: staging `veyra-staging` #9 (2026-11-11, 1m26s, `develop` push) and prod `veyra-prod` #2 (2026-11-11, 1m44s, triggered by merging MR #1 `develop → main` with Fast-forward-only). Both switched `current` to `9852df58…` (owned by `deploy-staging` / `deploy-prod`) with all health checks 200. Note: `main` is a protected branch — direct pushes are rejected (`PermissionDenied`), so production releases must go through a merge request. Cloudflare cache invalidation after a release remains unverified until the ICP filing is granted.
