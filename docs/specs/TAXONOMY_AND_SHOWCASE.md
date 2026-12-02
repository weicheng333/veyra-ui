# 分类、物料注册与展示规范（Taxonomy & Showcase）

> **职责边界**：规定 VEYRUI 的物料分类权威、V2.2 准入与守恒边界、统一主题清单契约、Showcase 展示结构与防漂移门禁。分类由 VEYRUI 自主维护。

---

## 1. 权威分类字典与 Skill 同步机制（基于 VEYRUI 分类字典` 裁剪）

仓库唯一工程数据源为 `@veyra-ui/core/taxonomy`（[ui-theme-taxonomy.json](../../packages/core/taxonomy/ui-theme-taxonomy.json)），非组件目录沿用裁剪后的既有字典，组件目录使用 Element Plus 官方七组与 VEYRUI 三组，合计 **5 大一级分类 + 47 个二级分类**。**已删除**：一级分类 `layouts-blocks`（布局与区块，整类 8 子类）与 `foundations` 下的 `图标`（`icon`，因全站强制复用 `@element-plus/icons-vue`）、`动效参数`（`motion-params`）、`阴影`（`shadow`）、`透明度`（`opacity`）、`空间与响应式`（`spatial-responsive`）；其余名称逐字保持：

| 一级分类 ID | 中文名 | 英文名 | 初始二级分类数 | 二级分类清单 |
| --- | --- | --- | ---: | --- |
| `foundations` | 基础规范 | Foundations | 7 | 色彩、字体、间距、尺寸、圆角、边框、视觉层级 |
| `materials` | 视觉材质 | Visual Materials | 8 | 平面、玻璃、金属、柔性、浮雕、纹理、光学、渐变 |
| `interaction-motion` | 交互与动效 | Interaction & Motion | 13 | 指针与拖拽手势、组合交互流程、基础动效、微交互动效、物理动效、转场动效、滚动动效、文字动效、光影特效、材质特效、粒子特效、背景特效、空间与图形特效 |
| `components` | 组件 | Components | 10 | 基础组件、配置组件、表单组件、数据展示、导航、反馈组件、其他、主题必备组件、常用交互模式、标志性组件 |
| `page-templates` | 页面模板 | Page Templates | 9 | 品牌营销、后台管理、数据分析、电子商务、AI 应用、金融应用、内容应用、创意应用、通用功能 |

