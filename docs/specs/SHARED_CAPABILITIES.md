# 共享设计能力、实验台与物料扩展规范（Shared Capabilities）

> **职责边界**：规定 VEYRUI 独立共享交互动效包 `@veyra-ui/effects` 的长期管理制度、13 个二级分类扩展标准、光影语义契约、动效设计实验台规范、主题轻量适配层与独立发布规则以及组合设计红线。

---

## 1. 共享能力管理核心约定

1. **独立可发布包、零外部依赖**：所有共享交互与动效能力集中维护于独立 NPM 包 `packages/effects/`（`@veyra-ui/effects`，`publishConfig.access = "public"`，`sideEffects: ["**/*.css"]`），采用纯 ESM + 按需子路径 CSS / Web Animations API / Canvas 2D / 程序化内联 SVG 滤镜实现，严禁引入 Vue、React 或 Element Plus 依赖，支持脱离任何 VEYRUI 主题独立安装与 Tree Shaking。
2. **真实可运行，零占位能力**：每项注册能力必须对应真实的 JS 引擎（及可选 CSS），支持 `updateConfig()` 实时参数更新、完整 `detach()` 生命周期清理以及 `prefers-reduced-motion` 安全降级。
3. **按语义而非按名称判定等价**：能力去重与复用按「分类 + 触发方式 + 作用区域/运动路径 + 运动模型 + 参数契约」综合评估；视觉、路径或交互语义不同的能力必须独立实现，颜色、速度、尺寸等风格差异通过参数预设（`presets`）与主题配置（`capabilities.config.json`）表达。
4. **共享不改变分类归属**：每项共享能力必须严格归属 `@veyra-ui/core/taxonomy` 的 13 个权威 `interaction-motion` 二级分类（指针与拖拽手势、组合交互流程、基础动效、微交互动效、物理动效、转场动效、滚动动效、文字动效、光影特效、材质特效、粒子特效、背景特效、空间与图形特效）。
5. **跨主题可复用的动效一律进入共享库**：不得以主题专属 Vue 组件承载可复用动效。例如「橡胶段」(`interaction-motion.micro.goo-indicator`，微交互动效) 以框架无关的 `attachGooIndicator` / `mountGooIndicator` 提供，主题仅通过 `capabilities.config.json` 传入材质类（如 `fg-glass`）、色值与时长；展示站的 `GooIndicator.vue` 只是其 Vue 适配薄层。导航栏、分段控制器等组件仅「引用」该能力，不复制实现。

---

## 2. 光影特效语义边界契约（五类独立实现）

在 `interaction-motion / 光影特效` 下，严禁将以下 5 类具有不同光源区域与运动路径的能力合并：

| 能力 ID | 中文 / 英文名 | 作用区域与路径 | 触发与运动模型 | 核心可调参数 |
| --- | --- | --- | --- | --- |
| `interaction-motion.lighting.pointer-glow` | 指针跟随聚光 · Cursor Spotlight | 组件**内部表面**径向光斑随指针移动 | `pointer` / `pointer-mapped` | `color`, `radius`, `intensity`, `spread`, `followSpeed`, `blendMode` |
| `interaction-motion.lighting.lumen-rim` | 交互轮廓流光 · Interactive Lumen Rim | 四层离屏高斯辉光 + 圆角周长参数化流光弧沿**组件圆角轮廓**二阶弹簧跟随，含点击脉冲与边缘漫射洗光 | `pointer` / `spring` (Canvas 2D) | `color`, `haloRadius`, `intensity`, `arcSpan`, `washStrength`, `restGlow`, `stiffness`, `damping`, `clickFlash` |
| `interaction-motion.lighting.border-beam` | 环绕边框流光 · Border Beam | 光束不依赖指针，沿组件边框轮廓**自主环绕巡航** | `time` / `keyframe` (`@property`) | `color`, `secondaryColor`, `durationMs`, `beamLength`, `borderWidth`, `glowSpread`, `direction`, `opacity` |
| `interaction-motion.lighting.laser-glow` | 表面扫光 · Surface Shine | 单次斜向反光带快速**掠过表面**，表现镀膜反光 | `hover` / `focus` / `keyframe` | `durationMs`, `skewDeg`, `bandWidthPercent`, `highlightColor`, `opacity` |
| `interaction-motion.lighting.scan-light` | 激光扫描 · Laser Scan | 定向激光扫描线沿垂直/水平轴**周期或单次巡检** | `time` / `state` / `keyframe` | `direction`, `durationMs`, `beamSize`, `opacity`, `insetPercent`, `lineColor`, `glowColor`, `loop` |

