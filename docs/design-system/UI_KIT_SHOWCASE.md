# VEYRUI UI Kit Showcase — 产物与展示规范 v2.0

> **文档职责：** 规定 VEYRUI 项目内部各 UI 主题的 Showcase 展示结构、动态注册与呈现要求、共享能力同源展示、双维度来源标注以及配套交付产物。
>
> **分类权威边界：**
> - 通用 UI 物料分类标准以 **`ui-theme-classification`** Skill 为唯一权威（固定六大一级分类 + 63 个初始二级分类，严格镜像为工程唯一数据源 `@veyra-ui/core/taxonomy`，文件位于 `packages/core/taxonomy/ui-theme-taxonomy.json`），**本文件及各页面/组件不得另建第二套分类字典**。
> - 本文件负责 **VEYRUI 工程展示与交付规范**，不替代通用分类标准，也不包含构建脚本与发布流水线细节。

---

## 1. 六大一级分类、63 个二级分类与动态注册机制

所有 VEYRUI 主题统一消费 `@veyra-ui/core/taxonomy` 定义的六大一级分类及 63 个初始二级分类（12 + 8 + 12 + 14 + 8 + 9），通过各主题包的 `theme-manifest.json`（受 `packages/core/schemas/theme-manifest.schema.json` 与 `tests/taxonomy-validation.test.mjs` 双重校验）自动驱动 Showcase 顶栏导航、组件目录分组与响应式侧栏索引：

| 分类 ID | 栏目名称 | 官方二级分类数与展示重点（遵循 `ui-theme-classification`） |
|---|---|---|
| `foundations` | 基础规范（Foundations） | 12 项二级分类（色彩、字体、图标、间距、尺寸、圆角、边框、阴影、视觉层级、透明度、空间与响应式、动效参数）全局规则与 Token 权威样张。 |
| `materials` | 视觉材质（Visual Materials） | 8 项二级分类（平面、玻璃、金属、柔性、浮雕、纹理、光学、渐变）可跨载体复用的**纯静态**表面与质感配方。动态光效不在此重复定义。 |
| `interaction-motion` | 交互与动效（Interaction & Motion） | 12 项二级分类（交互行为、交互模式、基础动效、微交互动效、物理动效、转场动效、滚动动效、文字动效、光影特效、材质特效、粒子特效、空间与图形特效）。**共享能力由 `ThemeInteractionMotionSection.vue` 按引用关系自动分组展示，未引用能力不出现**。 |
| `components` | 组件（Components） | 14 项官方组件二级分类（基础、布局、输入、选择、表单、导航、数据展示、数据可视化、反馈、浮层、媒体、编辑、系统功能、业务），承载 Element Plus 2.14.7 适配目录（78 项实时预览 + 4 项 Foundations 引用）及主题衍生组件。 |
| `layouts-blocks` | 布局与区块（Layouts & Blocks） | 8 项二级分类（页面骨架、空间布局、导航区块、内容区块、数据区块、表单区块、业务区块、响应式布局），禁止混淆基础布局参数、布局组件与具体布局区块实例。 |
| `page-templates` | 页面模板（Page Templates） | 9 项二级分类（品牌营销、后台管理、数据分析、电子商务、AI 应用、金融应用、内容应用、创意应用、通用功能），仅当主题实际拥有页面模板时展示。 |

### 独立共享交互与动效平台（`/interaction-motion`）

- 网站全局顶栏提供公开页面 **共享交互与动效（`/interaction-motion`）**，用于集中浏览、搜索、实时调参、保存自定义预设并查看开发代码映射与多主题引用关系。
- 该入口是全局跨主题能力设计实验台，**不是 UI 主题的第七个一级物料分类**；其内部严格按官方 12 个 `interaction-motion` 二级分类组织，直接消费 `packages/shared-capabilities/registry.json`。

### 动态目录与不凑数原则

