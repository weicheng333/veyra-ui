# Flat Glass UI Kit v1.2 迁移审计

[v1.2 产物规范](../design-system/UI_KIT_SHOWCASE.md)负责分类和展示内容。[UI Kit 工程规则](../design-system/UI_KIT_IMPLEMENTATION.md)承接原规范中的 Token 架构、模板、兼容及 Agent 工作流；[材质分层](../themes/flat-glass/MATERIAL_TIERS.md)继续约束 V5。[浏览器验收](../../tests/fixtures/visual-baseline.md)定义测试步骤。此文记录迁移依据与实现范围。

## 差异与决定

| 旧实现 | v1.2 落地 |
| --- | --- |
| 产物分类与工程约束在同一篇 v1.1 文档 | 原入口更新至 v1.2；保留工程规则与实际 Codex 指令链。 |
| 官方 82 个条目各建一个组件卡片 | 保留 82 项版本化清单，78 项仍有真实组件或行为预览，4 项归 Foundations 并保留旧锚点导向。 |
| 完整玻璃、降级样张、内缘与深度在 Foundations 和材质间交叉 | Foundations 展示独立基础参数；V5 复合配方、边缘深度及降级集中在 Style Materials。保留既有无模糊规则。 |
| Scan Light 与设备、信用卡共用一处材质预览 | 提供中性扫描光样张与独立金属高光，两项业务 Demo 移入应用示例，由配方互链。 |
| 扩展区同时收录既有外观、组合及业务展示 | 仅真正独立的公共接口可以进入 Extended Components。旧区归入对应组件或辅助索引，当前隐藏 Extended Components。 |
| Glass 在另一区作为独立 Button 展示 | Native Button 和 ElCard 各自在自身组件中切换 Flat／Glass。未增加全局外观开关，保留 Palette 的全局职责。 |

## Foundations 审计

九项原属于 Foundations，保留独立展示和单一基础归属。Core/主题 JSON 提供设计意图，现有 CSS 提供运行值；页面由实际变量和组件结果驱动。

| 物料 | 独立规范与上游 | 重复与处理 |
| --- | --- | --- |
| Colors | Core 与 Palette / `--fg-accent-primary`、`--fg-text-primary` | 合并官方 Color 展示；继续显示色块 HEX、Token、复制与用法。 |
| Typography | Core 八级 `--uds-type-*` 与项目字体栈 | 合并官方 Typography 展示；保留 Aa、Font Family 与标尺。 |
| Iconography | Element Plus Icons 与实际尺寸、`currentColor` | 将 ElIcon 用法放回图标网格与应用。 |
| Spacing & Sizing | Core `--uds-space-*`、`--uds-control-height-*` | 保留实际标尺、密度及尺寸差异。 |
| Radius & Shapes | `--fg-radius-*` / 通用形状 | 保留六个圆角样张与真实映射；V5 光边归材质。 |
| Borders & Shadows | `--fg-border-*`、`--fg-popper-shadow` | 合并官方 Border；V5 内缘、角光与复合深度转到 Style Materials。 |
| Effects | `--fg-accent-gradient`、`--fg-overlay-mask`、`--uds-state-disabled-opacity` 等 | 保留渐变、透明度与遮罩及用法；完整玻璃预览归材质。当前主题没有通用模糊半径。 |
| Layout & Grid | `--fg-container-max`、`--fg-space-*` | 保留交互布局；ElRow、ElCol 的实际布局功能继续由 Layout 条目独立展示。 |
| Motion | `--uds-motion-*` 与运行时 `prefers-reduced-motion` | 保留触发样张；主题扫描和激光的专属轨迹由 Style Materials 定义。 |

## 风格物料、原扩展及业务示例