---

## 3. 能力注册表契约（`registry.json` v2.0）

每项能力在 [packages/effects/registry.json](../../packages/effects/registry.json) 中必须通过 [capability-registry.schema.json](../../packages/effects/schemas/capability-registry.schema.json) 校验并声明：

| 字段 | 要求 |
| --- | --- |
| `id` / `version` | 语义唯一 ID（如 `interaction-motion.lighting.lumen-rim`）与语义版本号 |
| `category` / `subcategoryId` / `subcategory` | 严格对齐 `@veyra-ui/core/taxonomy` |
| `designSource` / `scenarios` | 标明设计来源（`original` / `reconstructed` / `adapted`）与中英文适用场景说明 |
| `entrypoints` | 真实存在的 JS / CSS 源码相对路径 |
| `triggers` / `motionModel` | 触发机制与运动/渲染模型（`pointer-mapped` / `spring` / `tween` / `keyframe` / `physics-particle` / `procedural`） |
| `parameterContract` | 完整参数 Schema：类型（`number`/`string`/`color`/`boolean`）、控件（`slider`/`number`/`color`/`select`/`segmented`/`switch`/`text`/`easing`）、中英文标签与描述、默认值、单位、范围与步长 |
| `presets` | 至少 2 套具有清晰设计意图的命名预设（如克制、柔和、弹性、快速、强烈或主题风格预设） |
| `applicableCarriers` | 适用载体列表（`Button` / `Card` / `Icon` / `Container` / `Navigation` / `List` / `ScrollBox` / `Text`） |
| `dependencies` / `usedByThemes` | 传递依赖图与实际引用该能力的主题列表（由构建脚本双向强校验） |
| `compositionConstraints` | 同节点伪元素冲突、Transform 竞争、裁剪风险等组合约束 |
| `fallbackStrategy` / `lifecycle` | 减弱动效、触屏与无 JS 降级策略，以及 `attachApi` 与清理说明 |

---

## 4. Motion Studio 交互与动效工作台规范（`/interaction-motion`）

- **全局定位**：顶栏公开入口（独立于具体主题，**不是 UI 主题的额外一级分类**），采用专业设计工具信息架构，严禁在页面底部使用 `section.lab-bundles` 等纵向堆积能力 ID 的卡片区块。
- **双模块信息架构**（通过顶部模块切换与 `?tab=library|studio` 联动）：
  1. **能力资源库（Effects Library · `EffectsLibrary.vue` + `EffectPreviewCard.vue`）**：
     - 左侧 13 个权威二级分类树形目录与数量统计；右侧资源卡片网格，支持关键词检索与应用场景筛选；
     - 卡片默认仅展示真实预览舞台、能力名称与简短说明，技术 ID/版本/依赖按需点击展开；
     - **预览性能与资源释放红线**：资源卡片仅在悬停/交互时按需挂载真实 `@veyra-ui/effects` 引擎，离开或卸载时立即执行 `detach()`，严禁同时空转全部能力动画。
  2. **动效设计工作台（Motion Studio · `CapabilityWorkbench.vue`）**：
     - 专业三栏布局（左：紧凑能力目录；中：实时画布与左上角按需载体 HUD + 正交双层「行为与程度 / 主题风格」预设条 + 单一无重复「能力说明 / 组合与降级 / 开发映射与代码」标签；右：跟随官网深/浅模式自动切换蓝紫/暖珀配色的分组折叠参数检查器），左右侧栏支持独立滚动与折叠；
     - 支持播放/暂停/重播/复位、辅助可视化、**A/B 两组参数同屏实时对比**与预设管理；
     - 实验台调参与本地自定义预设（`localStorage`）与共享默认值、已有主题配置完全隔离。
- **统一六维物料内容结构**：每项共享能力按 `Overview`（设计语义与场景）、`Playground`（实时画布与控制）、`Parameters`（分组参数编辑）、`Presets`（默认/内置/主题/自定义预设）、`Integration`（主题引用/依赖/组合限制）、`Development`（安装/API/类型/代码/生命周期）组织，按场景分栏或按需展开。
- **参数 Schema 语义分组与检查器（`ParameterSchemaForm.vue` + `EasingCurveEditor.vue`）**：
  - `parameterContract` 支持 `group`（`trigger` 触发条件 / `motion` 运动模型 / `visual` 视觉表现 / `timing` 时间控制 / `spatial` 空间控制 / `advanced` 高级设置）、`order`、`advanced` 与 `visibleWhen` 条件显隐；
  - 检查器仅渲染当前能力适用的分组，支持分组折叠、高级设置按需展开、单参数/单分组/全部重置以及可视化贝塞尔缓动曲线编辑，变更通过 `handle.updateConfig()` 立即同步至画布与开发映射代码。