- **唯一主归属**：每项物料在 `theme-manifest.json` 中只能拥有一个一级分类与一个二级分类；跨栏目只允许通过引用链接互链，禁止复制定义。
- **按实际物料生成目录**：Showcase 根据 `theme-manifest.json` 的 `coverage`（`PRESENT` / `PARTIAL`）与 `assets` 自动生成栏目与侧栏索引；`NOT_PRESENT` 或 `NOT_APPLICABLE` 的分类自动隐藏，**不强制任何主题产出不适用物料或凑满六类**。
- **旧链接兼容**：保留历史查询与锚点映射（`?section=extended` / `?section=examples` → `layouts-blocks`；`#component-scan` / `#component-laser` → `interaction-motion`；`#component-border` 等基础项 → `foundations`）。

---

## 2. 双维度物料来源标注

每个 Showcase 条目依据 `theme-manifest.json` 独立追踪并展示两种来源属性：

- **设计来源（`designSource`）**：`reconstructed`（原始复现） / `adapted`（标准适配） / `derived`（主题发散）。
- **工程实现来源（`implementationSource`）**：`shared`（引用共享能力层，必填 `capabilityId`） / `theme-specific`（主题专属实现）。

发散衍生（`derived`）不得覆盖或破坏已验收的原始复刻（`reconstructed`）物料。

---

## 3. 共享能力在主题内的同源展示

- 主题引用的共享能力（如 `interaction-motion.physics.magnetic`、`interaction-motion.lighting.pointer-glow`、`scan-light`、`laser-glow`）必须在当前主题的 `interaction-motion` 栏目中完整呈现。
- 展示组件必须**直接导入该主题构建产出的 `dist/capabilities.mjs` 与 `dist/capabilities.css`**，以该主题自身的真实参数运行（而非展示通用默认参数），确保 Showcase 预览与消费者安装后的实际效果 100% 一致。
- 每项共享能力条目必须提供：实时可交互预览、主题参数表（从构建产物预设读取）、适用载体、组合冲突与 `prefers-reduced-motion` 降级说明，以及可复制的 `@veyra-ui/theme-<name>/capabilities` 调用代码。

---

## 4. 页面信息层次与共享展示容器

所有栏目复用统一的 **Preview → Toolbar → Detail Panel** 层次（`MaterialShowcaseContainer.vue`、`FoundationSection.vue`、`GallerySample.vue`）：

1. **Preview 优先**：真实 HTML/CSS/Vue 组件实时渲染，禁止以静态截图代替组件或交互动效，禁止新增外部图片或自绘 SVG 图标（统一使用 `@element-plus/icons-vue`）。
2. **Toolbar 按需披露**：使用 Element Plus 图标按钮互斥展开「规范与适配」「查看代码」「应用示例」，默认折叠且不重置已挂载组件状态。
3. **跨维度正交**：`Theme` 切换主题、`Palette` 切换配色（平级三配色共享全栏目）、`Appearance` 切换经浏览器验证的材质变体（数据唯一来源为 `coverage.json` 的 `appearanceCapabilities`）、`Variant / Size / State` 保留 Element Plus 原生语义与 API。

---

## 5. 配套交付产物

每套独立发布的主题包（`@veyra-ui/theme-<name>`）交付以下同源产物：

| 产物 | 职责 |
|---|---|
| `tokens/theme.tokens.json` & `tokens/palettes/*.json` | 主题设计意图、设计语言角色、材质应用策略与配色 Token |
| `theme-manifest.json` | 遵循 `ui-theme-classification` 六大分类的权威物料注册表与来源追踪 |
| `capabilities.config.json` & `dist/capabilities.{mjs,d.mts,css}` | 主题专属能力参数与构建期按需内联打包的共享能力产物（消费者无需额外安装内部能力包） |
| `css/index.css` & `css/palettes/*.css` | 框架无关原生 CSS 配方与平级配色作用域 |
| `adapters/element-plus/index.css`（按需） | 可选第三方组件库适配层（peer 集成，不内置组件库） |
| `components/coverage.json` & `theme-extension-plan.json`（按需） | 外观/能力适配矩阵、设计语言分析与组合冲突规则 |

---

配套规范：[UI Kit 实现规则](UI_KIT_IMPLEMENTATION.md) · [共享设计能力规范](SHARED_CAPABILITIES.md) · [主题衍生与扩展规范](THEME_EXTENSION.md) · [主题设计规范](THEME_DESIGN.md) · [组件外观兼容](COMPONENT_APPEARANCE.md) · [主题交接契约](../guides/DESIGN_HANDOFF.md)。