| 原位置／条目 | v1.2 归属 | 独立定义与上游 | 处理 |
| --- | --- | --- | --- |
| Foundations / V5 完整与回退样张 | Style Materials / V5 | 复用主题七层背景与浮层回退渐变 | 将实物对照移至 V5 应用面板。 |
| Materials / A Glass | Style Materials / V5 | 独立表面配方，引用颜色、圆角、边界、基础效果 | 保留独立物件及原七层顺序、光向与无背景模糊。 |
| Materials / B Surface | Style Materials / V5 | 轻表面配方 `fg-surface` / `--fg-surface-tint-start` | 保留轻表面和现有组合；ElCard Flat 复用静态轻表面。 |
| Materials / C Inset | Style Materials / V5 | 凹槽配方 `fg-input` / `--fg-surface-base` | 保留可交互输入样张与平面操作。 |
| Foundations / 复合阴影与内缘 | Style Materials / V5 | V5 深度与边缘 / `--fg-shadow-v5`、`--fg-overlay-shadow`、`--fg-focus-glow`、`--fg-edge-inner` | 移到同一配方的样张；保留共享浮层阴影在 Foundations。 |
| Materials / Compact、Card、Pill | Foundations / Radius & Shapes；Style Materials / V5 应用 | 形状引用 `--fg-radius-*`；V5 应用引用 `fg-glass` | 降为配方使用示例；不再维护第二套形状定义。 |
| Materials / Scan 与设备、信用卡 | Style Materials / Scan Light | 纵向/横向独立 CSS 动画，引用 `--fg-scan-line`、`--fg-scan-glow`、Motion | 中性样张独立展示，交互动画降级保留，业务用例移出。 |
| Materials / 信用卡芯片 | Style Materials / Metallic Highlight | 独立样张与旧芯片共用规则，引用 `--fg-card-chip-*` | 保留旧选择器，公开可复用别名。 |
| Materials / Laser | Style Materials / Laser Glow | `fg-laser` 自有轨迹，引用效果与动效规则 | 保留真实互动及减少动效处理。 |
| 旧 Extended / Native Button | Components / Button | 现有 Native CSS action，引用 Radius、Motion、V5 或 Flat | 移回 Button 的 Appearance 与使用示例。 |
| 旧 Extended / 玻璃物件 | Patterns / 独立与嵌套表面 | 组合来自 Card、Statistic、Surface 和 Grid；无公共组合 API | 保留实物图层与数值样例。 |
| 旧 Extended / 设备筛选 | Patterns / 筛选面板 | Input、Select、Radio、Button、Alert、Grid；无公共组合 API | 保留真实选项、筛选与保存反馈。 |
| 旧 Extended / 状态导航 | Patterns / 状态与导航 | Segmented、Element Plus Icons 和状态/动效变量；`NavSegmented` 为现有 API 的主题包装 | 保留真实页面切换及对应源码。 |
| Materials / 设备状态 | Application Examples / 设备状态 | 业务 Demo，引用 V5、Scan、Icons 和 Colors | 保留实际纵向扫光及原数据表现。 |
| Materials / 信用卡 | Application Examples / 信用卡 | 业务 Demo，引用 V5、Scan、Metallic、Radius 和 Typography | 保留实际横向扫光、芯片和圆角；旧包规格与路径仍可消费。 |

本轮没有满足独立接口条件的 Extended Component。现有路由继续兼容旧链接。旧 `section=extended` 通向 Patterns & Examples，`#component-color`、`#component-typography`、`#component-icon`、`#component-border` 指向各自的 Foundations。无全局 Appearance 开关；展示中的 Solid 对应 v1.2 的 Flat；现有 CSS 类继续沿用 flat 命名。Button 默认 Solid，ElCard 默认 Glass，嵌套卡片保持轻表面。两者共享各自已有的交互语义。

## 组件逐条归属（Element Plus 2.14.7）

独立契约列标注与条目 ID 精确匹配的包规格；其余条目从官方 API、当前 Demo 和覆盖清单读取。上游列列出有证据的主题变量或共享样式选择器。继承标记表示使用当前适配器语义；组件不会自行定义色彩、排版或图标目录。

