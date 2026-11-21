# 生态架构跨文档评审记录

## 上轮评审记录（历史快照，工具数量仅对应当时版本）

2026-11-20 · 待用户审核。此次交付为文档修订。历史清理方案和视觉规格沿用原审批状态。

| 文件 | 发现的问题与修订 | 对其他文档的影响 |
| --- | --- | --- |
| [生态 PRD](../../planning/VEYRUI_ECOSYSTEM_PRD.md) | 生态名称、官网品牌与包名容易混用。根据 Git remotes、根及 workspace manifests、官网 title 和 README 列出命名表，明确三类首版来源。 | 架构与路线图采用相同首版范围，原 npm 标识按消费契约保留。 |
| [技术架构](../../architecture/ECOSYSTEM_ARCHITECTURE.md) | 研究过的来源此前与首版承诺混在一起。独立列出认证、允许动作、失败和缓存边界，增加七类可重放的非功能验收。 | 阶段 2–4 分担原型测量，阶段 7 复测；MCP 不依赖 Mobbin。 |
| [数据模型](../../architecture/DATA_MODELS.md) | 原来只有租户概念。新增五个项目治理对象，区分项目与产品需求、项目选择记录与蓝图内容，明确附件无 URL 的情况和撤权顺序。 | API 的项目路径、MCP 会话、缓存与删除测试均以该归属模型为依据。 |
| [模块边界](../../architecture/MODULE_BOUNDARIES.md) | 统一节点来源与诊断字段，明确宿主报告挂载、Agent 映射物料、Design System 运行规则、Engine 管理项目绑定。 | Validator 的字段约束指向同一份机器 Schema。 |
| [API 契约](../../architecture/API_CONTRACTS.md) | 补全上下文、上传入口、规则集版本及节点示例，区分生成候选与负责人选用。 | HTTP 与 MCP 对应相同语义对象，HTTP 作业受理与工具最终结果分别说明。 |
| [MCP 接口](../../architecture/MCP_INTERFACE.md) | 为 11 个工具补齐可独立解析的输入和成功输出 Schema、错误契约及副作用说明。 | 文档中的业务示例可直接按相应工具校验；组合节点定义可供各入口复用。 |
| [路线图](../../planning/ROADMAP.md) | 明确三类首发来源、项目治理、原型测量与阶段依赖，用记录的宿主决策测试 Blueprint，解除对后续 Skill 实现的隐含依赖。 | 七阶段交付可以逐项对应架构验收。 |

## 已核对与待决定

按 JSON Schema 2020-12 使用本机已有校验器编译了 11 组输入/输出及共用错误 Schema。核验了 API 和 MCP 的检索示例、组合校验示例，以及未知字段、缺少挂载信息、缺少上传来源定位的拒绝情形。这些验证覆盖契约文档；连接器运行权限、真实响应时间和文件解析能力需要原型证据。

项目角色和负责人切换流程、本地配置与远程身份衔接、首发设计文件格式及可缓存用途待审核。性能预算、文件限额、并发度、TTL 和物理清除时限需以同一硬件与样本的测量结果确认。新仓名称、付费连接器接入与远程部署继续列为待决策。

## 上轮 V1 定向修订 · CONDITIONAL PASS（历史快照）

当前目录为 18 个 MCP 工具，业务注册表覆盖 32 对输入与输出（含管理入口）。上轮的 11 个工具全部保留，新增 asset_get、blueprint_get、blueprint_list、blueprint_validate、spec_save、validation_record、spec_export。本地管理与受控文件交付操作另列于 API 表。此结论用于评审和原型排期，正式冻结由用户决定。

| 修改文件 | 核心调整与验收对应 |
| --- | --- |
| [产品需求](../../planning/VEYRUI_ECOSYSTEM_PRD.md) | 单 Owner 的多个项目，音乐 App 从建项目、取图到历史切换的完整验收路径。 |
| [数据模型](../../architecture/DATA_MODELS.md) | Asset、RightsEvidence/Decision、按页分组、独立实施规格、验证记录和 ConnectorManifest；共享注册表集中定义 CompositionNode，成员体系延期。 |
| [业务契约](../../architecture/API_CONTRACTS.md) | 增加项目管理、资产交付/兑换、按页更新、蓝图审核与事务切换、规格保存/读取/导出和验证留档。补充失败与幂等边界。 |
| [MCP 接口](../../architecture/MCP_INTERFACE.md) | 工具目录与注册表关联；区分宿主交付、内部读取及 Owner 批准。记录双宿主内容块/受控资源的能力测试和降级。 |
| [技术架构](../../architecture/ECOSYSTEM_ARCHITECTURE.md) | 统一 connector 操作、文件限额与隔离、撤权影响和基准报告字段。 |
| [模块边界](../../architecture/MODULE_BOUNDARIES.md) | 明确宿主视觉分析、Engine 存证、Design System 纯校验及规则字段白名单。 |
| [路线图](../../planning/ROADMAP.md) | 将项目隔离、文件链路、按页证据、蓝图审核和实施规格纳入原七阶段对应验收。 |
| 本记录 | 保留上轮审计结论，另列本次可验证边界。 |

