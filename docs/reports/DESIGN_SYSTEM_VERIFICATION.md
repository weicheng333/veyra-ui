# Design System 主题与组合校验验收

以下为 Flat Glass 主题元数据、组合规则、Validator 与视觉基线的历史验收记录。D11 的父级语境方案在 D12 获批并完成实现，D13 核验了离线包入口与三套配色。

## D10 · 主题与组件元数据

| 文件 | 用途 |
| --- | --- |
| [scripts/build-theme-metadata.mjs](../../scripts/build-theme-metadata.mjs) | 读取包清单、主题及配色 Token、Schema、组件规格和现有 Adapter 样式，输出确定性投影 |
| [components/metadata.json](../../packages/theme-flat-glass/components/metadata.json) | `theme_get`、`component_get`、`theme_package` 的本地数据 |
| [tests/metadata.test.mjs](../../tests/metadata.test.mjs) | 检验来源、版本与 Schema，覆盖无法解析的导出等异常 |

20 份规格均可通过 `sourcePath` 追溯。11 份标为已实现，9 份沿用草案状态。输出保留 `@veyra-ui/theme-flat-glass@0.3.0`、三套平级配色及 Element Plus 可选 peer `>=2.8.0 <3`。CSS 和适配器选择器用于佐证映射；缺少已核实事实时，生成结果保留 `mappingGaps`。Smoked 和 Rose 各有 CSS 导出，目前只有 Polar Lavender 有独立配色 Token 导出。

| 实测输入 | 实际输出 |
| --- | --- |
| `specs/input.json` 与两套适配样式 | `status=published`，`materials=["inset"]`，`adapters=["element-plus","native-css"]` |
| `specs/select.json` 与 Element Plus 适配样式 | `materials=["inset","surface"]`，记录源规格对选项层材质的旧描述 |
| `specs/tree.json` 与 `.el-tree` 样式 | `status=draft`，`adapters=[]`，选择器列在可追溯样式证据内 |
| 规格 ID 与文件名不符、缺失导出目标、投影多出未定义字段 | 生成或 Schema 验证失败 |

连续生成两次得到同一 SHA-256 `4c626fdee1e3bebb5719128f62623e5cbba099d1d0cccfafcab5ee042ca8ed14`。7 项测试通过。使用 `pnpm --dir packages/theme-flat-glass pack --pack-destination <temp-dir>` 本地打包并在临时消费者中解析，30 个现有子路径均可读取。

后续可以由 Design System 工具直接读取相应投影。D10 的 Adapter 证据为静态映射，浏览器交互兼容与发布入口属于 D13。若发现错误映射，回退生成器、清单及对应测试即可继续使用原规格，包名、版本、公开导出和 V5 材质样式未改动。

## D11 · 版本化组合规则

| 文件 | 用途 |
| --- | --- |
| [components/composition-rules.json](../../packages/theme-flat-glass/components/composition-rules.json) | 7 条 `proposal-1` 规则，符合 `rules_get_Output` |
| [tests/fixtures/composition-rules.json](../../tests/fixtures/composition-rules.json) | 材质、挂载、父链限制与非法谓词样本 |
| [tests/composition-rules.test.mjs](../../tests/composition-rules.test.mjs) | 通过 Schema 后执行白名单内节点谓词，核对诊断结果 |
| [architecture/CHANGE_REQUEST_D11_PARENT_CONTEXT.md](architecture/CHANGE_REQUEST_D11_PARENT_CONTEXT.md) | 提交给「任务规划」会话的契约限制与待审方案 |

规则分别使用 `error`、`warning`、`needsReview`。谓词仅包含 `eq`、`in`、`exists`、`all`、`any`，由现行 Schema 限制路径与形状。可选布局示例仍由消费者决定。17 项测试通过。

| 实测输入 | 实际诊断 |
| --- | --- |
| 独立玻璃卡、轻表面辅助内容、凹槽输入 | 无诊断 |
| 文本输入使用平面材质 | `input-inset / error` |
| 玻璃骨架屏、玻璃布局容器 | `supporting-light-surface / warning`、`layout-glass / warning` |
| Select 选项层使用玻璃材质 | `select-options-surface / warning` |
| Element Plus 弹层挂载位置未知 | `element-plus-overlay-mount-context / needsReview` |
| 相同玻璃子节点分别置于玻璃父层和轻表面父层 | 两者均为 `nested-glass-context / needsReview` |
| `parent.material`、原型链路径、表达式字段或操作、标量 `in` | Schema 拒绝，未执行谓词 |

精确父子识别仍待架构审核。D12 可复用规则版本、断言夹具和诊断样本。若要回退本批，成组撤回 `proposal-1`、D10 对该版本的引用及关联测试。消费者接入后，回退应保留已有规则和校验器版本以便按原版本重放。

