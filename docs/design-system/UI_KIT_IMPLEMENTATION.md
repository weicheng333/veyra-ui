# UI Kit 实现规则

产物归属和需要展示的内容以 [UI Kit Showcase v2.0](UI_KIT_SHOWCASE.md)（分类权威遵循 `ui-theme-classification` 六大分类）为准。共享能力封装与打包遵循 [SHARED_CAPABILITIES.md](SHARED_CAPABILITIES.md)，主题衍生与组合校验遵循 [THEME_EXTENSION.md](THEME_EXTENSION.md)。本文保留仓库的视觉、无障碍、Token、适配、实现与验收要求。具体设计参数沿用相应主题规范、JSON Token 和运行时 CSS。

## Design System Rules

- **视觉层级与一致性**。优先让用户辨认当前任务及主要操作。通过真实内容、字体、对齐和留白组织层次。重复用途沿用相同语义、组件和状态规则，避免重复装饰、重叠材质或多个同等强调的操作。
- **响应式**。共用内容容器、边距和栅格规则，并按内容限制宽度。字体标尺、说明等线性内容使用可读的最大宽度，色板与图标网格可占更宽空间。窄屏按阅读顺序折行或折列。少量内容使用明确的间距与对齐，不使用 `justify-content: space-between` 将相关内容推到宽屏两端。
- **信息结构**。区分 Section Title、Section Description、Group Heading、Preview Content、Metadata 与 Token / Code Information。预览优先于技术细节，分组标题仅在帮助定位时使用。同级内容保持一致的对齐方式和阅读顺序。
- **无障碍**。采用语义标题、可访问名称和可见键盘焦点。信息与可用状态应有文字或语义提示，避免仅凭颜色辨认。按实际前景和背景检查对比度，包含次级文本、图标、边界及焦点。验证键盘顺序、浮层关闭与焦点恢复，并支持 `prefers-reduced-motion`。动效减弱时保留必要的状态反馈。
- **真实与可复用**。优先使用共享 Token、主题既有配方和 Element Plus 组件。用 HTML、CSS 或真实组件渲染物料。截图可作为验收证据。图标优先使用 Element Plus Icons。展示样例不引入新的位图、独立 SVG 或外链图片。
- **命名与兼容**。继续使用现有小写连字符命名。Core 公共 CSS 变量用 `--uds-*`，Flat Glass 用 `--fg-*`，Element Plus 的 `--el-*` 由适配器映射。新增角色先查已有语义及公共导出。公共名称或路径变更须保留兼容别名并记录弃用范围及迁移方式。

### Token 层级与来源

| 层级 | 数据职责与现有例子 |
| --- | --- |
| Primitive Tokens | 定义可复用的基础值，如 `--uds-space-4`、几何尺度和动效时长。 |
| Semantic Tokens | 按意图提供稳定角色，如 `--fg-text-primary`、主题强调色、输入表面、焦点和状态色。主题或配色提供具体值。 |
| Component Tokens | 将基础值和语义角色映射到组件，例如 `--fg-control-height` 引用 Core 控件尺寸，`--el-color-primary` 引用主题强调色。组件专属值仅用于确有区别的部位或状态。 |
| Theme-specific Tokens | 存放无法跨风格共享的配方参数，如 Flat Glass 角光、材质阴影和扫描光。材质配方消费这些钩子，再由对应主题样例展示。 |

依赖方向为基础值 → 语义角色 → 组件及适配器。主题专属参数可参与当前主题的组件配方，无需成为 Core 角色。现有前缀是公共契约，按用途区分层级；同一前缀下保留历史命名。

设计意图的主要来源是 Core、主题和 Palette 的 JSON Token。浏览器的 CSS 变量与组件计算样式提供运行值。当前 CSS 手工维护，尚无通用 JSON → CSS 生成链路。修改已有映射时同步核对 JSON、Schema、CSS、适配器和展示；参数应从样张实际用到的 CSS 变量读取，避免在 Vue 或样例文案里维护独立数值。新增参数应明确来源、作用域、单位、用途及缺省行为。尚无映射的值按现状记录，涉及颜色叠加、继承或组件内部状态时在浏览器核对最终计算样式。[实现入口与路径](../architecture/ARCHITECTURE.md)

## Showcase Presentation Standard