核查覆盖 Schema 编译、工具清单、相对文档引用、JSON 示例、按页输入、权限证据类型、视觉提取前置条件、规则路径及切换并发参数。仓库已有 typecheck 用于现有官网。以上是文档/结构与现有代码核查，未执行未建成的服务。可先启动阶段 1 的规则投影与验证样本，以及阶段 2 的项目隔离、不可变快照和事务原型。

完整冻结前须以目标 Codex/Claude Code 版本验证图片显示、Resource Link 兑换及回执可见性；实测来源授权、支持文件格式、解析与性能预算、清除期限。需通过数据库竞争/崩溃注入验证 current 唯一性和记录原子性，验证音乐样本全程及撤权后的重新选用。阈值未经原型批准时继续标待验。

## 工程任务编制轮 · 提交审核

| 文件 | 修订与影响 |
| --- | --- |
| DATA_MODELS.md | 两种导入统一 origin.sourceId；登记 ProjectReference；ReferenceItem 固定服务端 decision；Workspace 补五项操作；ValidationRecord 新增必填 validatorVersion。 |
| API_CONTRACTS.md | 本地管理从 create 覆盖到 list/get/archive/restore/delete；明确父子状态、删除幂等、Owner 确认签发与事务消费规则。 |
| MCP_INTERFACE.md | 宿主 18 项工具沿用，输出投影随注册表更新；确认签发和 Workspace 管理不进入宿主工具。 |
| MODULE_BOUNDARIES.md、ECOSYSTEM_ARCHITECTURE.md | 区分来源证明、授权核验、在场确认和校验器版本的责任。 |
| VEYRUI_ECOSYSTEM_PRD.md、ROADMAP.md | 补充个人 Owner 生命周期和审核体验，七个阶段映射到正式任务 ID。 |
| IMPLEMENTATION_TASKS.md、V1_ARCHITECTURE_REVIEW.md | 分别承载未来开发范围、逐项验收与回退，以及本轮冻结审核、证据边界和遗留项。 |

本轮业务注册表为 37 对输入输出，MCP 仍为其 18 项子集。核验结果及待决事项以[架构审核报告](V1_ARCHITECTURE_REVIEW.md)为准。

## 最终接口收尾 · 待审核

本地管理新增 project_list；Agent 通过 definitions_save、definitions_get 原子写入和读取三类需求定义。采用整份产品快照作为版本与事务边界，新增四个领域 Schema 及三对操作 Schema。composition_validate 成功响应新增必填 validatorVersion，ValidationRecord 从本次执行结果取值。工作量并入既有 D12、E21、A60、E60、E61，七阶段及任务依赖延续。当前注册表 113 个定义、40 对业务操作，MCP 暴露其中 20 项。此前计数为历史评审快照。

## D11 父级上下文修订

2026-11-20，经用户正式批准，D11 父节点上下文契约 `proposal-2` 进入 **Approved** 状态，作为 D12 开发依据。D12 运行验收仍待执行，V1 整体审核维持 CONDITIONAL PASS。

D11 父级上下文定向修订：新增 ContextPredicate、ContextCompositionRule，rules_get_Output 按 proposal-2 分派。CompositionNode、API 路径与 MCP 工具数量沿用原契约。更新 API、数据模型、模块边界及 D12 验收。proposal-1 继续按原白名单重放。

核验结果：同步 Engine 的共享注册表副本 `prototypes/reference-engine/contracts/v1.schema.json` 后，现有 Node 测试 27/27 通过。额外执行两版规则的 14 个路径组合，结果全部符合预期，覆盖递归谓词中的合法字段、深层访问、原型键、下标及调用语法。新版本图解析与稳定诊断的端到端运行验收归 D12。

## Phase 6–7 页面工程交付（Approved，2026-11-21）

2026-11-21 修订 PRD、架构、模块边界、路线图、工程任务书、项目交接与审核报告。最终交付从实施规格延伸至真实页面和浏览器验收。新增证据随宿主项目交付，沿用现有数据模型、API 与 MCP 工具。Figma 实文件测试独立于核心流程。

用户正式批准 Phase 6 / Phase 7 页面直接生成与交付目标，作为 A60、E60、E61、V70、V71 的开发基线。V1 整体运行验收仍待完成。
