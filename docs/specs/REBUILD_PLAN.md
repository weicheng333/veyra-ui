# 规范清理记录、有效资产盘点与三阶段架构重建计划

> **文档状态**：**阶段一（主题分类体系重建）已完成工程实现与验证**；阶段二与阶段三按计划推进。
>
> **可恢复备份**：清理前完整快照已保存为 Git 提交 `84295bf` 及附注标签 **`backup/pre-spec-reset-20261128`**。任何已移除的历史文件均可通过 `git checkout backup/pre-spec-reset-20261128 -- <path>` 一键恢复。

---

## 一、旧规范清理清单与冲突分析

### 1. 已备份并移除的废弃/冲突规范与门禁

| 类别 | 已移除路径 | 核心冲突与移除原因 |
| --- | --- | --- |
| **旧根指令与过时状态** | 旧 `AGENTS.md`（已全新重写）、`PROJECT_STATUS.md` | 混杂 v0.3 / v1.1 / v1.2 / v2.0 多代冲突规则（同时要求 7 类旧组件分组与 6 类新分类、引用已废弃路由与交接 Skill） |
| **旧设计系统规范** | `docs/design-system/UI_KIT_SHOWCASE.md`、`UI_KIT_IMPLEMENTATION.md`、`THEME_DESIGN.md`、`COMPONENT_APPEARANCE.md`、`SHARED_CAPABILITIES.md`、`THEME_EXTENSION.md` | `UI_KIT_IMPLEMENTATION.md` 仍硬性规定 Element Plus 7 分组、`Patterns` / `Application Examples`、9 模块 Foundations、v1.2 `Extended Component` 准入与 `Style Materials`；6 份文档间大面积职责重叠与互相打架 |
| **旧主题专属规范** | `docs/themes/flat-glass/THEME_SPEC.md`、`MATERIAL_TIERS.md`、`AI_COMPOSITION.md`、`ADAPTER_COVERAGE.md` | 残留 `Style Materials`、`UI Kit v1.2` 等过时概念（有效 V5 视觉锁与层级原则已无损提炼至新 `docs/specs/THEME_EXTENSION.md`） |
| **旧路由与外部移植交接** | `docs/guides/AGENT_ROUTING.md`、`docs/guides/DESIGN_HANDOFF.md`、`.agents/skills/veyra-theme-integration/` | 强绑定已废弃旧规范；外部 UI 主题移植 Skill 明确暂不建设 |
| **旧架构与历史日记文档** | `docs/architecture/ARCHITECTURE.md`、`docs/planning/PROJECT_CONTEXT.md`、`docs/planning/ROADMAP.md`、`docs/reports/**` | 充斥大量历史版本迭代细节（旧 11 样例、旧 4 栏目、旧 `/capabilities` 仅开发态等），持续误导 AI 沿用旧骨架 |
| **旧结构强绑定测试** | `tests/agent-routes.test.mjs`、`tests/foundations.test.mjs`、`tests/fixtures/foundations-browser/**`、`tests/fixtures/foundations-registry.mjs`、`tests/fixtures/visual-baseline.md` | 硬断言旧 9 模块 Foundations、2 块 Materials（B/C 表面强塞进 Glass）、5 块 Patterns、`.kit-derived = 2` 平行区，反向阻止彻底按 6 类 63 子类重构（其中通用的 CSS Token 语法与零多余图片资产检查已无损迁移至纯工程门禁 `tests/engineering-hygiene.test.mjs`） |

### 2. 保留的通用工程与运维约束

- `docs/guides/DEPLOYMENT.md`、`ICP_FILING.md`、`LOCAL_DEVELOPMENT.md`、`PLATFORM_USAGE.md`、`THIRD_PARTY_ADAPTERS.md`
- `.workflow/staging.yml`、`.workflow/prod.yml`、`scripts/ci-publish.sh`、`scripts/deploy.sh`、`scripts/deploy-local.sh`、`scripts/publish-npm.sh`
- `package.json`、`pnpm-workspace.yaml`、`pnpm-lock.yaml`、`turbo.json`、`tsconfig.base.json`、`.npmrc`、`.editorconfig`

---

## 二、保留的有效工程资产清单

以下现有代码与产物作为新架构的可复用工程资产完整保留（本阶段未改动现有 UI 运行实现）：

