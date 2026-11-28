# Dark Minimal Glass 材质分层

本文只约束 Flat Glass，包括 Smoked、Rose 和 Polar Lavender。基础语义、组件兼容性与展示方式遵循 [UI Kit Showcase 规范](../../design-system/UI_KIT_SHOWCASE.md)。

> 这套材质的语言是「凸起的实体玻璃片」——七层背景、亮边、内描边、投影。它适合表现**物件**，不适合表现**区域**。判断一个组件该不该玻璃化，先问：它是被注视的对象，还是承载内容的背景？

## 三档材质

| 档 | 用于 | 材质 |
|---|---|---|
| **A. 物件（glass）** | 独立 Card、Panel、信用卡、Dialog、Drawer、MessageBox、Tour 引导卡片 | V5 七层背景、内描边和阴影。每个独立内容表面用一次。 |
| **B. 安静表面（surface）** | 侧栏、折叠面板、Alert、骨架屏、分段托盘和代码区 | 轻底或细描边。Tooltip、选项菜单、Popover、Popconfirm、Message 和 Notification 使用不透明轻表面和必要投影，以保证覆盖内容时仍可读。 |
| **C. 凹槽与轻操作（Solid / Inset）** | 输入、选择器触发器、表格、标签、复选框、按钮及分页 | 输入及表格用实底和内凹边界。普通操作用文字或轻填充，选中与聚焦状态由语义色和描边表达。 |

## 按所在层选择材质

- **画布和布局**使用页面底色、间距和分隔线。画廊外框用细分隔线，代码按需展开，示例本体优先可见。
- **独立物件**使用一次完整玻璃。玻璃面内的 Card 用轻表面，常驻容器用 `.fg-surface`。骨架占位跟随内容层，独立演示使用轻表面。
- **物件内部**使用凹槽或轻操作。Native CSS 在卡内用 `.fg-button--quiet`。Element Plus 普通按钮默认使用平面样式，主按钮用纯色填充，每组操作突出一项。
- **打开的浮层**按任务分配材质。独立编辑或确认使用完整玻璃，短提示及选项菜单使用轻表面。浮层内的按钮和卡片沿用内部层级规则。

## 主题拥有整页，不只是组件

一个常见的误解是「主题 = 一堆组件的配色」。实际上一旦进入某个主题的页面，**整页都该由它构造**：

- 背景画布：`.fg-canvas`（`--fg-canvas` + `--fg-canvas-glow` 角部光晕）
- 代码框：`.fg-code`（`--fg-code-bg` / `--fg-code-text` / `--fg-code-head-*`）

判断标准很朴素：**如果页面上有一块颜色不像这个主题，那主题就没铺满。** 最容易露馅的就是代码块——浅色薰衣草下留一块深黑代码板，一眼就能看出「主题到组件边界就停了」。

实现上分两步：进入主题路由时给 `<html>` 和 `<body>` 同时加 `fg-canvas`，离开时移除。两处都要加，否则滚动时可能露出未着色的条带。

## Select 的两个状态

收起时用凹槽显示当前值。展开时的选项列表使用不透明轻表面，保留独立判断选项所需的边界和投影。日期、时间、级联及自动补全的常规浮层共用同一表面。

## 光效也要走 token

扫描光 `.fg-scan` / `.fg-scan--horizontal` 用 `--fg-scan-line` / `--fg-scan-glow`，每个配色一套：烟熏琥珀、玫瑰粉、薰衣草冷蓝。以前写死 `#e98b51` 系，浅色配色下会突兀。激光扫 `.fg-laser` 用白色高光，对所有配色通用，无需覆盖。

## 物理色 vs 主题色

信用卡芯片是**物理金属**（金 / 玫瑰金 / 拉丝银），故意不跟 accent 走——玫瑰配色的卡依然是金属芯片，不是粉色塑料芯片。这类颜色用独立语义 token（`/--fg-card-chip-*/`），由各配色显式定义。

判断规则：**随主题变的是 decorations（强调色、描边、发光）；不变的是 material identity（金属、玻璃本体）**。

## Flat Glass UI Kit 风格物料

Flat Glass 的 Style Materials 分区展示 V5 独立物件、轻表面、凹槽与平面操作、三种半径形状、扫描光和悬停激光。可在深浅背景间对比，三套 Palette 使用同一材质结构。

| 材质属性 | Flat Glass 规则 |
| --- | --- |
| 表面 | V5 保持两层表面、四层角光和一层边框回退的顺序 |
| 光照 | 左上和右下亮，右上和左下暗。右下表面光保持在小范围 |
| 深度 | 内描边和阴影使用主题变量。V5 背景滤镜关闭 |
| 层级 | A 用于独立物件与主要编辑浮层，B 用于嵌套表面和短提示，C 用于凹槽和常规动作 |
| 光效 | 扫描光随 Palette，激光使用主题的白色高光。减少动态效果模式停用扫光 |

### UI Kit v1.2 局部外观

Flat Glass Showcase 在 [Style Materials](../../design-system/UI_KIT_SHOWCASE.md#3-style-materials--风格专属物料) 集中展示 A／B／C 表面、V5 的边缘与深度、Scan Light、Metallic Highlight 和 Laser Glow。通用颜色、圆角、投影及动效尺度从 Foundations 引用。设备状态和信用卡各有一处应用示例。

在组件目录中，Native CSS Button 默认使用 Solid，独立强调操作可选 Glass（`fg-button--v5`）。独立 Element Plus Card 默认使用 Glass；`fg-appearance--flat` 复用卡片的轻表面处理。嵌套 Card 继续按 B 级表面处理。两个局部控件都保留现有组件语义，配色继续由 Palette 设置。


## Material Application Policy

按 [主题元数据](../../../packages/theme-flat-glass/tokens/theme.tokens.json) 中的区域规则选用配方。

| 区域 | 当前默认 | 支持与边界 |
| --- | --- | --- |
| 页面背景 | Solid | 现有画布和可选的环境光 |
| 导航 | Solid | 轻表面和现有选中指示 |
| 表单控件 | Solid | Input、Select 触发器采用 Inset，常规动作用平面配方 |
| 内容卡片 | Glass（独立卡片） | 独立 ElCard 提供 Solid / Glass，嵌套卡片使用 Solid |
| 浮动面板 | Solid（短浮层） | 普通 Popover 等使用 Solid，Drawer 等主要浮层使用 Glass |
| Dialog | Glass | 当前 Element Plus 适配器实现 V5 Glass。Solid 属于可选设计方向。 |
| 品牌展示 | Glass | 按需叠加既有 Highlight，配方仍归 Style Materials。 |

Solid 的深度可由边框或轻阴影表达，Glass 的 Soft Depth 复用 V5 内缘与复合阴影。Style Materials 提供配方，组件选用与用途匹配的默认外观。