| 官方项 / ID | 原分类 | v1.2 归属 | 独立契约 | 上游证据 | 重复与处理 |
| --- | --- | --- | --- | --- | --- |
| Color / `color` | 基础 | Foundations / Colors | 对应 Foundation | `--fg-accent-primary`、`--fg-text-primary` | 重复展示，合并；保留官方清单与旧锚点 |
| Typography / `typography` | 基础 | Foundations / Typography | 对应 Foundation | `--uds-type-*`、UI 字体栈 | 重复展示，合并；保留官方清单与旧锚点 |
| Icon / `icon` | 基础 | Foundations / Iconography | 对应 Foundation | Element Plus Icons、`currentColor` | 重复展示，合并；保留官方清单与旧锚点 |
| Text / `text` | 基础 | Components / 基础 | 官方 API / 目录示例 | 适配器 `.el-text.el-text--info` | 唯一组件入口，保留 |
| Border / `border` | 基础 | Foundations / Borders & Shadows | 对应 Foundation | `--fg-border-soft`、`--fg-popper-shadow` | 重复展示，合并；保留官方清单与旧锚点 |
| Layout / `layout` | 布局 | Components / 布局 | [`layout.json`](../../packages/theme-flat-glass/components/specs/layout.json) · 既有规范 | `--fg-space-1`、`--fg-space-2`、`--fg-space-3` | 唯一组件入口，保留 |
| Layout Container / `layout-container` | 布局 | Components / 布局 | 官方 API / 目录示例 | Element Plus 与继承的主题语义 | 唯一组件入口，保留 |
| Space / `space` | 布局 | Components / 布局 | 官方 API / 目录示例 | Element Plus 与继承的主题语义 | 唯一组件入口，保留 |
| Scrollbar / `scrollbar` | 布局 | Components / 布局 | 官方 API / 目录示例 | 适配器 `.el-scrollbar` | 唯一组件入口，保留 |
| Splitter / `splitter` | 布局 | Components / 布局 | 官方 API / 目录示例 | 适配器 `.el-splitter` | 唯一组件入口，保留 |
| Divider / `divider` | 布局 | Components / 布局 | 官方 API / 目录示例 | 适配器 `.el-divider` | 唯一组件入口，保留 |
| Button / `button` | 基础 | Components / 基础 | [`button.json`](../../packages/theme-flat-glass/components/specs/button.json) · implemented | `--fg-glass-background`、`--fg-shadow-v5`、`--fg-radius-pill`；Style Materials / V5 | 保留官方行为；新增局部 Appearance |
| Link / `link` | 基础 | Components / 基础 | 官方 API / 目录示例 | 适配器 `.el-link` | 唯一组件入口，保留 |
| Autocomplete / `auto-complete` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-input__wrapper`、`.el-popper` | 唯一组件入口，保留 |
| Cascader / `cascader` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-cascader` | 唯一组件入口，保留 |
| Checkbox / `checkbox` | 录入 | Components / 录入 | [`checkbox.json`](../../packages/theme-flat-glass/components/specs/checkbox.json) · draft | 适配器 `.el-checkbox` | 唯一组件入口，保留 |
| Color Picker Panel / `color-picker-panel` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-color-picker-panel` | 唯一组件入口，保留 |
| Color Picker / `color-picker` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-color-picker__trigger`、`.el-popper` | 唯一组件入口，保留 |
| Date Picker Panel / `date-picker-panel` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-picker-panel.el-date-picker.is-border` | 唯一组件入口，保留 |
| Date Picker / `date-picker` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-date-picker` | 唯一组件入口，保留 |
| DateTime Picker / `datetime-picker` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-input__wrapper`、`.el-date-picker` | 唯一组件入口，保留 |
| Form / `form` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-form` | 唯一组件入口，保留 |
| Input / `input` | 录入 | Components / 录入 | [`input.json`](../../packages/theme-flat-glass/components/specs/input.json) · implemented | `--fg-surface-base`、`--fg-border-strong`、`--fg-focus-light` | 唯一组件入口，保留 |
| Input Number / `input-number` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-input-number` | 唯一组件入口，保留 |
| Input Tag / `input-tag` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-input-tag` | 唯一组件入口，保留 |
| Input OTP / `input-otp` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-input-otp__item` | 唯一组件入口，保留 |
| Mention / `mention` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-input__wrapper`、`.el-popper` | 唯一组件入口，保留 |
| Radio / `radio` | 录入 | Components / 录入 | [`radio.json`](../../packages/theme-flat-glass/components/specs/radio.json) · draft | 适配器 `.el-radio` | 唯一组件入口，保留 |
| Rate / `rate` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-rate` | 唯一组件入口，保留 |
| Select / `select` | 录入 | Components / 录入 | [`select.json`](../../packages/theme-flat-glass/components/specs/select.json) · implemented | `#29292e`、`--fg-surface-base`、`#f89155` | 唯一组件入口，保留 |
| Virtualized Select / `virtualized-select` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-select__wrapper`、`.el-select-dropdown__item` | 唯一组件入口，保留 |
| Slider / `slider` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-slider` | 唯一组件入口，保留 |
| Switch / `switch` | 录入 | Components / 录入 | [`switch.json`](../../packages/theme-flat-glass/components/specs/switch.json) · draft | 适配器 `.el-switch` | 唯一组件入口，保留 |
| Time Picker / `time-picker` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-time-panel` | 唯一组件入口，保留 |
| Time Select / `time-select` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-select__wrapper`、`.el-popper` | 唯一组件入口，保留 |
| Transfer / `transfer` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-transfer-panel` | 唯一组件入口，保留 |
| TreeSelect / `tree-select` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-select__wrapper`、`.el-tree` | 唯一组件入口，保留 |
| Upload / `upload` | 录入 | Components / 录入 | 官方 API / 目录示例 | 适配器 `.el-upload` | 唯一组件入口，保留 |
| Avatar / `avatar` | 数据 | Components / 数据 | 官方 API / 目录示例 | 适配器 `.el-avatar` | 唯一组件入口，保留 |
| Badge / `badge` | 数据 | Components / 数据 | 官方 API / 目录示例 | 适配器 `.el-badge` | 唯一组件入口，保留 |
| Calendar / `calendar` | 数据 | Components / 数据 | 官方 API / 目录示例 | 适配器 `.el-calendar` | 唯一组件入口，保留 |
| Card / `card` | 数据 | Components / 数据 | [`card.json`](../../packages/theme-flat-glass/components/specs/card.json) · implemented | `--fg-glass-background`、`--fg-shadow-v5`、`--fg-radius-card`；Style Materials / V5 | 保留官方行为；新增局部 Appearance |
| Carousel / `carousel` | 数据 | Components / 数据 | 官方 API / 目录示例 | 适配器 `.el-carousel` | 唯一组件入口，保留 |
| Collapse / `collapse` | 数据 | Components / 数据 | 官方 API / 目录示例 | 适配器 `.el-collapse` | 唯一组件入口，保留 |
| Descriptions / `descriptions` | 数据 | Components / 数据 | 官方 API / 目录示例 | 适配器 `.el-descriptions` | 唯一组件入口，保留 |
| Empty / `empty` | 数据 | Components / 数据 | 官方 API / 目录示例 | 适配器 `.el-empty` | 唯一组件入口，保留 |
| Image / `image` | 数据 | Components / 数据 | 官方 API / 目录示例 | 适配器 `.el-image` | 唯一组件入口，保留 |
| Infinite Scroll / `infinite-scroll` | 数据 | Components / 数据 | 官方 API / 目录示例 | Element Plus 与继承的主题语义 | 唯一组件入口，保留 |
| Progress / `progress` | 数据 | Components / 数据 | 官方 API / 目录示例 | 适配器 `.el-progress` | 唯一组件入口，保留 |
| Result / `result` | 数据 | Components / 数据 | 官方 API / 目录示例 | 适配器 `.el-result` | 唯一组件入口，保留 |
| Skeleton / `skeleton` | 数据 | Components / 数据 | 官方 API / 目录示例 | 适配器 `.el-skeleton` | 唯一组件入口，保留 |
| Table / `table` | 数据 | Components / 数据 | [`table.json`](../../packages/theme-flat-glass/components/specs/table.json) · draft | 适配器 `.el-table` | 唯一组件入口，保留 |
| Virtualized Table / `virtualized-table` | 数据 | Components / 数据 | 官方 API / 目录示例 | 适配器 `.el-table-v2` | 唯一组件入口，保留 |
| Tag / `tag` | 数据 | Components / 数据 | 官方 API / 目录示例 | 适配器 `.el-tag` | 唯一组件入口，保留 |
| Timeline / `timeline` | 数据 | Components / 数据 | 官方 API / 目录示例 | 适配器 `.el-timeline` | 唯一组件入口，保留 |
| Tree / `tree` | 数据 | Components / 数据 | [`tree.json`](../../packages/theme-flat-glass/components/specs/tree.json) · draft | 适配器 `.el-tree` | 唯一组件入口，保留 |
| Virtualized Tree / `virtualized-tree` | 数据 | Components / 数据 | 官方 API / 目录示例 | 适配器 `.el-tree-v2` | 唯一组件入口，保留 |
| Statistic / `statistic` | 数据 | Components / 数据 | 官方 API / 目录示例 | 适配器 `.el-statistic` | 唯一组件入口，保留 |
| Affix / `affix` | 导航 | Components / 导航 | 官方 API / 目录示例 | Element Plus 与继承的主题语义 | 唯一组件入口，保留 |
| Anchor / `anchor` | 导航 | Components / 导航 | 官方 API / 目录示例 | 适配器 `.el-anchor` | 唯一组件入口，保留 |
| Backtop / `backtop` | 导航 | Components / 导航 | 官方 API / 目录示例 | 适配器 `.el-backtop` | 唯一组件入口，保留 |
| Breadcrumb / `breadcrumb` | 导航 | Components / 导航 | 官方 API / 目录示例 | 适配器 `.el-breadcrumb` | 唯一组件入口，保留 |
| Dropdown / `dropdown` | 导航 | Components / 导航 | 官方 API / 目录示例 | 适配器 `.el-dropdown-menu__item`、`.el-popper` | 唯一组件入口，保留 |
| Menu / `menu` | 导航 | Components / 导航 | 官方 API / 目录示例 | 适配器 `.el-menu` | 唯一组件入口，保留 |
| Page Header / `page-header` | 导航 | Components / 导航 | 官方 API / 目录示例 | 适配器 `.el-page-header` | 唯一组件入口，保留 |
| Steps / `steps` | 导航 | Components / 导航 | 官方 API / 目录示例 | 适配器 `.el-steps` | 唯一组件入口，保留 |
| Tabs / `tabs` | 导航 | Components / 导航 | 官方 API / 目录示例 | 适配器 `.el-tabs` | 唯一组件入口，保留 |
| Pagination / `pagination` | 导航 | Components / 导航 | 官方 API / 目录示例 | 适配器 `.el-pagination` | 唯一组件入口，保留 |
| Segmented / `segmented` | 导航 | Components / 导航 | [`segmented.json`](../../packages/theme-flat-glass/components/specs/segmented.json) · implemented | `--fg-surface-border`、`--fg-surface-tint-start`、`--fg-text-muted` | 唯一组件入口，保留 |
| Alert / `alert` | 反馈 | Components / 反馈 | 官方 API / 目录示例 | 适配器 `.el-alert` | 唯一组件入口，保留 |
| Dialog / `dialog` | 反馈 | Components / 反馈 | [`dialog.json`](../../packages/theme-flat-glass/components/specs/dialog.json) · draft | 适配器 `.el-dialog` | 唯一组件入口，保留 |
| Drawer / `drawer` | 反馈 | Components / 反馈 | [`drawer.json`](../../packages/theme-flat-glass/components/specs/drawer.json) · implemented | `--fg-glass-background`、`rgba(0,0,0,.58)`、`22px 0 0 22px` | 唯一组件入口，保留 |
| Loading / `loading` | 反馈 | Components / 反馈 | 官方 API / 目录示例 | 适配器 `.el-loading-mask` | 唯一组件入口，保留 |
| Message / `message` | 反馈 | Components / 反馈 | 官方 API / 目录示例 | 适配器 `.el-message` | 唯一组件入口，保留 |
| Message Box / `message-box` | 反馈 | Components / 反馈 | 官方 API / 目录示例 | 适配器 `.el-message-box` | 唯一组件入口，保留 |
| Notification / `notification` | 反馈 | Components / 反馈 | 官方 API / 目录示例 | 适配器 `.el-notification` | 唯一组件入口，保留 |
| Popconfirm / `popconfirm` | 反馈 | Components / 反馈 | 官方 API / 目录示例 | 适配器 `.el-popper` | 唯一组件入口，保留 |
| Popover / `popover` | 反馈 | Components / 反馈 | 官方 API / 目录示例 | 适配器 `.el-popper` | 唯一组件入口，保留 |
| Tooltip / `tooltip` | 反馈 | Components / 反馈 | 官方 API / 目录示例 | 适配器 `.el-popper` | 唯一组件入口，保留 |
| Tour / `tour` | 反馈 | Components / 反馈 | 官方 API / 目录示例 | 适配器 `.el-tour` | 唯一组件入口，保留 |
| Config Provider / `config-provider` | 配置 | Components / 配置 | 官方 API / 目录示例 | Element Plus 与继承的主题语义 | 唯一组件入口，保留 |
| Watermark / `watermark` | 配置 | Components / 配置 | 官方 API / 目录示例 | Element Plus 与继承的主题语义 | 唯一组件入口，保留 |