| 资产域 | 路径 | 现有能力与复用价值 |
| --- | --- | --- |
| **核心基础与分类字典** | `packages/core/`（`@veyra-ui/core`） | `--uds-*` 基础 Token/CSS、权威 5 类 54 子类字典（已裁剪） `taxonomy/ui-theme-taxonomy.json`、`taxonomy` / `theme-manifest` / `theme-extension` JSON Schema |
| **共享交互与动效包** | `packages/effects/`（`@veyra-ui/effects`） | 独立可发布的框架无关交互/动效/光影引擎包、Schema v2 注册表 `registry.json`、参数/依赖/冲突校验及组合检测 `composition-check.mjs` |
| **主题一：Dark Minimal Glass** | `packages/theme-flat-glass/` | 已验收 V5 平面玻璃七层无模糊 CSS 配方、`smoked`/`rose`/`polar-lavender` 三套平级配色 CSS 与 Token、Element Plus 完整 CSS 适配器、20 份组件规格、覆盖矩阵、离线组合校验器（`proposal-1`/`proposal-2`）、按需内联打包产物 `dist/capabilities.*` |
| **主题二：Soft Relief（柔感浮雕）** | `packages/theme-soft-relief/` | 第二旗舰主题（温润主义 · 微浮雕拟物，浅色/深色平级双模式 + Element Plus 适配），验证多主题共享能力参数隔离与 Tree-shaking |
| **前端官网与实验台底座** | `apps/showcase/` | Vue 3.5 + TS + Vite 6 + Vue Router 4 + Vue I18n 11 + Element Plus 2.14.7 + Element Plus Icons 2.3.2；已有 78 项 Element Plus 实时预览、Native CSS 对照、`MaterialShowcaseContainer` 展示容器、公开 `/interaction-motion` 实时设计实验台（`CapabilityPreviewStage` / `ParameterSchemaForm` / `CapabilityWorkbench`）及 `ThemeInteractionMotionSection` |
| **构建与验证基础设施** | `scripts/` & `tests/` | esbuild 能力内联构建脚本 `build-theme-capabilities.mjs`、覆盖矩阵生成器 `build-coverage.mjs`、元数据与校验器发布脚本 `build-validator-release.mjs`、离线包兼容测试 `package-compatibility.test.mjs`、组合校验与分类门禁测试 |

---

## 三、全新规范体系总览

以 `AGENTS.md` 为极简总入口，底层仅保留 **5 份零重叠核心规范**（`docs/specs/`）与 **5 份运维/平台指南**（`docs/guides/`）：

1. [ARCHITECTURE.md](ARCHITECTURE.md) — Monorepo 分层、包边界、依赖方向与独立交付架构
2. [TAXONOMY_AND_SHOWCASE.md](TAXONOMY_AND_SHOWCASE.md) — 5 类 54 子类唯一权威、细粒度主题清单契约、禁止平行/合并分组的展示规范
3. [SHARED_CAPABILITIES.md](SHARED_CAPABILITIES.md) — 共享能力源码、Schema v2、公开实验台与按需内联打包规范
4. [THEME_EXTENSION.md](THEME_EXTENSION.md) — 设计语言分析、组件适配、发散组件边界、组合验证与 V5 视觉锁
5. [REBUILD_PLAN.md](REBUILD_PLAN.md) — 本审查文档与三阶段实施路线图

---

## 四、后续三个建设阶段实施计划（待审查批准后执行）

> 外部 UI 主题移植 Skill 明确暂不建设，不在以下三阶段范围内。

### 阶段一：VEYRUI 分类字典 重建主题分类、物料注册与展示体系

**目标**：彻底解决当前 `foundations`、`materials`、`components`、`layouts-blocks` 的结构失真、平行区块与数据源割裂问题。

1. **统一细粒度主题物料清单（消除三处数据割裂）**：
   - 升级 `theme-flat-glass/theme-manifest.json` 与 `theme-soft-relief/theme-manifest.json`，使 `theme-manifest.json` 成为导航、分组、侧栏与锚点的唯一驱动源；
   - 解耦 `scripts/build-coverage.mjs` 与 `tests/metadata.test.mjs` 中的 `82 / 78` Element Plus 基线断言（只按 `adapterSource: 'element-plus'` 统计），允许组件目录平等容纳标准适配组件与主题自有组件。
2. **建设通用官方二级分类分组容器 `ThemeTaxonomySection.vue`**：
   - 将 `ThemeInteractionMotionSection.vue` 的模式推广至 `foundations`、`materials`、`components`、`layouts-blocks` 与侧栏索引，彻底取消手写分组标题和 DOM 扫描侧栏。
