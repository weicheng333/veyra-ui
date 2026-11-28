# Dark Minimal Glass 主题规格

| 项目 | 定义 |
| --- | --- |
| 正式名称 / ID | Dark Minimal Glass / `flat-glass` |
| 兼容名称 | Flat Glass V5、Veyra Flat Glass |
| 主设计语言 | Dark Minimalism。负责克制的布局、清晰的层次、稳定的页面和导航表面。各 Palette 可以使用不同的明暗配色。 |
| 辅助设计语言 | Glassmorphism。用于独立物件、主要浮层及品牌展示，复用获批的 V5 配方。 |
| 深度处理 | Soft Depth。通过克制的阴影、内缘和聚焦光晕表达层级。 |
| 表面外观 | Solid、Glass。Inset 是 Solid 的控件处理，Highlight 是附加光效。 |
| 专属特征 | 七层背景，左上与右下亮、右上与左下暗，右下小面积表面光，背景模糊关闭。按需应用扫描光、激光或金属高光。 |

独立物件使用一层完整 Glass，内部搭配 Solid 或 Inset。避免完整 Glass 嵌套、短浮层使用完整 Glass、常规按钮组全面玻璃化，以及在同一物件上叠加 Scan Light 和 Laser Glow。基础语义来自 Foundations，主题配方复用表面、扫描光、金属高光和激光高光定义。[材质分层与应用策略](MATERIAL_TIERS.md)

展示名从主题元数据读取。包名 `@veyra-ui/theme-flat-glass`、`/themes/flat-glass` 系列路由、Palette 持久化标识、CSS 选择器及 Token 继续作为兼容接口。既有三套 Palette 共享这套设计语言与材质策略。

## 组件外观

Dark Minimal Glass 的 Checkbox 为 Solid，Element Plus Button 为 Solid，Native Button 和独立 ElCard 有 Solid 与 Glass。DatePicker 的触发器和日历浮层当前沿用 Solid，日历日期继续用独立的状态样式。Dialog 的 Glass 仅作用于对话框面板，遮罩是独立区域。

[主题设计规范](../../design-system/THEME_DESIGN.md) · [组件外观判断规则](../../design-system/COMPONENT_APPEARANCE.md) · [本主题覆盖清单](ADAPTER_COVERAGE.md) · [组合指南](AI_COMPOSITION.md)