## 仍可消费的包内规范

以下规格在包内有独立路径，原本未作为 Element Plus 目录的独立发布项。保留路径与契约；活的用法通过对应组合、应用或基础组件引用。

| 规格 | 用途和上游 | 处理 |
| --- | --- | --- |
| [`credit-card.json`](../../packages/theme-flat-glass/components/specs/credit-card.json) | 应用示例；V5、扫描光、金属高光 | 保留公开规格；不新增平行目录。 |
| [`feedback.json`](../../packages/theme-flat-glass/components/specs/feedback.json) | 反馈的设计指导；对应 Alert、Message 等已有目录项及反馈配色 | 保留公开规格；不新增平行目录。 |
| [`list-item.json`](../../packages/theme-flat-glass/components/specs/list-item.json) | 列表项状态或轮廓；状态展示模式和内部轻表面 | 保留公开规格；不新增平行目录。 |
| [`navigation.json`](../../packages/theme-flat-glass/components/specs/navigation.json) | 导航结构的设计指导；已有导航组件及 Segmented | 保留公开规格；不新增平行目录。 |
| [`page-shell.json`](../../packages/theme-flat-glass/components/specs/page-shell.json) | 页面外壳的布局指导；Foundations / Layout & Grid | 保留公开规格；不新增平行目录。 |
| [`sidebar-nav.json`](../../packages/theme-flat-glass/components/specs/sidebar-nav.json) | 侧栏导航的布局与状态指导；Foundations / Layout & Grid、Navigation | 保留公开规格；不新增平行目录。 |
| [`textarea.json`](../../packages/theme-flat-glass/components/specs/textarea.json) | 既有包规格与相应主题语义 | 保留公开规格；不新增平行目录。 |