3. **逐项语义拆解存量主题物料**：
   - **基础规范（`foundations`）**：将旧 9 模块按官方 12 个二级分类拆清（`间距` 与 `尺寸` 独立、`边框` 与 `阴影` 独立、`透明度` 与画布效果边界清晰）；
   - **视觉材质（`materials`）**：Flat Glass 按 `玻璃`（V5 Glass）、`平面`（安静轻表面 + 凹槽实底，补齐真实 `#component-flat-surface` 锚点）、`金属`（金属高光）独立分组；Liquid Glass 按 `玻璃` / `平面` 独立分组；
   - **组件（`components`）**：彻底移除 `FlatGlassDerivedComponents.vue` 的平行大标题「主题发散组件」，将 `主题配色切换器` 并入 **系统功能**、`流光设备控制面板` 并入 **业务**，同步进入搜索与侧栏目录；Liquid Glass 组件页按 **基础** / **数据展示** 真正分组；
   - **布局与区块（`layouts-blocks`）**：移除自创标题「空间与功能区块」，对旧 `FlatGlassPatterns.vue` 5 个历史样张做语义拆解——保留真正的多组件区域区块并归入官方二级分类（`表单区块`、`导航区块` 等），将纯材质嵌套规则与单张扫描光/金属芯片载体样卡归回对应材质/动效的应用示例或组合规范，不硬凑业务区块。
4. **阶段一验收门禁**：
   - 升级 `tests/taxonomy-validation.test.mjs` 增加渲染层静态检查（禁止非官方分类标题、验证 `manifest` 锚点 100% 在页面存在、验证侧栏与官方二级分类一致）；
   - 重建全新 Playwright / 浏览器验收脚本，覆盖 Flat Glass 与 Liquid Glass 全部激活栏目及三套配色。

---

### 阶段二：完善共享设计能力管理与实时设计实验台

**目标**：在已有 `/interaction-motion` 基础上，将共享能力平台打磨为完整的跨主题设计工具与构建交付闭环。

1. **能力库扩展与抽象统一**：
   - 梳理现有可跨主题复用的交互/微交互/转场/材质特效原语（如 `GooIndicator` 液态胶囊指示器、`focus-halo` 等），按四维等价原则评估并纳入 `packages/effects`（保留不损精度的前提）；
   - 完善每项能力的 `updateConfig`、卸载清理、触屏与 `prefers-reduced-motion` 降级实测。
2. **实验台体验与工程映射升级**：
   - 强化 `/interaction-motion` 多主题预设对比视图（同屏对比同一能力在 Flat Glass 与 Liquid Glass 下的实际参数与表现差异）；
   - 支持直接从实验台复制/导出目标主题的 `capabilities.config.json` 补丁并在主题页实时验证；
   - 补齐离线 `pnpm pack` + 隔离消费者端到端打包验证。
3. **阶段二验收门禁**：
   - 全量共享能力通过 Schema v2 校验、边界值测试、实时调参/预设/导出浏览器实测及多主题 Tree-shaking 体积审计。

---

### 阶段三：建设主题衍生、组件适配与组合验证体系

**目标**：围绕「标准组件适配 + 发散组件设计 + 材质/嵌套/动效组合验证」建立可落地的工程验证闭环。

1. **标准组件适配矩阵升级**：
   - 将 `build-coverage.mjs` 生成的外观能力矩阵与 `theme-extension-plan.json` 中的交互能力适配矩阵打通为统一的 `Theme × Component × Material × Capability` 视图，为组件页提供统一的适配依据与排除说明。
2. **发散组件体系化验证**：
   - 在官方 `components` 二级分类下规范扩展 Flat Glass 与 Liquid Glass 的代表性系统/业务组件，确保所有衍生组件均标注双维度来源（`designSource` + `implementationSource`）且不触碰已验收 V5 视觉锁。
3. **组合与嵌套联合验证器**：
   - 打通材质层级校验（`proposal-2` validator）与共享动效冲突校验（`composition-check.mjs`），在构建期与 Showcase 组合示例中同时输出结构化诊断（玻璃嵌套、同节点 `::after` 冲突、父子磁吸冲突、内联浮层裁剪、减弱动效回退）。
4. **阶段三验收门禁**：
   - 通过全量组合正反测试用例、多主题隔离构建与离线消费者测试、全视口/全配色浏览器实测。
