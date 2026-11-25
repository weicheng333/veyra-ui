# Theme Design Specification

**Multi-Design-Language Theme** 允许一个主题由主设计语言建立整体秩序，再由零种或多种辅助语言承担特定视觉职责。表面材质按区域和层级分配。深度处理独立描述阴影、内缘与层级反馈。

主题以现有 tokens/theme.tokens.json 和主题 Schema 为数据来源。声明正式名称、稳定 ID 和兼容别名，并在 themeDesign 中声明以下内容。

| 字段 | 要求 |
| --- | --- |
| primaryLanguage / secondaryLanguages | 每种语言的名称、视觉职责及适用范围 |
| depthTreatment / signatureFeatures | 深度处理及可辨识的主题特征 |
| surfaceAppearances | 可用表面材质的稳定值与显示名称 |
| compositionRules / discouragedCombinations | 材质组合规则及应避免的叠加 |
| dependencies | 已有 Foundations 模块和 Style Materials 配方的标识 |
| materialApplicationPolicy | 区域的默认外观、已实现选项和使用条件 |

现有主题 Schema 仍允许读取旧版 Token 文件。采用本规范的主题应提交完整的 themeDesign。设计定义归主题，材质配方归 Style Materials，组件用法归 Components。[产物边界](UI_KIT_SHOWCASE.md)

组件根据当前主题策略和实际 Anatomy 执行 [Component Appearance Compatibility](COMPONENT_APPEARANCE.md)，结果写入主题的覆盖矩阵。

## Dark Minimal Glass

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
