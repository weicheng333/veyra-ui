# Roadmap — V1 onward

This roadmap intentionally excludes the previously discussed new-style creation workflow and image-to-code reconstruction history. Those topics are postponed.

## V1 — Official portal and first theme (implemented)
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
- [ ] Add standalone Smoked and Rose design-intent palette JSON files to match their shipped CSS.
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

## V1.1 — Token and component quality
Phase 2 (roadmap page) is complete. Details: `docs/reports/COMPONENT_QUALITY.md`.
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

## Optional — Theme editor
Parked as an optional item; it depends on real demand. Safe boundary: hue, luminance, edge-light alpha and radius are editable; layer order, light direction and the no-blur rule stay locked.
- [x] Compose the glass background per component so multiple palettes can coexist (scoped palette classes).
- [ ] Parametric CSS-variable generation (hue / luminance / edge alpha / radius).
- [ ] Live preview plus CSS / JSON export.
- [ ] Save, name and share palette presets.

## V1.3 — Additional adapters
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
- [ ] Complete the Alibaba Cloud ICP filing for `cursortrial.top` (decision A, 2026-11-09; the Hong Kong migration plan was dropped on cost). Precondition (official wording, 2026-11): China-mainland node, **prepaid**, **cumulative purchase duration > 3 months** — explicitly independent of the remaining term, so a nearly-expiring instance still qualifies while a pay-as-you-go one does not — plus public bandwidth purchased. Each ECS grants 5 free filing codes, one domain per code. Full runbook: `docs/guides/ICP_FILING.md`.
- [ ] Show the ICP filing number in the site footer with a link to the MIIT query system once the filing is granted.
- [ ] Complete the public-security (公安联网) filing on the national security platform within 30 days after the ICP filing is granted — a separate obligation from the ICP filing.
- [x] Create both YAML pipelines in Flow and configure their four variables each (`DEPLOY_KEY_B64` encrypted). Both consoles now carry the same corrected YAML: full alinux3 image address, `SetupNode` with `customNodeVersion: "22.22.2"`, and a dnf/yum rsync install. `veyra-staging` (id `1408574`) triggers on `develop` push and is verified end to end; `veyra-prod` (id `1408575`) triggers on `mergeRequestMerged` into `main`. Resource IDs: Codeup service connection `kd14niw97xy6mhfy`, Beijing public cluster `public/cn-beijing`.
- [x] Publish and roll back by hand through the real release contract (`scripts/ci-publish.sh` → `scripts/deploy.sh`: atomic symlink swap, health-checked, auto-rollback on failure, 5 releases retained). See `docs/guides/DEPLOYMENT.md`.
- [x] Verify the first pipeline-driven deployment end to end: staging `veyra-staging` #9 (2026-11-11, 1m26s, `develop` push) and prod `veyra-prod` #2 (2026-11-11, 1m44s, triggered by merging MR #1 `develop → main` with Fast-forward-only). Both switched `current` to `9852df58…` (owned by `deploy-staging` / `deploy-prod`) with all health checks 200. Note: `main` is a protected branch — direct pushes are rejected (`PermissionDenied`), so production releases must go through a merge request. Cloudflare cache invalidation after a release remains unverified until the ICP filing is granted.

## Veyrui Ecosystem · 七阶段路线图

本节扩展生态交付计划。上述 V1 发布与视觉历史继续作为原项目记录。[生态 PRD](VEYRUI_ECOSYSTEM_PRD.md) · [技术架构](../architecture/ECOSYSTEM_ARCHITECTURE.md)

第一批交付 Flat Glass 0.3.0 元数据、`proposal-1` 历史规则和本地 SQLite 原型。[第一批验收报告](../reports/IMPLEMENTATION_BATCH_1_REPORT.md)

第二批通过 D12、E21、E22、E23 的本地验收。D12 使用已批准的 `proposal-2` 判断实际玻璃承载层，并支持 `proposal-1` 重放。Engine 已验证项目生命周期与需求快照、来源权利与撤权、作业租约与隔离缓存。[第二批验收报告](../reports/IMPLEMENTATION_BATCH_2_REPORT.md)

第三批交付 D13 离线包入口与浏览器视觉基线、E24 引用绑定事务、E25 本地确认及 E26 基础服务；此后补验了真实 macOS 交互批准与取消。[第三批验收报告](../reports/IMPLEMENTATION_BATCH_3_REPORT.md)

第四批实现 E30–E32。GitHub 匿名元数据查询完成真实联调，Figma 和上传来源完成受控回放。统一检索通过音乐、金融标注样本与本地接口验收。真实授权 Figma 文件和 E40 字节导入等待后续验证。[第四批验收报告](../reports/IMPLEMENTATION_BATCH_4_REPORT.md)

