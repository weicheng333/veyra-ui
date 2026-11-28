# Roadmap — V1 onward

This roadmap intentionally excludes the previously discussed new-style creation workflow and image-to-code reconstruction history. Those topics are postponed.

## Phase 1 — Official portal and first theme (V1, implemented)
- [x] Consolidate Quick Start and discovery in the component gallery, retire the standalone theme detail and admin template, and simplify the theme catalog.
- [x] Rebalance the admin scene around one glass asset panel, with quiet supporting data and narrow-screen navigation.
- [x] Align shared data-display and loading examples across Native CSS and Element Plus. Match skeleton layout and shimmer, unify the focus halo for inputs and selects.
- [x] Add Element Plus Tree, Pagination, Steps and Tabs to the Flat Glass gallery and verify the interactive states in Chrome.
- [x] Inventory the complete Element Plus Feedback category and add themed Alert, Message and Notification gallery samples.
- [x] Add Loading and MessageBox styling and gallery examples for Tooltip, Popover and Popconfirm.
- [x] Add themed Element Plus Checkbox, Radio, Slider, Input Number, Segmented, Result and Breadcrumb previews.
- [x] Complete the 82-entry Element Plus official catalog with one themed gallery example per entry.
- [x] Simplify the gallery and apply the Flat Glass material hierarchy to Element Plus controls, cards and overlays.
- [x] Combine Native CSS and Element Plus gallery samples into one categorized directory with a single preview per component.
- [x] Add flat Native CSS button variants and reuse the navigation indicator in the segmented gallery example.
- [x] Reconcile the gallery, scene navigation, material rules and adapter status across project and showcase docs.
- [x] Add standalone Smoked and Rose design-intent palette JSON files to match their shipped CSS.
- [ ] Validate the expanded adapter coverage across the supported Element Plus version range.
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

## Phase 2 — Token and component quality (V1.1)
Phase 2 (roadmap page) is complete. Details: `docs/reports/COMPONENT_QUALITY.md`.
- [x] Define JSON Schema for core tokens, theme tokens and component specs.
- [x] Complete Button, Input, Select, Card, List Item and Drawer specs.
- [x] Define size/density variants and interaction states.
- [x] Accessibility review: focus visibility, keyboard behavior, contrast, reduced motion.
- [x] Add a component preview state matrix.
- [ ] Lazy-load internal routes and Element Plus to reduce the landing page JavaScript bundle.
- [ ] Add a second theme slot so the style showcase can compare more than one visual language.

## Phase 3 — Build and release automation (V1.2)
- [ ] Implement JSON token validation.
- [ ] Implement JSON → CSS generation.
- [ ] Add generated-file consistency checks.
- [ ] Add Changesets or equivalent independent package versioning.
- [ ] Add GitHub Actions for typecheck/build/package validation.
- [ ] Website deployment pipeline on Alibaba Cloud Yunxiao Flow (staging by push on develop, production by merge request merged into main) over SSH + rsync; baseline in the remote deployment section of `docs/guides/LOCAL_DEVELOPMENT.md`.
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
- [x] Offer Native CSS and Element Plus quick-start tabs below the theme detail hero.
- [x] Map Element Plus `--el-*` variables to the palette hooks so scoped palettes repaint third-party widgets.
- [x] Document Rose palette usage (import → scope class → mixed palettes on the material page).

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
- [ ] Complete the Alibaba Cloud ICP filing for `cursortrial.top` (decision A, 2026-11-09; the Hong Kong migration plan was dropped on cost). Precondition (official wording, 2026-11): China-mainland node, **prepaid**, **cumulative purchase duration > 3 months** — explicitly independent of the remaining term, so a nearly-expiring instance still qualifies while a pay-as-you-go one does not — plus public bandwidth purchased. Each ECS grants 5 free filing codes, one domain per code. Full runbook: `docs/guides/ICP_FILING.md`.
- [ ] Show the ICP filing number in the site footer with a link to the MIIT query system once the filing is granted.
- [ ] Complete the public-security (公安联网) filing on the national security platform within 30 days after the ICP filing is granted — a separate obligation from the ICP filing.
- [x] Create both YAML pipelines in Flow and configure their four variables each (`DEPLOY_KEY_B64` encrypted). Both consoles now carry the same corrected YAML: full alinux3 image address, `SetupNode` with `customNodeVersion: "22.22.2"`, and a dnf/yum rsync install. `veyra-staging` (id `1408574`) triggers on `develop` push and is verified end to end; `veyra-prod` (id `1408575`) triggers on `mergeRequestMerged` into `main`. Resource IDs: Codeup service connection `kd14niw97xy6mhfy`, Beijing public cluster `public/cn-beijing`.
- [x] Publish and roll back by hand through the real release contract (`scripts/ci-publish.sh` → `scripts/deploy.sh`: atomic symlink swap, health-checked, auto-rollback on failure, 5 releases retained). See `docs/guides/DEPLOYMENT.md`.
- [x] Verify the first pipeline-driven deployment end to end: staging `veyra-staging` #9 (2026-11-11, 1m26s, `develop` push) and prod `veyra-prod` #2 (2026-11-11, 1m44s, triggered by merging MR #1 `develop → main` with Fast-forward-only). Both switched `current` to `9852df58…` (owned by `deploy-staging` / `deploy-prod`) with all health checks 200. Note: `main` is a protected branch — direct pushes are rejected (`PermissionDenied`), so production releases must go through a merge request. Cloudflare cache invalidation after a release remains unverified until the ICP filing is granted.

