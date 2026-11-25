# Component Appearance Compatibility Specification

组件材质能力属于 Theme × Component。主题提供候选 Appearance，组件结构与视觉职责决定材质适用区域。Depth、Variant、State 分别描述深度、功能或语义变体及交互状态。

## 分析与产出

1. 核对实际 Element Plus 版本、组件 API、样例和 Anatomy。只记录真实存在的 Root、Surface、Content、Interactive Region、Overlay / Popper 或 State Indicator。
2. 对主题声明的每种材质分别检查语义、内容可读性、状态辨识、布局层级、材质应用策略、实际视觉价值、Element Plus 兼容性，以及无障碍、性能、浏览器兼容与降级。
3. 无法满足内容可读性、功能、键盘与焦点、官方 API、有效降级或原有组件结构时，记录排除原因。复用现有 Style Materials 和 Token，沿用原组件的 Props、Events、Slots 和状态。CSS 映射优先。透明背景本身不构成 Glass。装饰效果不能成为创建组件副本、额外图片或 SVG 的理由。
4. 根据有效配方、应用区域和证据生成适配矩阵。同一主题的不同组件可以有不同数量的材质。生成任务仅实现矩阵中的适用项，局部配方只应用到指定区域。
5. 验证实际挂载点、默认外观、各状态下的可读性和焦点，以及切换后的状态保留、减少动效和回退。对未通过的项记录具体原因和待办。CSS 证据可以确认实现归属，浏览器验收需要运行样例。

| 判定 | 产出与 Showcase |
| --- | --- |
| Multi Appearance | 同一独立表面有多种有效配方。已实现并通过验证的配方达到两种时显示切换。 |
| Single Appearance | 展示唯一有效材质和默认外观。 |
| Partial Appearance | 说明独立材质适用的区域。保留其他区域原有语义和表面，按实现提供局部操作。 |
| Not Applicable | 展示功能或基础规范引用，保留原因与主题依赖。 |

## 矩阵与生成入口

仓库的 `node scripts/build-coverage.mjs` 根据目录 Anatomy、主题策略、已有 CSS 配方及验证证据生成各主题 `components/coverage.json` 的 `appearanceCapabilities`。`pnpm check:design-system` 校验结果是否与输入同步。使用 `node scripts/build-coverage.mjs --appearance-plan` 读取可供开发和生成任务使用的结果。包装后可通过 `@veyra-ui/theme-flat-glass/coverage` 读取。显式材质配方通过现有组件 Schema 的 `appearanceRecipes` 声明选择器证据、材质引用及验证入口。局部配方可指定 `scopeKind: region` 及所在区域策略。主题包里的矩阵记录名称、基础组件、分类、默认值、材质、应用区域、实现与验证状态、证据、Style Materials 依赖和排除原因。原生对照在同一组件的 `native` 项下记录。

Showcase 直接从矩阵读取已实现且验证通过的切换项及对应 CSS 映射。预览、规范和代码共用这组数据。分析规则基于组件职责与实际配方，只有经验证的显式配方才声明可切换。生成计划将目标标为复用、验证或实现后验证；无目标的组件保留功能展示。通过浏览器验收后记录 `verifiedBy`。变更 Theme Design Languages、Style Materials、Material Application Policy、Element Plus 版本或结构、Component Tokens 或验证结论后，重新执行分析并复核相应样例。新的主题接入时使用其自身的主题声明与配方证据自动建立矩阵。

Dark Minimal Glass 的 Checkbox 为 Solid，Element Plus Button 为 Solid，Native Button 和独立 ElCard 有 Solid 与 Glass。DatePicker 的触发器和日历浮层当前沿用 Solid，日历日期继续用独立的状态样式。Dialog 的 Glass 仅作用于对话框面板，遮罩是独立区域。

主题、通用参数、视觉配方、组件和组合示例各循现有归属。[主题设计](THEME_DESIGN.md) · [材质策略](MATERIAL_TIERS.md) · [UI Kit v1.2](UI_KIT_SHOWCASE.md)
