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

[Flat Glass 主题规格](../themes/flat-glass/THEME_SPEC.md)提供已实现的实例。