## D12 · Composition Validator

**文件**

- [validator/composition.mjs](../../validator/composition.mjs)、[graph.mjs](../../validator/graph.mjs)、[predicate.mjs](../../validator/predicate.mjs) 实现版本分派、结构检查、承载层解析、受控谓词和确定性诊断。
- [theme-profile.json](../../validator/theme-profile.json)、[composition-rules.proposal-2.json](../../packages/theme-flat-glass/components/composition-rules.proposal-2.json) 定义当前主题词汇及规则。第一批的 [proposal-1 规则](../../packages/theme-flat-glass/components/composition-rules.json)与夹具保留。
- [fingerprint.mjs](../../validator/fingerprint.mjs)、[build-info.json](../../validator/build-info.json)、[build-composition-validator.mjs](../../scripts/build-composition-validator.mjs) 计算、嵌入并核对实现、规则、规范和映射的 SHA-256。执行端返回实际构建的 `validatorVersion`。
- [build-theme-metadata.mjs](../../scripts/build-theme-metadata.mjs)、[metadata.json](../../packages/theme-flat-glass/components/metadata.json) 更新当前规则版本。把生成物的版本字段还原后，SHA-256 与第一批一致。`shared-contracts.mjs` 补充结构化 Schema 验证错误，以识别 `invalid_rule_path`。
- [composition-validator.test.mjs](../../tests/composition-validator.test.mjs)、[first-batch-contracts.test.mjs](../../tests/first-batch-contracts.test.mjs) 覆盖新版运行时、旧版重放与版本衔接。

**实测**

| 输入 | 实际输出 |
| --- | --- |
| `inline` 玻璃子项位于玻璃承载层，或中间仅有平面布局层 | `nested-glass / warning`，`valid=true` |
| 轻表面承载、独立根、直接挂载到 `body` | 无嵌套诊断 |
| `portal`、`unknown` 或承载材质未知 | `nested-glass-context / needsReview`。同节点有更具体的 Element Plus 挂载诊断时保留具体诊断 |
| 重复 ID、悬空父级、自环、多节点环 | `valid=false`，按节点输出结构错误。受影响路径跳过嵌套判断，独立规则继续执行 |
| 不匹配的节点主题、未知适配器或组件修订、组件与适配器不匹配 | 对应结构化 error，`valid=false` |
| 客户端提交 `parent`、非法谓词路径、未支持的规则或主题版本 | 分别按 `invalid_input`、`invalid_rule_path`、`unsupported_version` 拒绝 |

19 项 D12 测试通过，包含全部 10 个历史样本、重复执行、逆序输入和 12,000 层包装路径。输出按 `nodeId` 和 `ruleId` 排序。同一个旧样本的规则诊断可以继续重放，历史凭证仍应固定原构建及规则。有效与无效的业务诊断均携带本次本地构建版本。[完整构建标识](../../validator/build-info.json)

**遗留与回退**
D13 再处理 npm 消费入口、发布清单和浏览器实测。回退时成组固定前一构建、对应主题元数据及规则版本，保留 `proposal-1` 快照。已记录的诊断只按原构建重放。

## D13 · 发布契约与视觉基线

- 在现有主题包增加 `/metadata`、`/rules/proposal-1`、`/rules/proposal-2`、`/validator`、`/validator/release`。提供 Node ESM 独立入口，由 prepack 生成运行时包与许可文本。原 CSS、Token、组件、Schema 和可选 Element Plus peer 继续可消费。
- 发布清单固定主题、规则、运行时版本与摘要，支持旧规则重放。使用本地打包的 core 和 theme tarball 在隔离消费者中验证导出和离线 Validator，未发布。
- 文件包括 `packages/theme-flat-glass/{package.json,README.md,validator/}`、`scripts/build-validator-release.mjs`、`scripts/build-composition-validator.mjs`、`validator/`、根依赖清单与锁文件、`tests/package-compatibility.test.mjs`、浏览器夹具与证据。
- 真实 Chrome 158.0.8127.37、Element Plus 2.14.7、隔离 Vite 生产预览。Smoked、Rose、Polar Lavender 各覆盖 1280×800 和 390×844，六组均通过。核验 Smoked 七层及角光、无模糊、嵌套轻表面、横向溢出、原生按钮键盘交互、Select 键盘打开与选项选择、Drawer Escape 和焦点恢复，以及两个弹层的实际挂载。[九张截图及浏览器复测命令](../../tests/fixtures/visual-baseline.md)
- 回退时成组撤回新打包入口和构建配置，保留现有 CSS 导出、历史规则和历史构建身份。