「组件」仍为一级入口，路由仍为 `section=components`。七个官方组按本项目安装的 Element Plus 2.14.7 [官方总览](https://element-plus.org/zh-CN/component/overview.html) 排序，后三组为 VEYRUI 自定义。完整条目见[组件清单](COMPONENT_CATALOG.md)；没有独立 Element Plus 控件的基础条目使用主题原生示例。其他尚未实现的标准条目链接官方文档，不写入主题物料清单。

### 版本同步与边界约束

1. **仓库内授权**：分类标准由 VEYRUI 维护，仓库内分类字典是唯一权威。
2. **版本升级同步流程**：当 VEYRUI 调整分类，或 Element Plus 版本变化需更新官方七组时，由 VEYRUI 仓库执行三步同步：
   - 核对分类字典及边界判定变化并更新 `packages/core/taxonomy/ui-theme-taxonomy.json`；
   - 更新本文档中的判定例与审查清单；
   - 运行 `node --test tests/taxonomy-validation.test.mjs` 验证全仓主题清单与共享能力注册表零漂移。
3. **禁止擅自修改字典**：不得私自合并、删除、重命名现存 5 大一级分类及 47 个二级分类（`布局与区块` 及基础规范 `图标`、`动效参数`、`阴影`、`透明度`、`空间与响应式` 的删除为用户明确决定，不得自行恢复；如需恢复须经用户确认）；扩展时必须登记于权威字典；组件目录按本节规则同步。
4. **字典完整 ≠ 主题填满**：分类字典完整保留现存全部二级分类，但任何主题都不必填满；无实现的自定义子类在展示层自动省略，严禁为凑齐分类伪造占位物料。

---

## 1.5 建设策略：核心四向 + 需求驱动两向

分类体系为裁剪后的五大类，建设投入分两档：

| 档位 | 一级分类 | 策略 |
| --- | --- | --- |
| 核心建设 | `foundations`、`materials`、`interaction-motion`、`components` | VEYRUI 主动建设、扩展与填充，提供完整设计语言、视觉材质、交互动效、组件及基础布局能力 |
| 需求驱动 | `page-templates` | **不主动通用化扩展，不为填充而造样例**；仅在具体项目需求出现、或保留具有真实设计价值的原始资产时登记 |

执行约束：

1. **布局与区块已删除**：`layouts-blocks` 整类及其 4 项物料（页面容器与侧栏骨架、响应式多列栅格、设备视图导航区块、设备筛选表单区块）已移除，不迁移；页面模板的 9 个二级分类保留。具体页面布局由项目自行完成。
2. **基础布局能力不受影响（不属已删除范围）**：`Grid`/`Container`/`Space`/`Splitter`/`Divider`/`Affix`/`Scrollbar` 等布局组件归 `components / 基础组件` 等官方分类；间距、尺寸规则归 `foundations / 间距、尺寸`。它们是核心建设内容，必须完整保留，不得因本策略下调。
3. **原始资产按真实语义保留**：已有区块/页面物料若具独立区域职责、组合关系与设计价值则保留登记；仅为展示组件或材质的应用示例，降级为对应物料的应用示例，不占用 `page-templates`。
4. **自动隐藏**：主题无有效物料时，对应一级栏目与二级分组在 Showcase 中自动省略；严禁占位卡片、"即将推出"或空壳栏目。
5. **职责划分**：VEYRUI 提供设计语言与能力；具体页面布局、区域组织与信息架构由具体项目依据产品需求完成。新增区块/模板须注明来源需求或原始设计，且仍需完成准入判定与 `classification-trace.json` 守恒。

---

## 2. 独立物料准入、拆分粒度与守恒规则（V2.2）

### 2.1 独立物料 vs 附属信息

新增或评审任何物料前，必须先回答：**去掉展示标题、替换演示载体或改换代码封装后，该对象的设计职责是否仍独立成立？**

| 对象性质 | 处理方式 | 说明 |
| --- | --- | --- |
| **独立物料（ASSET）** | 登记至 `theme-manifest.json` 或 `packages/effects/registry.json` | 拥有唯一 `id`、唯一主分类（1 个一级 + 1 个二级）与明确职责 |
| **局部属性（PROPERTY）** | 留作所属物料参数或 Token | 如玻璃的内缘高光层、单组件私有阴影；只有存在独立共享规则时才入 `foundations` |
| **静态状态（STATE）** | 归入组件/材质状态说明 | Hover / Focus / Active / Disabled 静态样式本身不是动效 |
| **已有变体（VARIANT）** | 默认记于主物料内部；语义显著独立时另立 ID 并以 `VARIANT_OF` 关联 | 变体计数保持一致，不重复统计 |
| **应用示例（EXAMPLE）** | 挂载至对应材质/组件/动效的示例区 | 仅用于说明用法的组合样卡不自动升格为独立布局或新组件 |
| **设计关系（RELATION）** | 登记至 `relationships`（`USES` / `NESTED_IN` / `COMBINES_WITH` / `MAY_CONFLICT_WITH` 等） | 不为组合/嵌套关系发明平行分类 |

### 2.2 拆分、去重与主体守恒

1. **先识别整体，再拆解内部能力**：完整业务组件（如 VISA 信用卡、支付面板、主题切换器）在提取出内部金属材质或扫描光效后，**主体必须保留在 `components` 中，绝不可被拆散消失**。
2. **禁止按名称或同事件盲目合并**：即使两项效果都监听 `pointermove`，只要作用区域、运动路径或视觉结果不同（如表面聚光 vs 边缘高光），必须作为独立能力建档。
3. **来源可追溯**：批量导入或全量重分类外部主题资产时，按 V2.2 产出或核对 `classification-trace.json`（处理方式：`RETAINED` / `RECLASSIFIED` / `SPLIT` / `MERGED` / `ATTACHED` / `UNRESOLVED`），杜绝静默丢弃主体。

---

## 3. 典型跨分类边界判定参考（正反例）

| 常见输入对象 | 正确归属 | 常见误判与排除理由 |
| --- | --- | --- |
| 普通强调色渐变（如 `--fg-accent-gradient`）、画布底色晕染 | `foundations / 色彩` | **误判为 `materials / 渐变`**：单一色值或局部装饰渐变不等于可复用完整表面配方 |
| 具有独立表面角色与层级语义的多层渐变载体配方 | `materials / 渐变` | 具备独立表面表达与跨载体复用职责时才入 `materials` |
| Flat Glass V5 无模糊玻璃表面 | `materials / 玻璃` | 不以是否使用 `backdrop-filter` 一刀切；有完整玻璃质感表面证据即成立 |
| 静态玻璃材质 vs 指针驱动 SVG 动态折射扰动 | 前者 `materials / 玻璃`，后者 `interaction-motion / 材质特效` | 静态表面配方与动态光学/形变效果严格分离 |
| 同一展示组内的真正内凹质感（Inset）与实底平面（Quiet Solid） | 分别归 `materials / 浮雕` 与 `materials / 平面` | 不因同处旧文档或同一展示区而强行归并 |
| VISA 信用卡、设备流光控制面板、独立支付面板 | `components / 业务` | **误判为示例或拆碎丢失**：具备明确领域语义与完整结构即独立业务组件 |
| 主题配色切换器（Theme Switcher） | `components / 系统功能` | 系统级全局状态控件，内部切换过渡动画可另行引用动效能力 |
| 两张并排展示玻璃材质叠加的卡片 | 材质应用示例 + `relationships`（不单独登记为区块） | **误判为空间布局**：缺少独立页面区域与响应式排布契约 |
| `Spacing` / `Sizing` 规范标尺 vs 通用 `Row`/`Col`/`Space` 控件 | 前者 `foundations / 间距、尺寸`，后者 `components / 基础组件` | 参数规范与通用布局控件不可混为一谈 |
| 指针跟随聚光（Cursor Spotlight）vs 指针跟随边缘高光（Edge Highlight） | 同属 `interaction-motion / 光影特效`，但**必须独立建档** | 前者照亮内部表面，后者严格约束于边框并带外溢光晕，语义与算法均不等价 |
| 环绕边框流光（Border Beam）vs 表面扫光（Surface Shine）vs 激光扫描（Laser Scan） | 均属 `interaction-motion / 光影特效`，各自独立 | 分别为自主环绕边框光束、单次斜向表面反光带、结构化定向扫描光束 |
| 磁吸按钮（Magnetic Button） | 按钮归 `components / 基础`，磁吸物理场归 `interaction-motion / 物理动效` | 组件通过 `USES` 引用动效能力，绝不把动效算法伪装为组件 |
| `Upload`、日期/时间族（`DatePicker` / `DateTimePicker` / `TimePicker` / `TimeSelect`） | 统一归 `components / 表单`（`Calendar` 仍归 `数据展示`） | **误判为输入或选择**：V2.2 明确将文件上传与日期时间字段归入表单专用录入控件 |
| `Progress`、`Skeleton`、`Empty`、`Result`、`Message Box` | 统一归 `components / 反馈` | **误判为数据展示**：均以进度、占位、空态或操作结果状态反馈为主职责 |
| `Segmented`（分段控制器） | 归 `components / 选择` | **误判为导航**：组件本体为离散单选 `v-model` 控件（无 Tab 面板） |
| `Affix`（固钉） | 归 `components / 布局` | **误判为导航**：本质为滚动吸顶定位包装容器，不承担路由/视图导航 |
| `Rate`（评分）、`Steps`（步骤条）、`Infinite Scroll`（无限滚动） | 分别保留于 `输入`、`导航`、`数据展示`（`behavior`） | 按主要数值输入、步骤流程定位、列表渐进加载语义判定 |

---

## 3.5 组件标准命名、注册粒度与跨主题语义身份

1. **本体标准命名**：组件主名称（`name.zh` / `name.en`）必须采用组件本体的通用标准名（如 `文本`、`栅格`、`布局容器`、`间距`、`分割线`、`结果`、`按钮`、`卡片`、`信用卡`、`设备控制面板`），**严禁**以某项子功能（如“文本截断”“栅格列与偏移”“带内容的分割线”）或主题材质/动效前缀（如“液态玻璃磁吸按钮”“流光设备控制面板”）作为主名称；原有功能样例与视觉风格保留于详情说明、应用示例或 `legacyAliases`。
2. **注册粒度与独立变体**：
   - 组件本体作为主要注册单位；配置项、尺寸、交互状态、材质外观（如 Button 的 Solid / Glass）作为组件内部属性、状态或应用示例，不拆出平行组件；
   - 具备独立接口与功能契约的变体（如 `<el-select-v2>` 虚拟化选择器、`<el-table-v2>` 虚拟化表格、`<el-tree-v2>` 虚拟化树、`<el-color-picker-panel>` / `<el-date-picker-panel>` 独立选择面板、`<el-time-select>`、`<el-tree-select>`）可独立注册，但**必须在 `relationships` 中声明 `VARIANT_OF` 指向基础组件本体**。
3. **跨主题组件语义身份（`semanticId`）**：
   - 所有组件物料必须声明统一的跨主题语义标识 `semanticId: "ui.component.<slug>"`（如 `ui.component.button`、`ui.component.card`）；
   - 不同主题实现同一 `semanticId` 时，必须保持**完全一致的一级分类、二级分类与标准本体名称**，仅通过 `themeId`、`implementationRefs`、材质/动效 `references` 与 `relationships` 表达主题实现差异，确保多主题独立且语义零分裂。

---

## 4. 主题物料注册契约与 Showcase 统一展示红线

1. **唯一事实源**：各主题 `theme-manifest.json` 必须细粒度登记全部真实物料（`id`、`anchorId`、`category`、`subcategoryId`、`designSource`、`implementationSource`、`purpose`），严禁将多个跨类组件折叠为粗粒度条目。
2. **禁止平行/合并分类目录**：所有一级栏目必须通过 `ThemeTaxonomySection.vue`（与 `ThemeInteractionMotionSection.vue`）严格按 `一级分类 → 二级分类 → 具体物料 → 物料详情及关系` 渲染；严禁出现 `主题发散组件`、`空间与功能区块`、`Style Materials`、`Patterns & Examples` 等任何非官方标题。
3. **来源徽章不分组**：`designSource`（`reconstructed` / `adapted` / `derived`）仅作条目元信息徽章，绝不用于划分平行展示分区。
4. **预览优先、工具栏就地展开**：复用 `MaterialShowcaseContainer.vue` 与 `ShowcaseExample.vue`，默认展示真实可交互载体；规范与适配、API、适配、展开代码等在同一行工具栏按需原地展开（不另设右侧「物料检查器」边栏与「应用示例」工具）；图标统一复用 `@element-plus/icons-vue`，代码区右上角内嵌复制图标。
5. **六类物料标准展示重点**：
   | 物料类型 | 展示重点 |
   | --- | --- |
   | 基础规范 (`foundations`) | 参数、运行态 Token 实测值、视觉规则、对比度校验及开发映射 |
   | 视觉材质 (`materials`) | 静态表面配方、深浅背景对照、内部属性 vs 交互状态边界、适用载体与嵌套关系 |
   | 交互与动效 (`interaction-motion`) | 真实引擎实时预览、触发方式、参数预设、降级策略与实验台直链 |
   | 组件 (`components`) | 功能语义、真实交互状态、材质变体、关系引用与开发接口 |
   | 页面模板 (`page-templates`) | 完整多视图页面实景预览、全屏体验入口、结构组成与主题配色联动 |

---

## 5. 新增/修改物料执行流程与守恒追溯（`classification-trace.json`）

后续任何 AI 或开发者新增、导入、恢复或修改物料时，必须执行以下五步流程：

1. **全量盘点与性质裁决**：先按 V2.2 判定候选对象究竟属于独立物料还是附属信息（`PROPERTY` / `STATE` / `VARIANT` / `EXAMPLE` / `RELATION` / `SOURCE_CONTEXT`）。
2. **唯一主归属与跨类关系**：为其分配唯一 `category` + `subcategoryId`（对齐 `@veyra-ui/core/taxonomy`），跨类协作写入 `theme-manifest.json` 的 `references` 与 `relationships`。
3. **同步更新 `classification-trace.json`**：每个主题维护一份通过 [classification-trace.schema.json](../../packages/core/schemas/classification-trace.schema.json) 校验的 `packages/theme-<id>/classification-trace.json`，确保每个 `sourceObjectId` 恰有一条处理记录（`RETAINED` / `RECLASSIFIED` / `SPLIT` / `MERGED` / `ATTACHED` / `UNRESOLVED`），历史有效设计成果绝不静默丢失。
4. **同源展示层落地**：通过 `ThemeTaxonomySection.vue`（或 `ThemeInteractionMotionSection.vue`）按 `theme-manifest.json` 渲染，严禁手写平行分组。
5. **结构门禁 + 语义审查 + 浏览器实测**：运行 `tests/taxonomy-validation.test.mjs`、`tests/theme-architecture-v2.test.mjs`、`vue-tsc`、`vite build` 与真实浏览器验收。

---

带边框的组件示例必须在预览区内保留内边距，避免组件贴住外框。新示例优先用 `ShowcaseExample` 的 `showcase-example--inset`；已有专用内边距时不叠加。仅明确的满幅演示例外。

## 6. 人工与 AI 语义审查清单（提交前必查）

自动化测试只能验证结构与名称合法性，新增主题物料或能力前必须完成以下语义自检：

1. **主体无遗漏**：是否把信用卡、控制面板、主题切换器等完整组件错误拆碎而丢失主体？
2. **示例不冒充物料**：是否把单纯展示材质组合的示例误注册为独立物料？
3. **参数不冒充材质**：是否把单条颜色渐变、阴影值或局部内缘高光误注册为独立 `materials`？
4. **静态不冒充动效**：是否把静态 Hover 边框色变误注册为 `interaction-motion`？
5. **异质动效不合并**：光影与动效是否按「目的 + 触发 + 作用区域 + 运动路径 + 时间规律」区分，未将表面聚光与边缘高光、边框流光与表面扫光混为一谈？
6. **无凑数物料**：是否为填满二级分类凭空生成无真实实现的占位条目？
7. **门禁全通过**：`tests/taxonomy-validation.test.mjs`、`tests/theme-architecture-v2.test.mjs`、全仓 `vue-tsc` 与真实浏览器实测均已通过。

背景特效由用户明确新增：直接在场景画布中运行，不以按钮、卡片为载体。空间粒子背景归此类；点击迸发/轨迹粒子仍归粒子特效。能力稳定 ID 与公开 JS API 不因目录归属变化而重命名。