| 信息层次 | 展示要求 |
| --- | --- |
| Preview | 用真实渲染呈现物料。可交互的状态应能由实际操作触发。 |
| Specification | 用紧凑分组呈现必要参数，统一命名、顺序及单位。通用值集中呈现，长表达式收进技术详情。 |
| Usage | 使用真实组件或布局示范物料的用途。相邻物料可共用一段有代表性的用法。没有独立交互的基础参考可链接相关组件示例。 |
| Implementation | 提供可定位的 JSON Token、CSS 变量、主题钩子或组件映射。必要的代码放在折叠、详情或复制面板。 |

### 页面展示结构

每个物料复用 **Preview → Toolbar → Detail Panel**。预览与核心样张常显，标题保持简洁。规格、适配、源码和补充用法通过预览下方的紧凑工具栏展开。工具栏使用 Element Plus 官方小图标加文字，按实际内容提供「规范与适配」「查看代码」「应用示例」。详情默认折叠，同一物料一次打开一项，再次点击当前按钮即可收起。展开不重置已挂载的样例状态，动效响应系统减少动效设置。

同一物料有独立预览分组时，各子项的「规范与适配」紧跟自己的预览，说明适用规则、组件映射和相关 Token。共享标尺、同一组件的状态矩阵和组合 Demo 沿用各自的物料入口。切换式预览随当前子项显示对应的规范面板。

- **Foundations**。保留字体标尺、基础尺寸、可操作布局和动效等核心样张。Token、复杂特效表达式和补充应用收在对应面板。预览可采用适合物料的线性、网格或交互布局。
- **颜色**。色块内显示当前配色的 HEX、完整 CSS Token 和复制图标，色块下方仅显示语义名称。半透明色以带 Alpha 的八位 HEX 展示。根据实际叠色选择可读的文字颜色。点击色块或使用键盘激活时复制所显示的 HEX。窄屏允许 Token 折行。各组提供应用示例和本组的 CSS 映射。按钮文字对比度随品牌主色展示，文字与背景的对比度随文字组展示。预览、复制和映射使用同一个 Token 登记表及运行值。
- **Visual Materials（视觉材质）**。仅展示纯静态表面与材质质感（V5 Glass / 轻表面 / 凹槽 / 金属高光），层序、CSS 类和参数进入规范面板，代码进入代码面板。
- **Interaction & Motion（交互与动效）**。展示扫描光、激光高光、磁吸与指针流光等动态能力；共享能力直接导入当前主题的 `dist/capabilities.mjs`，按该主题预设参数实时运行并披露参数契约、载体与减弱动效降级。
- **Components（组件）**。默认展示实际 Element Plus 组件与状态，保留 Native CSS 对照，并在末尾按需呈现基于主题设计语言发散的系统/业务组件（标注 `Derived` 与实现来源）。
- **Layouts & Blocks（布局与区块）与 Page Templates（页面模板）**。按六大分类动态展示已存在的空间、表单、导航与业务区块（无模板时自动省略页面模板栏目），通过工具栏公开引用关系与源码。

顶层粘性导航与响应式物料目录由各主题的 `theme-manifest.json` 经 `apps/showcase/src/data/themeTaxonomy.ts` 动态生成，仅呈现该主题实际拥有的分类。目录组中组件沿用七类官方条目，录入控件属于 Form & Data Entry。侧栏保留折叠、搜索与返回顶部交互，移动端从目录按钮展开面板。历史链接（`?section=extended` / `#component-scan` / `#component-laser` 等）自动映射至新分类。

新增物料复用 `MaterialShowcaseContainer.vue`。它用 `MaterialToolbar.vue` 与 `MaterialDetailPanel.vue` 实现披露交互。Foundations 通过 `FoundationSection.vue` 接入，组件目录通过 `GallerySample.vue` 接入。快速开始与开发材质说明是独立文档，保留安装步骤与说明的阅读结构。

代码来自对应的真实 Demo 源码，或标明用途的可复用最小示例。复制内容应与当前代码页签一致。展示主题专属参数时读取已有运行值或主题规范数据。

## Foundations 的运行映射

每项记录名称、语义角色、来源、值与单位（适用时）及可用主题或状态。下表规定各类物料额外要表达的数据和样例。映射按实际运行的 Native CSS、主题变量及适配器标注。