## 主题规范

Flat Glass 已迁入 UI Kit Showcase v1.1。四个模块和三套配色共用原展示路由，82 条官方条目可查阅，保留 Native CSS 对照。适配标记基于选择器和共享样式，逐组件全变体及跨 Element Plus 版本的回归矩阵尚未建立。[产物规范](../design-system/UI_KIT_SHOWCASE.md) · [适配覆盖](../themes/flat-glass/ADAPTER_COVERAGE.md)

Flat Glass 的主题元数据、组合规则与 Validator 已完成本地包验证，三套配色已完成 Chrome 桌面与移动验收。[主题与组合校验验收](../reports/DESIGN_SYSTEM_VERIFICATION.md)

通用设计规范已按四级组织，根目录 `AGENTS.md` 已接入，`pnpm check:design-system` 提供只读验收入口。[规范与验收范围](../design-system/UI_KIT_SHOWCASE.md)

### Foundations 重构与验收

九类物料已在 `/themes/flat-glass/components?section=foundations` 重构。继续使用原导航锚点、中英文、三套平级配色和现有 V5 参数。

| 模块 | 已交付 |
| --- | --- |
| Colors · Typography | 四组语义色板、复制和样例文字对比度；Aa、八级排版和使用同一 UI 字体的实际筛选表格。 |
| Iconography · Spacing & Sizing · Radius | 官方图标和可操作状态；按实际像素的间距标尺、双适配控件实测高度；圆角标尺和卡片、字段、对话框。 |
| Borders & Shadows · Effects | 分隔线、控件焦点和浮层阴影；真实 V5、渐变回退、背景切换和实际遮罩。 |
| Layout & Grid · Motion | 三列和列表详情，实时读取列数与间距；可触发控件反馈、浮层显隐、加载及减少动效。 |

本地生产构建在 Chrome 158 中通过 320、390、820、821、1440px 与三套配色的 15 种组合，另通过剪贴板、直接锚点、键盘焦点、减少动效以及组件画廊 Select 和 Drawer 的实测。设计系统检查 46 项、类型检查与构建通过。

后续将九个模块纳入 `pnpm check:design-system:browser`，覆盖 320、390、820、821、1280、1920px 与三套配色的 18 种组合。静态检查扩至 53 项，根构建先运行静态检查。人工截图清单与复测指令集中在 [浏览器回归与视觉审查](../../tests/fixtures/visual-baseline.md)。

Smoked 的弱化文字在表面底色上的样本对比度为 3.96:1，展板按普通文本目标标明差距。若后续调整该 Token，应单独复核主题和组件状态。更多浏览器、Element Plus 版本和其他 JSON／CSS 映射的一致性继续按需补验。

