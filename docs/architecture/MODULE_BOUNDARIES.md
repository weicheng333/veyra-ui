# 模块边界与组合系统 · 评审稿

| 所有者 | 写入的权威对象 | 读取与交接 |
| --- | --- | --- |
| Design System · 现有仓库 | 主题、token、组件规范、适配器、材质与组合规则；扩展 AI Metadata 和确定性校验 | 向 Agent 提供版本化清单及诊断。保留既有原生 CSS、Element Plus 子路径；官网继续承担展示和指南。 |
| Reference Engine · 独立仓库 | 来源能力、检索记录、证据快照、分析、Pack 与版本化 Blueprint | 接收项目任务及 Agent 的选择，负责生成、校验与保存结构化产物。授权约束随来源进入每个派生产物。 |
| Veyrui Agent · 独立发布的能力模块 | 需求分解、证据选择、设计理由、映射和最终实施说明 | 在用户的 Codex/Claude Code 等宿主中推理，读取 Engine 与 Design System；写项目文件取决于宿主权限。 |

**Blueprint 的两个责任。** Agent 决定为何采用某一布局、拒绝哪些参考；Engine Generator 把这些决定与证据编译成可追溯的页面图，并拒绝悬空引用。用户修改需求时生成新 revision，旧版本保留原证据。Design System 可独立运行校验；Engine 的发现服务无需加载主题包。

## 从参考区域到可实施组件

先确定区域角色（内容、导航、操作、输入、反馈、覆盖层），再判定独立性、父层、停留时间与交互状态。Agent 按目标栈查询 ComponentMetadata，优先匹配语义、键盘行为和平台支持，再选择材质。映射失败时记录缺失角色，使用语义 HTML 与已批准原语组合，或提出新增物料。以主题名称选择页面结构不产生有效决策依据。

| 条件 | 推荐组合或限制 | 验证与处理 |
| --- | --- | --- |
| 独立主对象、主要 Drawer/Dialog | 完整 V5，内部数据块用轻表面 | 独立对象允许玻璃；嵌套玻璃报警并定位父子节点，建议子节点改轻表面。 |
| 输入、选择、常规按钮组 | 输入用凹槽，组内按钮采用 flat/quiet；独立动作可用 glass button | 按操作的独立性判断，避免全局禁用 glass button。 |
| 短反馈、骨架屏、常驻辅助信息 | 使用轻表面；Grid/Flex 承担布局 | 布局节点附加材质导致边光裁切时提示移至叶节点。 |
| EP 弹层 teleport 到 body | 以实际挂载点验证 palette 与 popper class | 单有祖先作用域无法证明弹层正确；标记浏览器验收项。 |
| 已批准 V5 或任意平级配色 | 七层背景沿用原顺序，左上/右下亮、右上/左下暗，材质无 backdrop-filter | 改顺序、亮暗方向或加模糊报 error；规则不改 token 值。 |

Agent 将 Region 映射成 [CompositionNode](DATA_MODELS.md#compositionnode)，宿主补充实际 mountContext，Design System 读取同一份 [节点 Schema](MCP_INTERFACE.md#composition_validate) 并执行规则。Engine 执行本地 Owner、项目、用途与快照归属检查；项目持久化由 Engine 负责。先校验节点唯一、无环与主题存在，再按节点和上下文评估。硬约束返回 error，语境偏好返回 warning，缺乏实际挂载或截图证据返回 needsReview。每条诊断含 ruleId、nodeId、severity、reason、remedy，规则版本来自请求，节点路径由父链还原；宿主修订后重新校验。历史规格以只读投影生成新元数据，保留原始字段和导出。[现有材质规范](../design-system/MATERIAL_TIERS.md) · [现有组合指南](../design-system/AI_COMPOSITION.md)

Agent 负责主题选择和视觉观察，宿主负责实际读取与呈现。Engine 签发文件交付凭证，保存 Asset、按页证据、DesignImplementationSpec 和 ValidationRecord。Design System 决定规则结果，composition_validate 本身不写库。批准与改选 current 由本地 Owner 执行。节点、规则和映射复用既有规范。

proposal-1 的 CompositionRule 发布前按共享注册表校验 Predicate，只允许 id、parentId、role、material、component.id、component.revision、state、themeVersion、adapter、mountContext。未知 path 返回 invalid_rule_path。eq、in、exists 是纯比较（in 的 value 为数组），all、any 递归组合。仅从已验证节点读取声明字段，不做原型遍历、属性计算、表达式求值或动态代码执行。规则版本发布后不可静默改写。

本地管理入口证明用户在场，Engine 决定是否签发并事务消费确认，Agent 只能提出请求。Connector 提供来源证据，Engine 核验并写入 RightsDecision 与 ProjectReference。Design System 报告实际 validatorVersion，Engine 另记自己的 engineVersion，宿主不能代填。

Agent 提交产品、功能和页面定义；Engine 对完整需求快照负责隔离、版本检查和事务写入。算法版本由实际执行实例随校验结果返回，Engine 只记录其本次复核取得的值。

## 父级材质判断

已批准的 proposal-2 将关系解析交给 Validator，将材质偏好保留在规则数据中。先按节点 ID 建索引，校验重复 ID、悬空 parentId、自环或多节点环。结构错误返回 error、valid=false；受影响路径跳过嵌套规则。有效图按以下顺序处理玻璃节点：

| 输入 / 证据 | parent.resolution 与 parent.material | 嵌套诊断 |
| --- | --- | --- |
| inline，未提供 parentId，宿主按完整图提交 | root，材质缺省 | 无 |
| inline，有父节点且实际承载材质已知 | known，取该材质 | glass → nested-glass / warning；surface 等已知非玻璃材质 → 无 |
| inline，中间为 role=layout 且 material=flat | 跳过该无独立表面的包装层，按包装层自身 mountContext 继续解析 | 与最近实际承载层一致；真实轻表面终止上溯 |
| body，已观测到直接挂载 | detached，材质缺省 | 无；配色检查另行执行 |
| portal、unknown、已引用父节点材质为无法识别的字符串 | unknown，材质缺省 | nested-glass-context / needsReview |
| 信息不足以确认 inline 根 | 宿主提交 unknown；完整节点缺少必填 material 则输入校验失败 | 未知上下文需复核；不存在的父 ID 属于结构错误 |

规则示意：nested-glass 的 when 匹配 parent.material=glass，assert 使用 material in 当前主题版本声明的全部非玻璃材质值；when 还须限定子材质属于该版本已知材质，以免误报未知子材质。失败输出 warning，单此一项 valid=true。另一条规则仅对玻璃且 parent.resolution=unknown 发 needsReview。proposal-2 替换 proposal-1 的嵌套兜底提示；同一节点若已有更具体的弹层挂载未知提示，仅保留该提示。其他独立诊断照常输出。

按精确键分派只读标量，禁止拆分点路径、动态取属性、遍历原型、读取 parent.parent 或执行表达式。未知 path 在发布前拒绝。固定输入、规则、主题及 validator 构建时按 nodeId、ruleId 的确定顺序输出；图检查不读取 DOM、宿主状态或项目存储。

## Phase 6–7 页面工程交付（Approved，2026-11-21）

Design System 提供 Token、主题、组件、组合规则和 Validator。Engine 管理参考授权、证据、Pack、Blueprint、实施规格及校验记录。Agent 使用用户编码宿主的推理、文件编辑、命令执行和浏览器能力交付页面。MCP 传递版本化设计数据。源码、截图和复测记录由宿主在交付项目中管理。