| 模块 | 数据与规格 | Preview 与 Usage | Implementation |
| --- | --- | --- | --- |
| Colors | 按画布／表面、文字、动作、边界、状态分组。记录用色角色、实际颜色、前景／背景配对和状态。基础色阶与组件映射单列。 | 色板结合文字、标签和 Alert，比较普通、强调、禁用及状态可读性。 | 展示当前 Palette、语义变量、值与适用 Element Plus 映射。 |
| Typography | 定义主字族和按平台排列的回退栈，含中文回退策略；角色包含字号、字重和无单位行高。品牌展示字体单列。 | Aa 与八级标尺，以及标题、按钮、输入、表格中的用途。 | 标尺用 Core Typography Token，组件字体注明已生效的主题或 Element Plus 映射。 |
| Iconography | 记录图标语义、名称、尺寸、颜色来源、装饰／操作类型和交互状态。 | 比较带文字、纯图标操作和状态标记。纯图标操作可通过键盘使用。 | 列出 Element Plus Icons 导入、尺寸与 `currentColor` 等实际用法。 |
| Spacing & Sizing | 记录间距尺度、控件与字段高度、内边距、组件间隙及密度级别。 | 使用等比例样张及按钮、字段和表单组展示间距与尺寸。 | 指出 Core 和主题变量及实际 Element Plus size 映射；不等价时保留两者差异。 |
| Radius | 记录按用途分组的圆角角色、实际值与圆形或胶囊条件。 | 比较同尺寸样张，并在 Button、Card、Dialog 中展示边界与裁剪。 | 映射到公共半径、主题形状和组件适配变量。标尺代码逐项对应可见样张。 |
| Borders & Shadows | 记录分隔、边界、焦点和深度角色；详情提供描边宽度、样式、颜色或投影参数。 | 比较轮廓、内嵌焦点及不同承载层的 Card、Popover 或菜单。 | 展示相应变量；多重 `box-shadow` 等完整表达式放入详情。 |
| Effects | 记录效果名称、适用层级、触发条件、组合限制与可用降级。 | 渲染渐变、叠色或光晕，展示其在画布、强调表面等场景的作用。 | 关联对应变量和配方；将风格专属效果的完整参数放入 Style Materials。 |
| Layout & Grid | 记录容器上限、边距、列数、间隙、折列条件及阅读顺序。 | 使用真实内容验证 Stack、Grid 和适合的分栏在宽窄视口中的行为。 | 链接既有容器、Grid／Flex 原语与本主题实际断点。 |
| Motion | 记录持续时间、缓动、触发、属性、显隐状态和减少动效行为。 | 用受控操作演示状态反馈与一个真实菜单或浮层的显隐。 | 映射至动效变量和组件用法，并提供 `prefers-reduced-motion` 验证方式。 |

运行平台要保留能覆盖中文的回退链，Web 可以沿用系统字体和最终的通用字体回退。在实际预览里检查中英文混排、数字和截断后的可读性。

## Typography Showcase 字体展示模板

### 字体总览

使用标题 Typography。顶部并列展示大尺寸 Aa 与 Font Family。Aa 以当前主题主色呈现，主字体家族名称在此显示一次。

### 字体层级

从大到小纵向排列八个层级。左列以实际字体样式显示层级名称，右列对齐显示 `字号 / 字重 / 行高`。行高使用无单位倍率。各行共用列对齐和间距。

| 层级 | 字号 | 字重 | 行高 |
| --- | ---: | ---: | ---: |
| Display | 48px | 800 | 1.1 |
| H1 | 40px | 800 | 1.15 |
| H2 | 32px | 700 | 1.2 |
| H3 | 24px | 700 | 1.3 |
| Body LG | 18px | 400 | 1.6 |
| Body | 16px | 400 | 1.5 |
| Small | 14px | 500 | 1.4 |
| Caption | 12px | 500 | 1.3 |

各风格可根据设计输入调整参考值。字号、字重和行高由 Typography Token 提供，右列参数与实际样张一致。

### 视觉与渲染

字体展板沿用主题背景，层级名称使用主文字色，参数使用次级文字色。通过留白和字号建立层次，采用限制阅读宽度的平面双列布局。窄屏保持样张与对应参数的阅读关系。展板共用一个 UI 字体栈，沿用现有主题变量并兼容 Element Plus。样张使用真实 HTML/CSS 文本。旧 `--uds-font-size-*` 保留给已使用这些尺寸的页面，与八级 `--uds-type-*` 排版角色并存。

## 组件与主题接入