四个 UI Kit 分区已统一采用预览、工具栏和互斥详情面板。色块内显示 HEX、完整 Token 和复制图标，下方仅保留语义名称。基础物料的代码块按内容显示中英文标题。圆角面板说明 Native CSS 与 Element Plus 的圆角来源，示例代码与标尺轮廓逐项对应。快速开始及开发材质说明继续作为独立文档，组件演示本身的折叠行为继续由实际组件管理。[新版展示规范](../design-system/UI_KIT_IMPLEMENTATION.md#页面展示结构)

### UI Kit Showcase v1.2

独立预览子项分别提供「规范与适配」。四个颜色分组各自显示 CSS 映射，对比度随品牌主色与文字组展示。布局和外观切换同步更新当前预览的规范。

已按 v1.2 完成 Flat Glass 权威归属、四项 Foundations 引用、78 项组件预览、独立扫描光和金属高光，以及 Patterns & Examples 迁移。保留局部 Button、Card 外观切换。当前暂无满足独立 API 条件的扩展组件。[迁移审计](../reports/UI_KIT_V1_2_MIGRATION.md)

### 混合设计语言主题

Dark Minimal Glass 已接入主题设计元数据和材质应用策略。Solid / Glass 显示名称映射现有 CSS 配方。[主题设计规范](../design-system/THEME_DESIGN.md)

- [x] Unify the four Showcase sections under a sticky navigation and responsive material index. Use the seven v1.2 component categories and Element Plus navigation icons.

已接入 Component Appearance Capability Matrix，覆盖 82 项目录及原生 Button 对照。矩阵由主题策略、组件结构与配方生成，Showcase 根据验证状态提供切换。其余组件的逐项跨浏览器验证继续按改动范围补充。

- [x] Distinguish Foundation definitions from the actual Layout, Text, Space and Divider component behaviors and add targeted ownership and browser regression checks.

- [x] 接入按任务查规范与能力的开发入口，覆盖现有组件、国际化库及直接依赖变化的回归检查。

### 主题设计体系 v2.0 重构（六大分类、共享能力层、主题衍生与交接流程）

- [x] 统一对齐 `ui-theme-classification` 六大一级分类（Foundations / Visual Materials / Interaction & Motion / Components / Layouts & Blocks / Page Templates），建立 `theme-manifest.schema.json` 与动态清单驱动的 Showcase 导航与目录（空类自动省略，旧链接兼容）。
- [x] 完成 Flat Glass 存量物料重分类：剥离静态材质与动态光效，将 Scan Light / Laser Glow 迁入 `interaction-motion`，将组合与业务区块迁入 `layouts-blocks`。
- [x] 建立内部共享设计能力层（`packages/shared-capabilities` + `registry.json` + Schema 契约），实现 `pointer-track`、`magnetic`、`pointer-glow`、`scan-light`、`laser-glow` 框架无关能力与依赖/参数/冲突工具。
- [x] 建立构建期按需内联打包脚本（`scripts/build-theme-capabilities.mjs`）及第二参考主题 `@veyra-ui/theme-liquid-glass`，验证多主题参数隔离、传递依赖解析、未使用能力 Tree-shaking 及零内部依赖的独立 NPM 交付。
- [x] 在各主题 `interaction-motion` 栏目接入同源构建产物预览，并新增开发态 `/capabilities` 共享能力注册中心视图。
- [x] 建立主题设计语言分析与扩展机制（`THEME_EXTENSION.md`、`theme-extension-plan.json`、`composition-check.mjs`、双维度来源追踪），在 Flat Glass 下完成「主题配色切换器」与「流光设备控制面板」发散组件实现。
- [x] 建立面向 `ui-theme-classification` 标准分类包的交接规范（`DESIGN_HANDOFF.md`）与工程集成 Skill（`.agents/skills/veyra-theme-integration/` + CLI 检视脚本）。
- [x] **分类体系严格纠偏（6 大一级分类 + 63 个官方初始二级分类）**：建立唯一权威分类数据源 `@veyra-ui/core/taxonomy`，全量修正 `theme-flat-glass`、`theme-liquid-glass`、`flatGlassShowcase.json` 与 `componentSamples.ts` 的二级分类与归属关系，接入 `tests/taxonomy-validation.test.mjs` 自动化校验。
- [x] **建设共享交互与动效平台与设计实验台（`/interaction-motion`）**：升级 `registry.json` v2.0 参数 Schema 与 6 项框架无关能力（新增简谐弹簧 `spring`、磁吸作用范围 `range`、流光扩散 `spread` / 跟随速度 `followSpeed`）；新增公开全局「共享交互与动效」页面、实时预览舞台、Element Plus Schema 参数表单、隔离预设管理、开发代码映射及 `ThemeInteractionMotionSection.vue` 主题自动展示。