第五批实现 E40–E41。本地 PNG 导入、授权交付、Receipt 和结构分析已通过真文件测试；外部字节及结构化来源采用受控回放。真实 Figma 联调仍待验证。后续任务等待授权。[第五批验收报告](../reports/IMPLEMENTATION_BATCH_5_REPORT.md)

第六批实现 E50–E52。按页参考包、蓝图校验和 Owner 管理事务通过本地自动化测试。Blueprint 的真实 macOS 批准、设为当前及撤回已通过，Phase 6 等待授权。[第六批验收报告](../reports/IMPLEMENTATION_BATCH_6_REPORT.md)

| 阶段与目标 | 范围及前置依赖 | 交付物 | 独立验收 | 风险与处理 |
| --- | --- | --- | --- | --- |
| 1 · Design System 扩展 | 以现有主题、20 份规格和材质规范作基线，建立只读 metadata 投影和组合规则 | 版本化主题/组件清单、规则、验证器及正反例 | 对独立玻璃与嵌套玻璃返回不同结果；批准的 V5、三配色、EP 弹层与现有导出回归通过 | 旧 schema 与既有字段不同；兼容读取并比较发布包 |
| 2 · Engine 基础 | 依赖已评审对象/接口契约，可与阶段 1 独立排期 | Workspace/Project（含项目列表与需求快照存取）、单 Owner 与项目绑定、来源注册、缓存、任务租约及 CLI | 用合成来源重试同一写入只产生一份结果，重启可续跑，同一 Owner 跨项目越权读取被拒 | 单机任务争用；记录负载再决定分库或独立 worker |
| 3 · 来源与检索 | 依赖 2，准备 GitHub 公开授权样本、Figma 授权文件及上传样本 | 三类首版来源、查询分解、排序及出处清单（Mobbin 可选） | 用户不提供链接也能按页面任务获得候选；测试失权、限流、零命中与单源失败 | 平台变更；停用相应能力并返回缺口 |
| 4 · 分析与布局提取 | 依赖 2–3 的授权快照 | Asset 导入、受控交付与回执、结构解析、截图证据、宿主推断提交接口 | 对照标注样本定位区域和层级；单图无法确认的交互/断点均标为推断 | 解析误判；保存原定位、方法与人工复核 |
| 5 · Blueprint Generator | 依赖 2–4 和可追溯需求；先用已记录的宿主决策样本验收 | 按页 Pack、页面图、导航、断点、决策记录、审核及 current 事务切换 | 同一主题生成音乐队列与金融流水两套不同交互；拒绝悬空引用，空证据有解释 | 退化为模板；按任务覆盖与理由验收 |
| 6 · Agent 与 MCP | 依赖 1、5，准备双宿主测试账户 | 独立 Skill、20 项工具 Schema、实施规格与 ValidationRecord、CLI/API 映射、宿主配置说明 | Codex 与 Claude Code 分别完成发现、选材、校验与导出；撤销文件授权后拒绝交付与视觉提取 | 宿主版本差异；协商能力并记录降级 |
| 7 · 端到端验证与发布 | 依赖 1–6、来源许可及独立发布授权 | 两领域演练报告、兼容矩阵、版本清单及回退指引 | 按 PRD 音乐样本从空 Workspace 到规格导出、历史改选；撤权素材不能导出，官网与主题包可独立构建；回退至前一契约版本可重放 | 服务或规则版本错配；固定包、规则及 Pack revision，分模块发布 |

阶段 1 冻结 CompositionNode 与规则诊断样本。阶段 2 建立隔离、撤权、清除和并发恢复测试；阶段 3 测量冷/热搜索，阶段 4 测量各格式解析上限，并分别提交预算供审核。阶段 6 以已审核的共同契约完成双宿主重放。阶段 7 汇总同一机器和样本条件下的回归结果，尚无批准阈值的性能指标记录为待验。详细方法见[本地非功能验收](../architecture/ECOSYSTEM_ARCHITECTURE.md#本地首版非功能验收)。

七阶段的正式开发任务与依赖见[工程开发任务书](IMPLEMENTATION_TASKS.md)。阶段 1 对应 D10–D13；阶段 2 对应 E20–E26，覆盖 Workspace 生命周期、来源、项目绑定和可信 Owner 确认；阶段 3 对应 E30–E32；阶段 4 对应 E40–E41；阶段 5 对应 E50–E52；阶段 6 对应 A60、E60、E61；阶段 7 对应 V70–V71。阶段 6 的校验留档同时锁定 validatorVersion、engineVersion 和 ruleVersion。

## Phase 6–7 页面工程交付（Approved，2026-11-21）

Phase 6 的 A60 交付宿主生成页面及浏览器修复流程，E60 交付规格存证和导出，E61 验证 Codex、Claude Code 的 MCP 数据调用。Phase 7 的 V70 要求音乐与金融两个真实页面样本通过浏览器验收，V71 交接可复现源码和结果，三个模块分别发布。Figma 实文件读取按可选连接器单列验收。