## 实现文件

| 领域 | 入口 |
| --- | --- |
| 规范与 Agent | [UI_KIT_SHOWCASE.md](../design-system/UI_KIT_SHOWCASE.md)、[UI_KIT_IMPLEMENTATION.md](../design-system/UI_KIT_IMPLEMENTATION.md)、[MATERIAL_TIERS.md](../themes/flat-glass/MATERIAL_TIERS.md)、[AGENTS.md](../../AGENTS.md)，以及 README、文档索引、架构、项目上下文和路线图 |
| 目录和归属 | [官方清单](../../apps/showcase/src/data/flatGlassShowcase.json)、[归属登记](../../apps/showcase/src/data/flatGlassOwnership.json)、[主页面](../../apps/showcase/src/views/ThemeComponents.vue)、[导航与兼容锚点](../../apps/showcase/src/router/index.ts)、[跨栏目引用](../../apps/showcase/src/components/ShowcaseReferences.vue) |
| 展示 | [基础物料数据](../../apps/showcase/src/data/flatGlassFoundations.ts)、[基础表面](../../apps/showcase/src/components/foundations/FoundationSurfaces.vue)、[基础几何和图标](../../apps/showcase/src/components/foundations/FoundationGeometry.vue)、[材质](../../apps/showcase/src/components/FlatGlassMaterials.vue)、[组合与应用](../../apps/showcase/src/components/FlatGlassPatterns.vue)、[组件容器](../../apps/showcase/src/components/GallerySample.vue)、[组件规格](../../apps/showcase/src/components/FlatGlassComponentSpec.vue) |
| 主题实现与对照 | [Native CSS](../../packages/theme-flat-glass/css/index.css)、[Element Plus 适配](../../packages/theme-flat-glass/adapters/element-plus/index.css)、[Button 演示](../../apps/showcase/src/components/ButtonAppearancePreview.vue)、[Card 演示](../../apps/showcase/src/components/DataDisplayPreview.vue)、原有金属、高光、信用卡和扫描光样例组件 |
| 生成与回归 | [覆盖清单生成](../../scripts/build-coverage.mjs)、[适配覆盖](../themes/flat-glass/ADAPTER_COVERAGE.md)、[组件规格](../../packages/theme-flat-glass/components/specs/)、[元数据](../../packages/theme-flat-glass/components/metadata.json)、[归属检查](../../tests/foundations.test.mjs)、[生产浏览器脚本](../../tests/fixtures/foundations-browser/check.mjs) |

