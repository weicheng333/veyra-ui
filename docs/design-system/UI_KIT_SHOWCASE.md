# VEYRUI UI Kit Showcase — 产物设计规范 v1.2

> **文档职责：** 仅规定一套视觉主题最终应交付的设计产物、各类产物的唯一归属、每项产物必须表达的信息，以及 Showcase 中的呈现要求。
>
> **适用范围：** VEYRUI 的 Foundations、Style Materials、Components、Extended Components，以及辅助的 Patterns & Examples、可视化展示与配套设计资源。
>
> **不包含：** 设计稿分析方法、物料提取流程、生成顺序、组件推导算法、代码工程架构、自动化测试流程、旧项目迁移步骤。相关内容由独立规范约束。
>
> **名称说明：** 本版将旧称 `Style-Extended Components` 简化为 `Extended Components（扩展组件）`。保留旧名称作为过渡别名，强调扩展的判断依据是**可复用能力**，而不只是视觉风格。

## 1. 总体原则与产物边界

### 1.1 四项核心产物

| 模块 | 唯一职责：定义什么 | 交付主体 | 不在这里重新定义什么 |
| --- | --- | --- | --- |
| **01 · Foundations（基础规范）** | 跨主题、跨组件共用的设计尺度、基础语义和表现规则 | Colors、Typography、Iconography、Spacing & Sizing、Radius & Shapes、Borders & Shadows、Effects、Layout & Grid、Motion | 不定义具体 Element Plus 组件的外观变体；不定义某一风格专属的完整效果配方 |
| **02 · Style Materials（风格物料）** | 某种主题独有的材质与视觉效果**组合配方**，以及材质应用策略 | Glass Surface、Inset Surface、Metallic Highlight、Scan Light、Laser Glow、专属几何/纹理等 | 不重建基础字号、颜色、圆角等尺度；不固化设备、信用卡等业务结构；不定义组件 API |
| **03 · Components（标准组件）** | Element Plus 标准组件在该主题下的真实外观、行为保持、尺寸、状态和支持的材质变体 | Button、Card、Input、Select、Table、Dialog 等组件 Showcase 与主题映射 | 不另建 Colors / Typography / Iconography 规范；不把 Solid / Glass 变体拆成两个独立基础组件 |
| **04 · Extended Components（扩展组件，可选）** | 基础组件尚未提供的、具备跨业务复用价值的**新结构、语义或交互能力** | 有独立职责、可复用接口和可运行行为的增强组件 | 不收纳仅换皮的 Button/Card；不收纳业务专属的 DeviceStatusCard、支付卡模型；不为凑数量强制生成 |

**归属规则：同一设计定义只能有一个权威归属；跨栏目可引用和演示，但不得复制一套新的数值、配方或接口定义。**

### 1.2 Patterns & Examples 不作为第五类强制物料

`Patterns & Examples（组合模式与应用示例）` 是 **Showcase 的辅助展示层**，用于证明一套 Token、风格物料和组件在复杂界面中如何组合。它可以随对应物料展示，也可以有独立索引，但**不增加第五套基础设计物料**。

- **通用组合模式（Patterns）：** 表单工具栏、筛选条、主次操作区域、表面嵌套、对话框内容布局等；用于说明组件协作方式。
- **业务演示场景（Application Examples）：** 信用卡、家庭设备面板、订单卡片、金融数据卡等；只是可视化载体，不应成为所有主题的通用组件交付义务。
- 组合结构具有明确、稳定、跨业务的独立职责、公开接口与交互能力时，**才可能**进一步定义为 Extended Component。

### 1.3 易混淆内容的统一判定