---

## 5. 独立共享包、主题轻量适配与多主题共享

1. **主题声明与依赖**：各主题在 `package.json` 的 `dependencies` 中声明兼容版本范围的 `@veyra-ui/effects`（工作区内使用 `workspace:^`，发包时自动解析为 `^x.y.z`），并在 `packages/theme-<id>/capabilities.config.json` 中仅声明所需能力 ID、设计来源、主题专属参数与载体，同步维护 `packages/effects/registry.json` 的 `usedByThemes` 与 `theme-manifest.json`。
2. **零内联轻量适配层生成**：执行 `node scripts/build-theme-capabilities.mjs`：
   - 自动解析传递依赖闭包并按 `parameterContract` 校验参数边界；
   - 仅生成轻量参数适配层 `dist/capabilities.mjs`（按需 `import` 目标能力的 `@veyra-ui/effects/<subpath>` 并绑定主题预设）、`dist/capabilities.d.mts`、`dist/capabilities.css`（按需 `@import '@veyra-ui/effects/<subpath>.css'`）与 `dist/capabilities-manifest.json`；
   - **严禁将共享引擎 JS 源码或运行时 CSS 内联复制到主题包**；多主题安装在同一项目中自动共享同一兼容版本的 `@veyra-ui/effects`，同时各自参数与视觉完全隔离。
3. **独立安装与按需引用**：外部应用可脱离任何 VEYRUI 主题单独执行 `pnpm add @veyra-ui/effects`，通过 `@veyra-ui/effects/<subpath>` 与 `@veyra-ui/effects/<subpath>.css`（或根目录 `@veyra-ui/effects` + `@veyra-ui/effects/css`）按需引入并享受原生 Tree Shaking。
4. **主题页自动呈现**：主题详情的 `interaction-motion` 栏目通过 `ThemeInteractionMotionSection.vue` 自动按官方二级分类展示本主题实际引用的能力与参数预设，并提供直达 `/interaction-motion?capability=<id>` 的调试入口。

---

## 6. 物料扩展与组合设计红线

1. **扩展标准步骤**：新增共享能力时必须同步更新 ① `packages/effects/src/<name>.{mjs,css}`、② `packages/effects/src/index.mjs` + `index.css` + `index.d.mts` + `package.json`（子路径导出）、③ `packages/effects/registry.json`、④ `scripts/build-theme-capabilities.mjs`（`EXPORT_MAP`）、⑤ `apps/showcase/src/data/sharedCapabilities.ts`（`HELPER_NAME_BY_ID`）与 `CapabilityPreviewStage.vue`。
2. **伪元素与 Transform 互斥**：
   - `pointer-glow`、`scan-light`、`laser-glow` 均占用 `::after`，`border-beam` 占用 `::before` + `::after`，`liquid-refraction` 占用 `::before`，`lumen-rim` 挂载独立外溢 `<canvas>`——严禁在**同一 DOM 节点**叠加冲突光影/材质特效，组合时必须使用外层/内层双节点隔离；
   - `magnetic`、`spring`、`edge-snap-drag`、`press-ripple`、`tilt-3d` 均写入 `transform`，同一节点禁止同时挂载两项以上 Transform 驱动器；
   - 禁止在父子嵌套节点同时开启 `magnetic`；
   - `overflow: hidden` 能力（如 `pointer-glow`、`press-ripple`）不得直接包裹未 Teleport 的行内弹层（`ElSelect` / `ElTooltip`）。
3. **既有主题零破坏**：新增或调整共享能力时，必须运行 `node scripts/build-theme-capabilities.mjs --check` 与 `tests/theme-architecture-v2.test.mjs`，确保 Flat Glass V5 已验收材质参数、既有主题参数预设与构建产物体积不被意外污染。

### 空间粒子背景（2026-12-02）

`interaction-motion.particle.particle-field` 是独立于点击/轨迹粒子 `particle-burst` 的持续背景能力。唯一引擎位于 `packages/effects/src/particle-field.mjs`，公开子路径 `@veyra-ui/effects/particle-field`，不依赖 Vue、不内联到主题引擎。Showcase 的 `LandingParticles.vue` 只负责挂载、配色同步和生命周期，不包含渲染算法。背景不拦截点击，提供离屏/后台暂停、低动态静态帧及无 WebGL2 渐进降级。它不会自动增加各主题已有物料条目。