- 以 Element Plus 官方 Overview 为目录基线，按 Layout、Basic、Form & Data Entry、Data Display、Navigation、Feedback & Overlay、Configuration & Utilities 分类。区分组件、服务或指令、配置行为与 CSS 参考，同一官方条目只设置一个入口。Color、Typography、Icon、Border 由 Foundations 承接，覆盖清单保留来自官方目录的映射。保留已有 Native CSS 对照。
- 每个官方条目在目录中记录一次[职责判定](#目录条目的职责判定)。组件示例展示真实的 Props、插槽或行为。
- 保持 Element Plus 官方 props、事件、插槽、键盘行为和组件语义。优先用公开主题变量映射，必要的样式覆盖放在独立适配器中。主题包不内置 Element Plus。组件颜色、字体、间距、圆角、动效沿用 Foundations。
- 按实际支持展示 Default、Hover、Active、Focus、Disabled、Loading，以及必要的尺寸、变体、错误、空态或展开态。分别记录公开 API、相关 Token、样例用法，以及仍依赖上游默认行为的部分；不支持的状态无需造样例。
- 浮层须在实际挂载位置验证配色、层级、可读性及键盘恢复。目录条目数、样例覆盖、样式适配证据和浏览器实测范围应分别记录，并标注依赖版本。[适配器指南](../guides/THIRD_PARTY_ADAPTERS.md) · [覆盖清单](../themes/flat-glass/ADAPTER_COVERAGE.md)

生成组件前执行 [Component Appearance Compatibility](COMPONENT_APPEARANCE.md) 的分析与验收。由生成的主题覆盖矩阵提供默认外观、可用选项和区域，验证实际挂载位置及原有接口。

### 目录条目的职责判定

新增、修改或接手续做一个预览时，先并排查看最接近的 Foundation 和组件示例，回答「用户从这个组件示例能学到什么独有用法？」在[现有目录](../../apps/showcase/src/data/flatGlassShowcase.json)记录结果。

| 审查结果 | 目录记录 | 验收依据 |
| --- | --- | --- |
| 基础规范已经完整回答该问题 | `foundation` 填其 ID | 导航指向基础规范，只维护一份样张。 |
| 组件与基础规范主题相近，且有独立用法 | `foundationDependency` 填其 ID | 规格链接上游。为独有用法登记[浏览器用例](../../tests/fixtures/foundations-browser/component-behaviors.mjs)，例如切换 ElText 后能看到文本从截断变为换行，改变 ElCol 的 offset 后能量到列位置移动。 |
| 组件的主要职责独立 | `foundationDependency` 显式填 `null` | 审阅组件预览及其已有 API。此值仅描述预览职责，颜色、排版等 Token 仍按原映射继承。 |

静态检查会拒绝漏填、失效的目标、重复的官方目录地址，以及缺少行为用例的相邻条目。浏览器按目录逐项执行已登记的用例。评审者仍需比较两处预览的教学目的，尤其要核实将条目标为独立的理由。交接时提供目录条目与验证结果即可恢复该判断。

### 主题兼容性

先读 [Theme Design Specification](THEME_DESIGN.md) 和对应的材质策略，使用现有主题 Schema 的 themeDesign。区分 Theme、Palette、Appearance、Depth、Variant 与 State。Showcase 只从实际登记的组件配方生成外观选项。Dark Minimal Glass 的 Solid 映射现有 `fg-button--flat` 和 `fg-appearance--flat`，Glass 映射 `fg-button--v5` 或 ElCard 默认适配。使用现有 Element Plus Props、Events、Slots 和实例状态。主题改名沿用稳定 ID、包导出、路由和 Palette 键，并保留旧名称别名。

新风格沿用基础语义、公开组件 API 和现有包边界。各配色共享目录、示例和集成方式。主题材质定义使用范围、降级策略和局部外观，保持参数与 Foundations 的单向依赖。Flat Glass 的七层背景、角光、内描边、无背景模糊及材质等级按 [材质分层](../themes/flat-glass/MATERIAL_TIERS.md) 和 [组合指南](../themes/flat-glass/AI_COMPOSITION.md) 执行，其布局示例为可选择的用法。

## Agent 执行与验收

仓库根目录的 [AGENTS.md](../../AGENTS.md) 是 Codex 执行入口。产物唯一归属和展示字段以 [v1.2](UI_KIT_SHOWCASE.md) 为准。本文规定工程实现、Token 映射及规则变更，测试细则见 [浏览器验收](../../tests/fixtures/visual-baseline.md)。

### 新增与修改物料的执行顺序

1. 先阅读 v1.2 产物规范，再读取本文与适用的主题、适配说明。
2. 判定唯一归属，查找能复用的 Token、材质、组件和示例。检查受影响的配色和适配器。仅有外观变化的组件归原组件，通用组合归 Patterns，业务演示归 Application Examples。
3. 查找并复用真实 JSON Token、CSS 变量和语义角色。确有缺口时，按变更流程新增语义 Token。
4. 确定真实组件和依赖。组件改动先核对所用 Element Plus 版本的 props、事件、插槽、状态和键盘行为。主题改动先核对 Foundations、Core 语义、Palette 和适配边界，再定义材质的范围与降级。
5. 用实际 HTML、CSS 或组件渲染预览，并复用 `MaterialShowcaseContainer.vue`。Foundations 复用 `FoundationSection.vue`、`FoundationTokens.vue` 和物料登记表，Component 目录复用 `GallerySample.vue`。样张及布局可按物料调整。
6. 展示规格。使用样张的运行值或权威 Token，记录单位、状态及必要区别。
7. 提供真实使用场景。保留已有组件 API 和可用交互，以引用方式组织用法；只有满足 v1.2 准入条件的新增公共接口才定义 Extended Component。
8. 建立开发映射。长 CSS、完整变量和代码放进现有展开区域。
9. 执行对应自动检查。本页基线覆盖不到的新主题、组件或状态，需要增加与改动对应的浏览器检查或验收步骤。
10. 检查浏览器截图和实际交互。记录真实结果、配色、视口、剩余验收范围和必要的兼容差异。

禁止在新模块重建平行展示模板、因个人偏好改全局 Token、创建冲突变量、用图片或截图冒充组件、引入规范之外的独立图标、在预览区堆积长参数，或凭源码宣称视觉验收完成。允许按物料调整布局、扩展主题效果和复合组件、补足语义 Token、局部优化旧实现，并通过真实截图持续评估。涉及规范、模板或公共 Token 的调整按变更流程处理。

### 验证清单

| 验收方式 | 当前覆盖 |
| --- | --- |
| `pnpm check:design-system` | 只读检查。验证 Core、Flat Glass、Palette 与组件规格的 Schema，八级排版 Token 与 Core CSS 的值，产物归属及依赖关系，包括相邻组件的 Foundation 链接目标和分类，包导出、元数据、覆盖清单和组合规则。检查 Core 与主题 CSS 中自定义变量命名、同文件同规则作用域重复声明、无回退的未声明项目变量、Foundations 必需 Token、共享模板及新增独立图片或图标资产。 |
| `pnpm typecheck`、`pnpm build` | 验证源码类型与构建。仓库根构建先通过静态设计检查，现有构建流水线使用同一入口。包内容和独立消费者可以额外运行包兼容性测试。 |
| `pnpm check:design-system:browser` | 构建并运行生产 Showcase。验证九个模块完整性、运行时 Token、色板和字体样张、实际尺寸、边框与材质、配色切换、溢出、键盘和减少动效。对四组文本组合断言阈值及标记，验证已安装版本的 Element Plus Select、Drawer 和基准交互，并输出截图。 |
| 人工视觉审查 | 依次观察焦点、留白、阅读顺序、层级、色彩、阴影、主题差异及窄屏使用体验。对渐变或玻璃上的文字、所有交互状态与跨浏览器字体进行定向复核。截图作为对比证据，检查者记录通过、差异及待验项。 |

Token 校验允许配色或组件在自己的作用域覆盖变量，也允许多个语义角色使用相同数值。静态检查验证声明关系。运行时检查补足九个模块在三套配色中的实际解析。完整人工清单、已知对比度例外、视口及运行命令见 [浏览器基线与复测](../../tests/fixtures/visual-baseline.md)。

### 规范变更流程

1. 说明变更原因，列明受影响的 Token、API／导出、配色、组件、样例和测试。
2. 判断是否影响既有消费者或已批准的视觉参数。涉及破坏性变更时，先确认迁移范围、兼容别名及弃用安排。
3. 更新对应的产物规范、工程规则或主题专属规范，再同步 JSON、Schema、CSS、组件／适配映射、Showcase 和生成清单。
4. 更新回归断言和视觉验收证据。记录兼容性、迁移步骤、实际通过项和待验项。阶段性改造的欠项纳入路线图。