| 内容 | 归属 | 其他栏目的正确做法 |
| --- | --- | --- |
| 色值、语义颜色、色阶 | Foundations / Colors | Components 只引用颜色 Token 并展示实际效果 |
| 字体家族、排版等级、字号/字重/行高 | Foundations / Typography | Button、Table、Text 等组件只展示实际适配，不重做 Type Scale |
| 图标目录、语义、尺寸 | Foundations / Iconography | 组件通过 Element Plus Icons 调用图标，不再建立一份图标库 |
| 通用 `blur`、`opacity`、`gradient`、时长、缓动尺度 | Foundations / Effects / Motion | Style Materials 引用其基础参数，定义具体组合关系 |
| “玻璃表面 = 半透明 + 模糊 + 高光 + 边缘 + 阴影” | Style Materials | Card、Dialog 等仅引用此配方 |
| `Card` 的 Solid / Glass 外观 | Components / Card / Appearance | 不再放入 Extended Components |
| 自带扫描光的信用卡展示 | Style Materials 的 Application Example | 扫描光定义归 Materials；信用卡不是通用物料 |
| 设备在线状态业务卡片 | 业务示例或具体 App 组件 | 不因具有玻璃质感而升格为通用扩展组件 |
| 具有通用趋势、数值、内容插槽及交互契约的增强统计卡 | Extended Components（若确有新增复用能力） | 引用 Statistic/Card、Typography、Materials 等既有定义 |

---

## 2. Foundations — 基础设计规范

**定位：** 定义构建各种主题和组件均需要的基础视觉语言。该模块是基础 Token 与语义规范的权威来源。以下九类均应覆盖；具体样张数量依实际存在的 Token 而定。

| 类别 | 必须交付的定义和展示内容 | 明确排除的重复内容 |
| --- | --- | --- |
| **Colors** | 原始/品牌色阶、中性色、语义色、文本色、Canvas/Surface 色、边框色、交互状态色；颜色角色、真实色值、Token、深浅 Palette 对应、必要的配色与可读性说明；色板和典型前景/背景组合 | 不列出 `ElButton`、`ElAlert` 等组件的完整变体与状态矩阵 |
| **Typography** | 主字体与回退策略、品牌展示字体的适用位置、Type Scale、字重、行高、字距、数字/等宽文字、中文与英文混排样张；排版语义、实际数值、Token | 不在每个组件中重新定义字体层级；不将字体文件本身视为必交物料 |
| **Iconography** | 采用 Element Plus Icons 的图标目录、图标语义、命名映射、尺寸尺度、颜色角色、对齐与使用限制；真实图标样张 | 不重新设计 Icon 资源文件；不重复展示完整按钮/导航组件状态 |
| **Spacing & Sizing** | 间距尺度、Padding/Gap/Margin 角色、控制高度、宽高尺度、密度层级及可视化标尺、尺寸规则 | 不分别为每个 Button/Input 重建一套尺寸体系；组件只引用并展示结果 |
| **Radius & Shapes** | 通用圆角尺度、圆形/胶囊形等基础几何规则、形状角色与统一测量样张 | 不定义玻璃边缘反射、粘土膨胀轮廓等主题专属外观配方 |
| **Borders & Shadows** | 边框宽度/样式、分割线、通用阴影与 Elevation 尺度、焦点轮廓等基础规则及样本 | 不重复完整 Glass 多层边缘高光和金属阴影组合 |
| **Effects** | 可复用的基础效果参数和语义：渐变、透明度、模糊、叠色、遮罩、基础发光强度等；单一效果样本与 Token | 不将具体 Scan Light、Glass Surface、Laser Glow 等专属效果方案拆成第二份规范 |
| **Layout & Grid** | 容器、栅格列、Gutter、断点、对齐、布局密度、分栏与响应式规则及结构示意 | 不把完整设备管理页、支付卡排版等业务布局当作基础规则 |
| **Motion** | Duration、Easing、过渡等级、基础进入/退出及反馈规则、Reduced Motion 原则和可触发的基础样张 | 不重复某主题专属的扫描光轨迹、激光扫过配方；专属效果在 Style Materials 定义 |

### 2.1 Typography 的标准展示

