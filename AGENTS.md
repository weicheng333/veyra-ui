# AGENTS.md — Veyra Design System (VEYRUI)

## 1. 项目定位

**Veyra UI (`@veyra-ui`)** 是面向多主题、框架无关的 UI 设计体系 Monorepo；`apps/showcase` 是官方展示与设计实验台（Vue 3 + TypeScript + Vite）。

## 2. 规范导航（按任务直达，零重叠单一事实源）

开工前按任务直接打开对应规范，严禁凭旧版习惯或历史残留自行扩展规则：

| 任务场景 | 权威文档 | 职责边界 |
| --- | --- | --- |
| 包边界、依赖方向与独立发布 | [ARCHITECTURE.md](docs/specs/ARCHITECTURE.md) | Monorepo 分层、数据流唯一事实源、`@veyra-ui/effects` 独立共享动效包与多主题发布契约 |
| 分类判定、主题清单与页面展示 | [TAXONOMY_AND_SHOWCASE.md](docs/specs/TAXONOMY_AND_SHOWCASE.md) | 对齐 VEYRUI 分类字典`（五个一级目录；组件下十个二级分组）、组件命名/粒度/跨主题 `semanticId`、建设策略（核心四向：基础规范/视觉材质/交互与动效/组件；页面模板需求驱动、无物料自动隐藏）、准入/拆分/守恒、正反判定例、展示红线与语义审查清单 |
| 共享动效独立包、Motion Studio 与按需引用 | [SHARED_CAPABILITIES.md](docs/specs/SHARED_CAPABILITIES.md) | `@veyra-ui/effects` 独立 NPM 包、13 类共享交互动效管理、5 类独立光影语义、参数语义分组 Schema、双模块 `/interaction-motion` Motion Studio（能力资源库/三栏工作台）、主题轻量适配层与组合互斥 |
| 主题衍生、组件适配与组合校验 | [THEME_EXTENSION.md](docs/specs/THEME_EXTENSION.md) | 九维设计语言分析、主题组件 CSS、按需动效接入、原创组件衍生与接口规范、组合校验与视觉锁 |
| AI 新主题分析与规范接入（Skill） | [veyra-theme-onboarding](.agents/skills/veyra-theme-onboarding/SKILL.md) | 根据原始主题物料分析九维特征、校准组件与动效参数、严格对齐 7 项基础规范（不含图标）与 82 项标准组件池并构建可展示主题包 |
| 架构重建阶段路线 | [REBUILD_PLAN.md](docs/specs/REBUILD_PLAN.md) | 旧规范清理对照、有效资产盘点与三阶段重建计划 |
| 开发与运维指南 | [LOCAL_DEVELOPMENT.md](docs/guides/LOCAL_DEVELOPMENT.md) · [DEPLOYMENT.md](docs/guides/DEPLOYMENT.md) | 本地运行、CI/CD、ECS 原子发布与回滚 |

组件封装与主题样式使用 [COMPONENTS_AND_THEME_CSS.md](docs/specs/COMPONENTS_AND_THEME_CSS.md)。

## 3. 不可违反的核心红线

1. **分类唯一权威**：保留五个一级目录。仅「组件」按 Element Plus 对应版本官方七组与 VEYRUI 三组维护，其他四个一级目录不变。组件分类以 `@veyra-ui/core/taxonomy` 为唯一来源。
2. **禁止平行/合并分类目录与错误归并**：所有主题页面按权威字典的二级分类渲染，`designSource` 仅作来源徽章；严禁按 `pointermove` 或名称合并语义不同的能力（如指针跟随聚光 vs 指针跟随边缘高光）；严禁拆散并丢弃完整业务/系统组件主体；空分类自动省略，不凑数；页面模板为需求驱动，不主动通用化扩展或填充样例（详见 TAXONOMY_AND_SHOWCASE §1.5；`布局与区块` 与基础规范中的 `图标`、`阴影`、`透明度`、`空间与响应式` 已删除），Grid/Container/Space/Splitter 等布局组件及间距/尺寸规范必须完整保留。
3. **共享交互动效独立包与零内联重复**：`packages/effects`（`@veyra-ui/effects`）为可独立安装、独立发布、零外部依赖的共享交互动效 NPM 包（纯 ESM + 按需 CSS + 完整子路径导出 + `"sideEffects": ["**/*.css"]` Tree Shaking），可脱离任何 VEYRUI 主题单独使用。各主题包通过 `dependencies` 声明 `@veyra-ui/effects` 并经 `scripts/build-theme-capabilities.mjs` 生成轻量参数适配层（`dist/capabilities.{mjs,d.mts,css}`），严禁将共享引擎源码或 CSS 重复内联打包进主题包；多主题共享同一兼容版本并保持参数与视觉完全隔离。
4. **主题组件一体封装、优先复用与平级配色**：各 `@veyra-ui/theme-*` 主题包基于 Vue 3 与 Element Plus 直接封装并导出本主题的 `V*` 组件套件（保留全部 Element Plus 原生接口，并在组件生命周期内自管理主题专属动效与逻辑如 Soft Relief Lumen）；不考虑多平台与跨组件库抽象。**新建或组合复合/模式组件时，必须优先复用本主题已封装的 `V*` 基础组件（如用 `VInput` 承载命令面板触发搜索框，用 `VButton` / `VIcon` 承载操作与图标），禁止跳过已有组件用原生 HTML 节点重新手搓同类外观与焦点样式。** Flat Glass 的 `smoked` / `rose` / `polar-lavender` 为平级 `data-theme` 配色；页面主题家族由 HTML 的 `data-veyra-theme` 指定，不设独立页面或专属样例。
5. **官网公共界面风格统一（柔感浮雕 + Element Plus + 共享动效）**：`apps/showcase` 官网外壳与公共页面（`/`、`/themes`、`/interaction-motion`、`/guides/integration` 及主题 UI Kit 外部导航/抽屉，不含主题包内部预览舞台与场景样板间）**强制统一使用 `@veyra-ui/theme-soft-relief`（柔感浮雕）设计语言**：
   - 官网壳层与公共页面控件（`VConfigProvider`、`VButton`、`VSelect`、`VOption`、`VInput`、`VInputNumber`、`VSegmented`、`VSlider`、`VSwitch`、`VColorPicker`、`VDrawer`、`VIcon` 等）必须从 `@veyra-ui/theme-soft-relief` 导入，严禁混用 `@veyra-ui/theme-flat-glass` 等其他主题包组件（仅 `/interaction-motion` 的多主题对照预览画布可在局部隔离容器内加载目标主题样式进行预览）；
   - 官网配色、下拉浮层与焦点高亮严格跟随官网 `siteThemeMode`（`light` 琥珀金 / `dark` 靛蓝紫）主旋律；
   - 官网交互动效与轮廓流光统一复用 `@veyra-ui/theme-soft-relief` 内置增强器 / `engine` 与 `@veyra-ui/effects`，图标统一复用 `@element-plus/icons-vue`。
6. **主题详情页风格与组件自洽**：进入具体主题的 UI Kit 详情页（`/themes/<themeId>/components`）后，页面顶栏、返回按钮、表单、切换器、示例与弹窗等必须严格遵循**当前所选主题的视觉语言与该主题自身导出的 `V*` 组件**（仅明确依赖原生 DOM/CSS 实现的专属动效载体如点阵开关/分段滑块可保留原生节点），图标统一使用 `@element-plus/icons-vue` + `<VIcon>`，严禁用纯文本箭头或字符替代图标，亦不得在基础规范中生成已移除的「图标」子类。
7. **已批准视觉锁**：未经明确审查，不得改动 Flat Glass V5 已验收材质参数（七层背景层序、左上/右下亮与右上/左下暗对角光照、禁用 `backdrop-filter`）。
8. **通用前端与安全约束**：
   - 图标统一复用 `@element-plus/icons-vue`，禁止新增未经批准的图片或独立 SVG 资源文件；
   - `vue-i18n` 文案严禁以 `@`、`$`、`|` 开头（防止链接语法崩溃）；
   - 标题禁止用 `<br />` 强行折行，短标题单行展示（`white-space: nowrap` 或 `.title-nowrap`）；
   - 新主题分析与构建必须遵循项目内 [veyra-theme-onboarding](.agents/skills/veyra-theme-onboarding/SKILL.md) Skill 规范：禁止跳过源码盘点与白名单裁决，标准组件外的新增组件未获用户明确声明前严禁擅自扩类。
9. **Git 分支与发布**：本地工作从 `develop` 切短命分支（`feat/`、`fix/`、`docs/`、`refactor/`、`chore/`）；`develop` 推送触发 staging，`main` 受保护仅通过 MR 合并触发 prod（详见 [DEPLOYMENT.md](docs/guides/DEPLOYMENT.md)）。

每个主题必须生成并导出 `VNavTabs`，归入「组件 → 常用交互模式 → 标签式导航」；以分类字典中的 `requiredThemeExport` 和设计系统校验为准。

## 4. 常用命令

- `pnpm dev` — 启动本地 Showcase（`localhost:5173`）
- `pnpm check:design-system` — 运行静态卫生、分类字典、共享能力打包、组合规则与元数据校验
- `pnpm typecheck` — 全仓 TypeScript 校验
- `pnpm build` — 运行静态检查并构建产物
- `node scripts/build-theme-capabilities.mjs` — 重新生成各主题 `@veyra-ui/effects` 轻量适配层与构建清单

## 5. 任务交付底线

完成改动后必须同步更新对应主题的 `classification-trace.json`（守恒追溯），对照 [TAXONOMY_AND_SHOWCASE.md](docs/specs/TAXONOMY_AND_SHOWCASE.md) 第 6 节完成语义审查，并汇报：变更文件列表、实际执行并观察到的验证结果（命令输出与浏览器实测），以及明确的未验证范围；未经真实运行不得宣称视觉或交互通过。
