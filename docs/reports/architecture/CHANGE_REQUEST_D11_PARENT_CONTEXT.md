# D11 架构变更申请 · 组合规则如何判断玻璃嵌套

状态为架构审查完成、待用户确认。提案涉及 D12 的诊断语义。依据为 [V1 共享注册表](../../../prototypes/reference-engine/contracts/v1.schema.json)和[材质层级](../../themes/flat-glass/MATERIAL_TIERS.md)。

## 复现与影响

`CompositionNode.parentId` 可表达关系。`Predicate` 的白名单只读取当前节点，`parent.material` 不在其中。测试夹具中的两组子节点完全相同，均为 `id=card, parentId=panel, material=glass, mountContext=inline`。唯一差异是 `panel.material` 分别为 `glass` 和 `surface`。两组输入均通过 Schema，节点谓词给出相同结果。加入 `parent.material` 的规则输入被注册表拒绝。[测试夹具](../../../tests/fixtures/composition-rules.json) · [回归测试](../../../tests/composition-rules.test.mjs)

`proposal-1` 对需要核对实际承载层的玻璃子项发出 `nested-glass-context / needsReview`。因此同一子项放在玻璃父层或轻表面父层时都需要核对；当前规则还无法给出材质规范所需的精确嵌套警告。

## 请求审核的决议

优先评审由 D12 在验证父链后执行一项内置图检查，并使用稳定的 `nested-glass` 诊断 ID。对 `inline`，比较已经解析的父节点材质，需要覆盖隔着布局容器的玻璃祖先语义时也明确检查范围。对 `body`、`portal`、`unknown` 分别规定实际承载层的证据要求；证据不足时继续产生 `needsReview`。规划需明确该内置诊断与规则版本、校验器版本的绑定和历史重放方式，以及过渡提示在具备证据时如何被更精确的诊断替代。

如果 `rules_get` 的每条诊断都必须由可移植规则数据表达，备选方案是在新版本 Schema 内引入有限、强类型的父节点材质条件，并同步 API/MCP 兼容测试。两条路径均沿用有限操作集合、白名单和纯数据，禁止表达式执行或任意对象遍历。

## 审核验收

- 独立玻璃与玻璃子项加轻表面父层均无嵌套警告；玻璃子项加玻璃父层产生 `nested-glass / warning`。
- 挂载位置未知时仍需要人工复核。父引用缺失或有环时按父链错误处理，输出确定。
- 旧 `proposal-1` 结果仍可按历史校验器版本重放。新行为按新版本记录。
- 若选择内置图检查，校验器、规则版本与诊断 ID 的映射须有固定回归样本。若选择扩展 Schema，旧 V1 谓词的拒绝样本须继续通过。

本轮保留已批准的 JSON Schema 和 API/MCP 形状，D12 等待后续批次授权。

## 历史评审建议（已由下文批准决定取代）

建议 D12 采用**由规则集版本启用、由校验器执行的内置图检查**。这项判断需要读取受校验的节点图；在当前 Predicate 中扩大 path 会改变所有规则消费者的解释方式。V1 的 rules_get 继续返回可移植的节点规则；依赖完整诊断的消费者调用 composition_validate。只有出现多个需要跨节点表达的规则、且下游必须独立执行时，再评估强类型 Predicate 的新版本。D11 现有规则和共享接口仍是本批基线。

| 玻璃节点的 mountContext | 建议的嵌套诊断 |
| --- | --- |
| inline | 沿有效 parentId 链找最近的实际承载层。直接玻璃父层报 nested-glass / warning；直接轻表面结束检查。只跳过已明确定义为无独立表面的布局节点（第一版建议仅 role=layout 且 material=flat）。遇到玻璃布局本身仍按玻璃承载处理。已知独立根不报嵌套诊断；遇到无法判定的材质或挂载边界则 needsReview。 |
| body | 宿主已确认节点**直接**挂在 body 时，切断触发器的逻辑父链，不发嵌套警告。若实际挂在 body 下某个容器，宿主应报告 portal 或 unknown。配色和 popper 检查单独验收。 |
| portal | V1 节点没有实际目标容器 ID。仅凭 portal 无法确认承载材质，返回 nested-glass-context / needsReview；不能拿逻辑父节点当目标。 |
| unknown | 对玻璃节点返回 needsReview，包括没有 parentId 的节点。若同节点已有针对同一缺失事实的弹层挂载诊断，优先保留更具体的一条；其他独立材质问题照常报告。 |

先检查重复 ID、悬空父引用和环。受影响节点产生结构 error，跳过依赖失效路径的嵌套判断。沿 inline 路径穿过布局节点时，每一跳都须有已知挂载证据；遇到已确认表面的祖先可就地判断该表面。确认嵌套后只给该子节点一次 warning，reason 指出实际玻璃祖先 ID。warning 和 needsReview 沿用现有 valid 语义。

**版本门槛。** proposal-1 保留原过渡提示与回归夹具。用户批准后，新 ruleVersion 才能用内置检查替换该过渡提示；内置诊断 ID 及启用条件登记在随校验器发布的兼容清单。以 ruleVersion、实际 validatorVersion 和构建摘要固定行为，validation_record 照现有契约记录实际版本。未支持的组合返回 unsupported_version。使用旧构建和旧规则重放历史，不将旧记录按新算法重算后覆盖。

**核验与批准。** 本次运行 D11 规则测试 17 项，全部通过，验证的是当前局限。D12 的新增验收应包含成对父材质、隔一层无表面布局、隔一层真实轻表面、四种挂载、坏图、诊断去重、旧版重放及未知版本组合。请用户确认上述承载层边界、挂载语义和版本策略后，再将其纳入 D12 开发依据。

## D11 父级上下文修订

2026-11-20 用户正式批准 D11 proposal-2（Approved）。本次定向修订取代上文的内置诊断建议：采用版本化受控 Predicate，由 Validator 解析父链，proposal-2 规则产生材质诊断。已纳入契约文档，D12 实现仍待开发。完整取值和验收矩阵见[组合校验验收](../DESIGN_SYSTEM_VERIFICATION.md#d12--composition-validator)。