- 顶部显示字体家族、可选的品牌展示字体及真实字形样张。
- Type Scale 用紧凑的分级表：例如 `Display / H1 / H2 / H3 / Body LG / Body / Small / Caption`，左侧应用真实样式，右侧以 `Size / Weight / Line Height` 展示数值。
- 这是**示例层级命名**；实际数值应由当前主题已确认的 Token 提供，而非强制每个主题使用固定字号。
- 完整字体栈及其他技术属性可在规格区查看，不逐行重复堆积在样张旁。
- 页面用规范化的最大阅读宽度；不让名称与参数在超宽屏两端相隔过远。

### 2.2 Colors、Iconography 与组件的边界

- `Colors` 只建立颜色体系及角色；Color Picker 属于 **Components / 表单输入**，是一个会改变颜色值的交互控件，不是颜色规范的重复页面。
- `Iconography` 定义 Element Plus Icons 的可用图标及规则；带图标的 Button、Menu、Input 等属于组件用法。
- 具备自身功能性 API 的 `ElText` 可在组件示例中展示截断、省略、类型等**组件行为**，但字体尺寸/家族/排版等级仍以 Typography 为准。
- `Layout & Grid` 定义栅格尺度与规则；`ElRow`、`ElCol`、`ElContainer` 等仅在 Components 中展示其**组件能力、接口和主题适配**，不另建断点与间距数值。

---

## 3. Style Materials — 风格专属物料

**定位：** 仅记录使该主题区别于其他主题的**可复用视觉配方**与应用规则。它使用 Foundations 的基本参数，但只对自己独有的效果组合负责。

**开放式集合：** 某一风格没有的材质或效果不应被强行补齐；有新且真实存在的视觉特征时可新增物料类别。

| 风格物料类别 | 应交付的专属定义（适用时） | 与 Foundations 的界限 |
| --- | --- | --- |
| **Material Identity** | 材质名称、辨识特征、材质角色、独立样片 | 不重复整个 Palette 或 Type Scale |
| **Surface Recipes** | Glass、Flat、Inset、Elevated 等主题表面配方；表面层数、混合关系、透明度/模糊/边缘光泽/边框组合 | 基础颜色、透明度、模糊和通用阴影在 Foundations 定义，这里定义**组合配方** |
| **Lighting & Reflection** | 环境光与高光方向、金属反射、边缘亮边、扫描光、光晕等专属光学表达 | 不重列所有通用 Glow / Shadow 数值尺度 |
| **Depth & Elevation Treatments** | 主题特有的立体、凹陷、悬浮、浮雕、接触关系和多层处理 | 通用 Elevation 尺度仍在 Foundations |
| **Signature Geometry** | 主题特有的 Blob、膨胀轮廓、装饰环、专属曲面等 | 普通圆角、圆形、胶囊形仍在 Foundations |
| **Decorations & Textures** | 主题装饰、噪点、磨砂、拉丝、纹样、背景图形等可复用处理 | 不重新定义图标语义目录或具体业务图案 |
| **Signature Light & Motion** | Scan Light、Laser Glow、特殊悬停反射等完整效果：视觉轨迹、触发、时长、缓动、停止/降级表现 | 基础 Duration / Easing 在 Foundations；这里负责专属效果如何组合与触发 |
| **Material Variants & Application Policy** | 主要/安静/强调/嵌入等材质角色，Solid 与 Glass 的适用区域、嵌套强度、组合限制和禁用情境 | 不把这些材质角色当成新的 Element Plus API 或独立组件类型 |

### 3.1 单项 Style Material 必须展示

1. **名称与视觉角色：** 如 `Glass Surface / Elevated`、`Scan Light / Interactive`。
2. **独立 Preview：** 使用真实 CSS 表现效果；可用中性的矩形、表面片或几何样本，不依赖信用卡/设备数据才能理解。
3. **配方与依赖：** 说明组合了哪些 Foundations Token、是否有风格专属 Token，给出关键参数、覆盖关系与必要变体。
4. **适用与限制：** 哪些组件区域适合使用、与 Solid Surface 如何搭配、避免重复玻璃化的情形。
5. **交互与降级（适用时）：** Hover/Focus/Enter 的触发，Reduced Motion 和不支持效果时的替代行为。
6. **Application Example（可选）：** 一个或多个业务载体用于证明复用性，必须标明“示例，不是物料定义”。

