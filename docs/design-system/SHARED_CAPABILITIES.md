# 共享设计能力管理规范（Shared Design Capabilities）

本文规范 VEYRUI 跨主题共享交互行为、物理动效、光影特效与可复用材质能力在源码层的组织、注册、主题参数化、展示与按需打包交付机制。

## 1. 架构定位

- **源码唯一事实源**：`packages/shared-capabilities/`（`@veyra-ui/shared-capabilities`，`private: true`，仅作为 Monorepo 内部源码层，**不作为外部消费者需单独安装的运行依赖**）。
- **框架无关实现**：纯 ESM + CSS 自定义属性，不依赖 Vue、React 或 Element Plus，支持 Vanilla / Vue / React 消费。
- **分类归属不变**：共享能力是工程复用机制，不改变物料在 `ui-theme-classification` 六大分类中的主归属（例如磁吸归 `interaction-motion / 物理动效`，扫描光、激光高光与指针流光归 `interaction-motion / 光影特效`）。

## 2. 注册表契约（`registry.json` v2.0）

每项共享能力必须在 `packages/shared-capabilities/registry.json` 登记并通过 `schemas/capability-registry.schema.json` 及 `tests/taxonomy-validation.test.mjs` 校验，包含：

- 唯一能力 ID（语义路径，如 `interaction-motion.physics.magnetic`）
- 分类与官方 `subcategoryId`（严格对齐 `@veyra-ui/core/taxonomy`）
- 版本、源码入口（`js` / `css`）、触发方式（`triggers`）与运动模型（`motionModel`）
- 参数 Schema（`parameterContract`：类型、UI 控件 `control`、中英文标签/描述、默认值、单位、上下限、步长 `step`、枚举及约束条件）
- 命名预设（`presets`：多套可直接切换的官方设计预设）
- 适用载体（`applicableCarriers`：`Button` / `Card` / `Icon` / `Container` / `Navigation`）与能力依赖图（`dependencies`，如 `magnetic` 与 `pointer-glow` 共同依赖 `pointer-track`）
- 引用主题清单（`usedByThemes`，构建期强制与各主题配置一致）
- 组合限制（`compositionConstraints`：如 `::after` 伪元素冲突、父子磁吸叠加冲突）
- 降级策略（`fallbackStrategy`：`reducedMotion`、`touchDevice`、`noJs`）、生命周期释放说明（`lifecycle`）与兼容性说明

当前已注册 6 项框架无关共享能力：`pointer-track`、`magnetic`、`spring`（简谐弹簧，用于物理动效基准与按需 Tree-shaking 验证）、`pointer-glow`、`scan-light`、`laser-glow`。

## 3. 共享能力识别与等价性决策

接收分类包中的共享候选时，执行四维等价分析（`matchCapabilityCandidates`）：
1. 所属一级/二级分类是否一致；
2. 触发机制（`pointer` / `hover` / `focus` / `time` / `scroll`）是否一致；
3. 运动/渲染模型（`spring` / `tween` / `keyframe` / `pointer-mapped`）是否等价；
4. 参数契约是否兼容，且不损害原始复刻精度。

**禁止仅按名称判断是否复用**；共享候选不等于已抽取模块。升级任一共享能力时，通过 `usedByThemes` 识别全部受影响主题并重跑构建与回归验收。

## 4. 主题独立引用与按需内联打包

每个主题通过 `packages/theme-<name>/capabilities.config.json` 声明所需能力 ID 与主题专属参数：
- `flat-glass`：引用 `scan-light`、`laser-glow`、`magnetic`（`range: 16px`, `maxOffset: 4px`, `strength: 0.16`, `stiffness: 0.24`, `damping: 0.82`）与 `pointer-glow`（`radius: 160px`, `intensity: 0.14`, `spread: 70%`, `followSpeed: 0.35`, `blendMode: normal`），自动内联传递依赖 `pointer-track`，**排除未引用的 `spring`**；
- `liquid-glass`：引用 `magnetic`（`range: 36px`, `maxOffset: 14px`, `strength: 0.42`, `stiffness: 0.12`, `damping: 0.86`）与 `pointer-glow`（`radius: 260px`, `intensity: 0.32`, `spread: 75%`, `followSpeed: 0.22`, `blendMode: screen`），自动内联 `pointer-track`，**排除未引用的 `spring`、`scan-light` 与 `laser-glow`**。

运行 `node scripts/build-theme-capabilities.mjs`：
1. 自动计算传递依赖闭包（如自动带入 `pointer-track`）；
2. 按 `parameterContract` 校验主题参数边界；
3. 通过 esbuild `bundle: true, treeShaking: true` 将所需 JS 与 CSS 内联生成 `dist/capabilities.mjs`、`dist/capabilities.d.mts`、`dist/capabilities.css` 与 `dist/capabilities-manifest.json`，剔除未使用能力；
4. 断言产物中零 `@veyra-ui/shared-capabilities` 外部引用，离线 `npm` 安装主题包即可直接导入 `@veyra-ui/theme-<name>/capabilities`。

## 5. 共享交互与动效设计实验台及主题自动展示

- **全局共享交互与动效页面（`/interaction-motion`）**：公开顶栏导航入口（非主题第七分类），100% 消费 `registry.json` 与 `@veyra-ui/core/taxonomy` 的 12 个官方二级分类。内置统一交互实验台（`CapabilityWorkbench.vue` + `CapabilityPreviewStage.vue` + `ParameterSchemaForm.vue`）：
  - 实时可交互预览（真实共享能力引擎、载体切换、触发/重播、播放/暂停、辅助可视与遥测、减弱动效模拟）；
  - 通用 Schema 驱动参数表单（复用 Element Plus `ElSlider` / `ElInputNumber` / `ElColorPicker` / `ElSelect` / `ElSegmented` / `ElSwitch`）；
  - 预设管理（恢复默认、官方预设、主题预设、本地自定义预设隔离存储、复制 JSON、导出指定主题配置片段）；
  - 折叠式开发映射面板（实时同步参数对象、TS 类型定义、调用代码与资源释放）。
- **主题内统一自动展示（`ThemeInteractionMotionSection.vue`）**：每个主题详情的 `interaction-motion` 栏目根据该主题的 `dist/capabilities-manifest.json` 与 `THEME_CAPABILITY_PRESETS` 自动按官方二级分类组织展示所引用能力，未引用能力不出现，并直链共享实验台对应能力调参。旧路径 `/capabilities` 自动重定向至 `/interaction-motion`。