## 本地验收

| 验收 | 结果 |
| --- | --- |
| `pnpm typecheck --force`、`pnpm build` | TypeScript 与生产构建通过。最终根构建先执行设计系统回归，57 项通过。构建仍提示存在超过 500 kB 的产物分块。 |
| `node --test tests/package-compatibility.test.mjs` | 离线打包、独立消费者安装和包导出测试通过。 |
| `codex debug prompt-input` | 从 Codex 实际加载的项目指令确认 v1.2 入口、工程流程和唯一归属规则。 |
| [生产浏览器检查](../../tests/fixtures/visual-baseline.md) | Chrome 158.0.8127.37。六种视口、三套配色共 18 组 Foundations 矩阵通过。材质、示例及组件重点交互断言通过，浏览器无错误或警告。 |
| 浏览器证据 | 截图写入本机忽略目录 `coverage/foundations/`。本轮含 `desktop-v12-materials.png`、`mobile-v12-materials.png`、`desktop-v12-button-glass.png`、`desktop-v12-card-flat.png` 和 `desktop-v12-patterns.png`。 |

Chrome 中确认了三套配色的七层背景与无模糊、深浅背景、渐变回退、双向扫描光、键盘触发激光及减少动效；还执行了设备筛选保存、分段导航、旧链接、Button 点击状态保留、Card 外观和复制代码同步、文本截断、颜色选择器渲染，以及 Select 和 Drawer 的弹层行为。