### 3.2 Flat Glass V5 应如何归属

- `A · Glass / B · Surface / C · Inset`：作为 **Surface Recipes** 的材质角色和样本。
- 七层背景、亮边、内描边、叠层阴影：按用途归入 **Surface Recipes / Lighting / Depth Treatments**，共同形成风格配方；不要分别在 Foundations 重定义一整套。
- `Scan Light`：作为 **Signature Light & Motion** 的独立效果；它可展示在空白材质片上。
- `Metallic Highlight`：作为 **Lighting & Reflection** 的独立效果；金属芯片只是应用示例。
- `Laser Glow`：作为 **Signature Light & Motion** 的独立可交互效果。
- 信用卡、设备状态面板：归为 **Application Examples**；可展示效果组合，但不属于风格物料本体。
- `Compact / Card / Pill` 若仅是通用圆角尺度：归 **Foundations / Radius & Shapes**；若附带独有的玻璃高光边缘配方，则仅把**该配方**留在 Style Materials。

### 3.3 Material Application Policy — 材质应用约定

每个主题在现有元数据中声明 Material Application Policy。应用策略描述各区域的默认外观、已实现选项和限制。作品中的材质配方与深度效果由 Style Materials 提供。[主题设计规范](THEME_DESIGN.md) · [Dark Minimal Glass 材质策略](MATERIAL_TIERS.md#material-application-policy)

---

## 4. Components — Element Plus 标准组件体系

**定位：** 专门展示**真实组件**在当前主题下的样式与行为，不再将 Foundations 的颜色、字体、图标或边框规范重新放入组件分类。

**组件范围以项目实际采用的 Element Plus 版本为准。** 下表沿用 v1.1 中的组件条目作为展示基线；若某条目在当前版本中不存在，应标记不适用，不应虚构实现。

| 展示类别 | 对应组件（沿用 v1.1 范围） |
| --- | --- |
| **A. 布局与容器** | Layout、Layout Container、Space、Scrollbar、Splitter、Divider |
| **B. 基础交互与文本控件** | Button、Link、Text（仅组件行为；字体规范属于 Foundations） |
| **C. 表单与录入** | Autocomplete、Cascader、Checkbox、Color Picker Panel、Color Picker、Date Picker Panel、Date Picker、DateTime Picker、Form、Input、Input Number、Input Tag、Input OTP、Mention、Radio、Rate、Select、Virtualized Select、Slider、Switch、Time Picker、Time Select、Transfer、TreeSelect、Upload |
| **D. 数据展示** | Avatar、Badge、Calendar、Card、Carousel、Collapse、Descriptions、Empty、Image、Infinite Scroll、Progress、Result、Skeleton、Table、Virtualized Table、Tag、Timeline、Tree、Virtualized Tree、Statistic |
| **E. 导航** | Affix、Anchor、Backtop、Breadcrumb、Dropdown、Menu、Page Header、Steps、Tabs、Pagination、Segmented |
| **F. 反馈与浮层** | Alert、Dialog、Drawer、Loading、Message、Message Box、Notification、Popconfirm、Popover、Tooltip、Tour |
| **G. 配置与辅助** | Config Provider、Watermark |

**不在 Components 中建立独立的 `Color / Typography / Icon / Border` 规范卡。** 对应规范仅保存在 Foundations。`ElIcon` 如作为图标承载组件使用，可在相关组件中展示其用法，但不重复 Iconography 图标目录。Color Picker 属于具备功能的输入组件，不属于重复的 Colors。

### 4.1 每个适用组件必须呈现的内容

| 字段 | 所需表达的信息 | 禁止重复的内容 |
| --- | --- | --- |
| **Identity & Base** | 组件名、所属类别、对应 Element Plus 基础组件 | 不再讲一遍颜色/排版基础定义 |
| **Default Preview** | 真实可运行组件的当前默认外观与交互 | 不以截图代替；不把静态轮廓当成完整组件 |
| **Anatomy（适用时）** | 组件可见区域：例如 Input 的前缀、输入区、后缀 | 不重列所有基础间距数值 |
| **Appearance（适用时）** | 主题内真实支持的 `solid`、`glass` 等材质外观及切换 | 不将 `Glass Card` 另算扩展组件 |
| **Variant / Type（适用时）** | Primary、Default、Success、Danger 等语义/外观类型 | 不重建语义颜色体系 |
| **Size / Density（适用时）** | 组件支持的实际尺寸/密度及并排或切换预览 | 不重新定义间距尺度 |
| **State（适用时）** | Default、Hover、Focus Visible、Active/Selected、Disabled、Loading、Error、Empty 等实际有效状态 | 不对不具备该状态的组件强行伪造 |
| **API Compatibility** | 现有 Props、Events、Slots 的关键使用规则；若有主题外观 API，明确它与基础 API 的关系 | 不随意改写 Element Plus 的已有语义 |
| **Dependency Mapping** | 只**引用**该组件使用的 Foundations Tokens 与 Style Material ID | 不复制一套新的字体栈、色值或玻璃配方 |
| **Usage & Constraints** | 真实使用场景、可访问性与材质适用限制、必要代码例子 | 不强制生成信用卡/设备等业务组件 |

### 4.2 Theme / Appearance / Depth / Variant / State 的区分

| 维度 | 含义 | 示例 |
| --- | --- | --- |
| **Theme** | 整体设计系统及其配置 | Dark Minimal Glass、Clay |
| **Appearance** | 同一主题内的材质呈现方式 | `solid`、`glass`（仅支持者） |
| **Depth** | 表达层级与距离的独立处理 | Soft Depth、内缘、阴影 |
| **Variant / Type** | 组件语义或功能类型 | `primary`、`danger`、`success` |
| **Size / Density** | 组件大小和信息密度 | `small`、`default`、`large` |
| **State** | 当前交互/数据状态 | `hover`、`focus`、`disabled`、`loading` |

组件默认外观遵循主题的 Material Application Policy，并引用 Style Materials 的配方。对确实实现多个 Appearance 的组件，Showcase 提供 `Solid / Glass` 分段切换；仅有一种时不显示切换器。可以有全局预览默认值与局部覆盖，但不得借预览切换修改全局 Theme 定义。材质切换不得破坏组件原本的 Props/Events/Slots 和功能行为。

组件的 Single、Multi、Partial 与 Not Applicable 决策来自主题的 [Component Appearance Capability Matrix](COMPONENT_APPEARANCE.md)。局部材质明确标注实际作用区域。

### 4.3 组件的风格混合不是分类错误

例如 `Card` 使用 Glass 外层、`Input/Select` 使用 Solid/Inset 内层、主操作 Button 使用强调色，是**同一主题的材质分配**；此规则由 Style Materials 的 Material Application Policy 定义，Components 只负责展示被允许的组合和组件状态。

### 4.4 功能性/配置性组件的展示边界

Layout、Config Provider、Loading 等条目不一定具有独立的多种外观。其 Showcase 可以侧重组件结构、真实功能与关键配置，不要求填满所有视觉变体或状态字段。所有组件状态都以其真实 API 与实际支持情况为准。

---

## 5. Extended Components — 扩展组件（可选）

**定位：** 只有当标准 Element Plus 组件及其普通组合不足以描述某项**跨业务可复用的独立 UI 能力**时，才定义新的扩展组件。风格只是其可配置的外观，不是产生扩展组件的理由。

### 5.1 准入边界

同时符合以下条件才建议纳入 Extended Components：

1. 有明确、稳定的**独立职责**，不是单纯更换背景、圆角、光效或阴影。
2. 增加可重用的**结构、语义或交互行为**，相较基础组件有实际能力差异。
3. 拥有可描述的对外配置契约：适用的 Props、Events、Slots、状态或子组件组合约束。
4. 不绑定一个具体业务领域的数据模型；能够在多种 App/页面中复用。
5. 能复用已有 Foundations、Style Materials 和 Element Plus 组件，不另立一套视觉基础规则。

**缺乏上述条件时，允许本主题的扩展组件列表为空。** 不为了栏目完整而创造没有价值的组件。

### 5.2 推荐交付的扩展类型（只在确有需求时）

| 类型 | 合理候选 | 不成立的例子 |
| --- | --- | --- |
| **增强型信息容器** | 有标题、工具区、收缩、插槽或独立布局行为的通用 Panel | 仅把 `ElCard` 背景改成玻璃的 `GlassCard` |
| **复用型数据展示** | 具有数值、单位、趋势、变化状态、空值处理与内容插槽的 `StatCard` | 仅带橙色阴影的普通 Statistic |
| **独立状态语义控件** | 有图标/文本/状态语义、密度和可访问性规则的 `StatusIndicator` | 只有一个绿色光点的装饰物 |
| **通用交互结构** | 具有自有布局、可控展开/过滤/快捷操作契约的增强工具条 | 把 Input + Button 放在一起、但没有独立可复用能力的示例 |

### 5.3 单个扩展组件必须展示

- **Identity & Purpose：** 名称、独立职责、跨业务适用场景及其与现有组件的能力差异。
- **Preview & Anatomy：** 真实可交互的样本、主要结构与必要插槽位置。
- **Interface Contract：** 适用的 Props、Events、Slots、受控/非受控行为及状态含义。
- **Variants / Appearance / States：** 真实支持的尺寸、材质与交互状态；不重复 Foundations 基础定义。
- **Dependencies：** 所使用的 Element Plus 基础组件、Foundations Token、Style Materials ID。
- **Usage & Constraints：** 典型的非业务绑定使用方式、限制和代码示例。

### 5.4 明确排除的内容

- `Glass Button`、`Clay Button`、`Metal Card` 等仅换材质或视觉形态的组件：归 **Components 的 Appearance**。
- `Scan Light`、`Laser Glow`、金属高光等可以独立复用的视觉效果：归 **Style Materials**。
- 由 Input、Select、Button 等组成但没有独立通用能力的筛选面板：归 **Patterns**。
- `DeviceStatusCard`、支付卡、订单卡等业务数据结构：归 **Application Examples** 或具体 App 的业务组件，而非 VEYRUI 核心扩展组件。

---

## 6. UI Kit Showcase — 最终可视化展示

### 6.1 信息架构

单一主题的 Showcase 包含：

1. **Overview**：主题名称、风格定位、可用 Palette、材质角色、代表性示例。
2. **Foundations**：九类基础规范的权威样张和规格。
3. **Style Materials**：仅该主题独有的视觉配方及材质应用策略。
4. **Components**：以 Element Plus 为基础的真实组件、状态、尺寸与支持的 Appearance。
5. **Extended Components（按需）**：实际存在的通用增强组件；没有时不显示空页面。
6. **Patterns & Examples（辅助层，按需）**：常见组合模式与业务演示场景，引用已有定义。
7. **Specifications / Development Mapping（上下文详情）**：随物料或组件提供可展开的 Token、属性和代码信息；可以有统一检索入口，但**不复制一套平行规范**。

### 6.2 内容层次与视觉展示

采用共同的表达层次，但不要求每类物料使用完全相同的视觉卡片：

- **Preview**：以可运行的 HTML/CSS/组件优先展示真实效果。
- **Specification**：只展示该产物自己负责定义的核心参数；其他规范用引用说明。
- **Usage**：说明适用场景、约束和实际组合方式。
- **Implementation Mapping**：完整 Token 引用、相关 CSS 或 Vue/Element Plus 示例，可折叠、复制。

具体布局按物料决定：Typography 使用紧凑 Type Scale 表；Colors 使用语义色板/色阶矩阵；Iconography 使用图标网格；Motion 使用可触发动画；组件使用可交互变体与状态展示。**不允许为了统一模板而令所有模块机械地长成相同的卡片列表。**

### 6.3 可复用 Showcase 条目字段

| 字段 | 含义 | 适用性 |
| --- | --- | --- |
| **Name / Category / Owner** | 唯一名称、归属模块、所属类别 | 所有条目必需 |
| **Preview** | 真实样张；交互对象可操作 | 所有可视觉表达的条目必需 |
| **Definition / Role** | 该条目自身职责与适用目的 | 所有条目必需 |
| **Specifications** | 自身拥有的参数或接口，不重复上游规范 | 按归属填写 |
| **References** | 引用的上游 Token、材质或基础组件 | 存在依赖时必需 |
| **Variants / States** | 当前条目真实支持的外观、尺寸与状态 | 按需展示，不强制凑齐 |
| **Usage / Constraints** | 正确用法、适用场景、避免的误用 | 所有条目必需 |
| **Developer Mapping** | 可复制的 Token 或代码映射 | 存在实现时提供 |

### 6.4 跨主题与多外观展示规则

- `Theme` 切换整个主题；`Palette` 改变主题配色；`Appearance` 切换组件当前支持的局部表面材质；`Variant` 和 `State` 是组件自身维度。
- 同一组件可有 Solid/Glass 两种外观，但不能为了展示一致性伪造未实现的第二套材质。
- Solid/Glass 预览切换只改变对应组件的视觉样式，不得破坏组件的数据或交互语义。
- 特定主题允许 Solid 与 Glass 分层共存；具体使用边界由 Material Application Policy 提供。
- 不为所有主题强制创造同样数量的 Palette、材质效果或 Extended Components。

### 6.5 示例载体的归属与展示限制

- 信用卡、设备面板可用于验证 Scan Light、Metallic Highlight、Glass Surface 的组合表现。
- 示例必须标明所引用的正式物料和组件，并标注 `Example / Not a Design Token or Core Component`。
- 示例内部的品牌符号、卡号、设备名称等不得被固化为通用设计系统的必选 API。
- 演示载体可以在多个位置被引用，但视觉配方、组件定义和 Token 应始终指向各自的唯一权威位置。

---

## 7. 配套设计资源 — 最终交付种类

以下仅规定产物类型，不限定项目文件路径、代码组织方式或生成流程。

| 交付物 | 必须包含的内容 |
| --- | --- |
| **UI Kit Showcase** | Overview、Foundations、Style Materials、Components，以及按需的 Extended Components 和 Examples；真实可交互的预览与上下文规格 |
| **Foundations Design Tokens** | 颜色、字体、图标映射、间距尺寸、圆角、边框阴影、基础效果、布局、动效及语义关系 |
| **Style Material Definitions** | 风格配方、材质角色、专属效果参数、对基础 Token 的引用、适用规则、交互与降级要求 |
| **Theme Styles** | 主题背景、基础语义样式、材质组合、必要的 CSS 变量与规则 |
| **Element Plus Theme Styles** | 标准组件的主题样式、实际支持的 Appearance / Variant / Size / State 及关联映射 |
| **Component Specifications** | 各标准组件的关键 API 兼容说明、结构、真实变体与状态、Token 和材质引用 |
| **Extended Component Specifications（按需）** | 通用增强能力、结构、Props/Events/Slots、交互状态、依赖和示例 |
| **Material / Component Catalog** | 唯一归属、名称、角色、可用外观、依赖关系、Showcase 入口 |
| **Patterns & Examples（按需）** | 通用组合和业务演示，引用已存在物料，不成为重复的权威规范 |

**配套资源与 Showcase 的定义必须一致。** 视觉样本需要映射到实际 Token/组件；不可出现展示页面中的参数与开发交付物矛盾的情况。

### 7.1 产物准确性要求

- **不额外生成图片、位图图标或自定义 SVG 资产。** 图标使用 Element Plus 官方图标资源；视觉效果优先由真实 CSS/HTML/Vue 表达。
- Showcase 可包含可视化的业务演示，但不可依赖截图作为实际组件实现。
- 每个主题拥有自身所需物料和 Appearance，**不强制凑齐**未出现的效果或扩展组件。
- 组件的规范字段、状态和变体必须与实际实现对应；不可仅写出名称而没有对应行为。
- 设计系统内**基础数值在 Foundations 定义、专属材质配方在 Style Materials 定义、组件外观与行为在 Components 定义、额外通用能力在 Extended Components 定义**。

---

## 8. v1.1 → v1.2 分类调整对照

| v1.1 条目/问题 | v1.2 处理 | 处理原因 |
| --- | --- | --- |
| Components / A. 基础样式中的 Color、Typography、Icon、Border | 从 Components 的独立规范条目移除，归 Foundations | 消除重复归属 |
| Components / Text | 保留为功能性文本组件的 API 展示，不再重做 Typography | 区分排版规范与组件行为 |
| Style Materials / Surface、Lighting、Depth 与 Foundations / Effects、Shadows 交叠 | Foundations 定义基础参数；Materials 定义风格专属组合配方 | 区分基础 Token 与视觉配方 |
| Style Materials / Geometry 与 Foundations / Radius & Shapes 交叠 | 通用形状在 Foundations；专属装饰几何在 Materials | 不按形似重复分类 |
| Style-Extended / Style Variants | 移至 Components / Appearance | 换皮不等于新增组件 |
| Style-Extended / Decorated Components | 单纯视觉效果归 Materials；标准组件装饰变体归 Components | 根据所有权拆分 |
| Style-Extended / Composite Components | 无独立能力者归 Patterns；真正有通用接口/行为者归 Extended Components | 避免把示例误做组件 |
| Style-Extended / Usage Patterns | 移至辅助的 Patterns & Examples | 用法示例不应成为第四类权威组件定义 |
| 风格物料中的信用卡、设备面板 | 标为 Application Examples；核心视觉定义仍留在 Materials | 分离演示载体与可复用物料 |
| Solid 与 Glass 混用无明确规则 | 增加 Material Application Policy + Components 的 Appearance 展示 | 允许有目的地混用，避免强制玻璃化 |
| 多个 Appearance 的组件缺少对照 | 在组件 Showcase 中按支持情况提供切换 | 一套组件 API 对应不同材质外观 |
| 每行或每卡堆积完整 CSS、Token | Preview 优先；详细开发映射按需折叠/复制 | 强化规范可读性且不丢失数据 |
| 扩展组件栏目必须填满 | 改为按需可为空；不生成业务专属组件凑数 | 保证可复用价值 |

## 最终产物定义

> **VEYRUI UI Kit Showcase = Foundations（基础设计定义） + Style Materials（主题专属视觉配方） + Components（Element Plus 标准组件主题适配） + Extended Components（按需存在的通用扩展能力） + Patterns & Examples（辅助演示） + 配套设计资源。**
>
> 四类核心产物分别负责**基础定义、风格配方、标准组件、额外通用能力**；Patterns & Examples 不参与重复定义。

*本文件为纯产物规范，不包含生成流程、工程架构、测试方案或项目迁移实施指令。*

---

仓库配套入口：[UI Kit 实现规则](UI_KIT_IMPLEMENTATION.md) · [Flat Glass 材质分层](MATERIAL_TIERS.md) · [浏览器验收](../../tests/fixtures/visual-baseline.md)。