Smoked 的弱化文字样本仍为 3.96:1，页面按普通文本目标标记差距。已验证的 Element Plus 版本为 2.14.7。回归范围有代表性，其他浏览器和 78 项的全状态矩阵尚待扩展。未新增页面所需的位图、图片或独立 SVG 资产。

## Foundations 与 Components 重复展示复查

v1.2 §2.2 和 §4 保留 Layout、Layout Container 和 ElText 的功能入口。排版等级、栅格尺度、布局断点和分割线视觉规则由 Foundations 定义。

- **目录过滤范围过窄。** Components 依据 `foundation` 过滤 Color、Typography、Icon、Border 四个 ID。该字段表示跳过组件预览，原数据缺少“保留组件且引用 Foundations”的关系。Layout 渲染通用静态栅格，并按同名 ID 读取包内布局规格。组件卡借此再次展示本该归基础规范的规则。
- **验收范围偏向覆盖数量。** 旧的静态检查验证目录数量、正式示例可编译、四个明确的 Foundation ID 没有重复示例。旧的浏览器检查对 Text 只验证截断 CSS 类可见。二者没有检查示例表达的能力，也没有检查 Layout 规格是否仍引用基础内容。之前的迁移审计以保留 78 项为主要覆盖证据。
- **Agent 读取与执行需要分别核实。** 根目录已有 v1.2 与唯一归属规则。当前 Codex 加载项目指令可复核；无法据此判定历史会话是否实际读取了规范正文。已把相邻物料的判断、目录字段与浏览器验收写入工程流程。

本次在目录登记 `foundationDependency`，组件规格链接 Layout & Grid、Typography、Spacing & Sizing 或 Borders & Shadows。Components 中实际演示列偏移、容器区域、文本截断、Space 横纵排列和 Divider 标签位置。Native CSS 分割线示例移到边框规范，保留复制入口。保留 Element Plus 82 项清单及 78 个组件或行为预览的原统计口径。
