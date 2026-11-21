# Veyrui Ecosystem V1 工程开发任务书

**用途**　供后续编码会话领取任务。本次提交待审核。首版面向本地单 Owner、多项目；官网、主题包与两个拟建模块各自发布。开发顺序沿用七阶段路线图。

## 领取任务前

1. 读取 [PRD](VEYRUI_ECOSYSTEM_PRD.md)、[模块边界](../architecture/MODULE_BOUNDARIES.md)、[数据及共享 Schema](../architecture/DATA_MODELS.md)、[业务接口](../architecture/API_CONTRACTS.md)、[MCP 接口](../architecture/MCP_INTERFACE.md)、[技术架构](../architecture/ECOSYSTEM_ARCHITECTURE.md)及[路线图](ROADMAP.md)。审核状态和未决项见[冻结审核报告](../reports/architecture/V1_ARCHITECTURE_REVIEW.md)。操作名对应共享注册表的同名 Input/Output；Ref 包含 id、revision。
2. 检查实际 checkout、未提交和未跟踪文件。当前工作树已有官网、适配器与文档变更；任务书不授权清理这些变更。只提交所领任务的差异、运行证据与回退说明。变更契约先同步文档、正反例和消费者。发布需要独立授权。
3. 下文 DS 指现有 Design System 仓库；E、A 分别指拟独立的 Engine 仓库和 Agent 模块。所有路径相对各自根目录。标为“拟”的文件用于划分工程责任，其中 E 的 .ts/.sql 是本地 TypeScript/SQLite 方案的候选路径；E20 的原型决定载体，若采用其他实现语言须在开工交接单记录等价路径。验收约束以版本化对象与可观察行为为准。
4. 每项交付附输入样本、预期与实际输出、依赖版本、负例及复测命令。未通过项保留具体失败记录。迁移持久化数据前保存可恢复快照；回退二进制、规则或接口版本时保留已写入的历史记录。

## Phase 1 与 Phase 2 依赖

D10 与 D11 可并行，均完成后做 D12，最后 D13。E20 可与两项 D 任务并行。E20 后 E21、E22、E23 可分别开发；E24 依赖 E21、E22；E25 依赖 E21、E23；E26 汇合 E24、E25。平行任务各自维护本模块测试，聚合配置由收口任务维护。两阶段以同一注册表版本作输入，Phase 2 不依赖 Phase 1 的运行服务。

## Phase 1 · Design System 扩展

### D10 · 生成主题和组件元数据

- **依赖与模块**　无；DS。读 packages/theme-flat-glass/components/specs/*.json、主题 manifest、tokens/ 与 schemas/。拟写 scripts/build-theme-metadata.mjs、packages/theme-flat-glass/components/metadata.json、tests/metadata.test.mjs。
- **目标、范围与契约**　把现有设计意图投影为 theme_get、component_get、theme_package 可读取的清单；使用原包名、版本、公开子路径、peer 和三套平级配色。
- **实现**　按文件名和原字段显式处理 20 份规格的格式差异，缺少已核实映射时标记缺口。输出排序稳定，保留原字段及设计文档。
- **测试与验收**　重复生成结果一致，逐项解析真实包导出；20 个规格均可追溯，guidance 平台不会标记为已实现。
- **风险与回退**　投影可能误标 draft。撤回生成清单和读取入口，继续使用源规格。

### D11 · 编制组合规则集

- **依赖与模块**　无；DS。读 docs/design-system/MATERIAL_TIERS.md 与 docs/design-system/AI_COMPOSITION.md；拟写 packages/theme-flat-glass/components/composition-rules.json、tests/fixtures/composition-rules.json。
- **目标、范围与契约**　输入已批准材质与层级规则，输出带 ruleVersion 的 CompositionRule 集合与规则 ID，供 rules_get 使用。
- **实现**　区分硬约束、偏好、待实测挂载；明确未知证据处理。仅用白名单 path 和 Predicate 操作，示例外壳是可选布局。
- **测试与验收**　用独立玻璃、嵌套玻璃、轻表面、输入凹槽和未知弹层样本检查预期级别；拒绝未知路径和可执行表达式。
- **风险与回退**　规则过严时回选上一版规则，保留历史诊断引用。

### D12 · 实现纯组合校验

- **依赖与模块**　D10、D11；DS。拟写 validator/composition.ts、validator/predicate.ts、tests/composition-validator.test.ts，模块发布载体由 D13 评估。
- **目标、范围与契约**　composition_validate_Input → Output，使用唯一 CompositionNode；执行实例在返回值中提供构建时嵌入的 validatorVersion（可比对发布清单）供 Engine 留档。
- **实现**　校验重复 ID、父链、环、主题与 adapter 兼容，确定性地产生节点诊断。规则执行不读项目存储。D12 按已批准的 proposal-2 新增 规则数据与父链上下文分派（D11 的 proposal-1 规则及夹具独立保留）。按[父级材质矩阵](../architecture/MODULE_BOUNDARIES.md#父级材质判断)覆盖玻璃、轻表面、根、布局包装层、四种挂载、悬空/环、未知材质和非法路径。将同一图重复执行并比较完整诊断；交换节点枚举顺序仍按固定顺序输出。
- **测试与验收**　覆盖正常、未知路径、错误主题、环、teleport 未知和不支持的 adapter。同输入同版本结果稳定，warning 不导致 valid=false。
- **风险与回退**　误判时固定已知可用的算法及规则版本，历史记录保持可重放。

### D13 · 发布契约与视觉回归基线

- **依赖与模块**　D12；DS。拟写 tests/package-compatibility.test.mjs、tests/fixtures/visual-baseline.md；核对 packages/core/package.json、packages/theme-flat-glass/package.json，仅在提供新入口确有需要时增量调整。
- **目标、范围与契约**　交付离线可消费的主题清单、规则与校验入口，输入为打包产物，输出为兼容清单及版本报告。
- **实现**　比较包导出、optional peer、主题和配色导入顺序；单独验证校验器消费方式，保持主题安装独立。
- **测试与验收**　隔离消费者运行 Native CSS、EP Select/Drawer 和嵌套 Smoked；对照 V5 七层、角光与无模糊基线，运行 typecheck/build，并记录三配色截图。
- **风险与回退**　兼容差异阻止发包；撤回新增入口，保留原版本。

## Phase 2 · Engine 基础架构

### E20 · 建立本地契约与存储原型

- **依赖与模块**　无；E。拟写 contracts/v1.schema.json、tests/contracts.test.ts、docs/local-storage-decision.md。
- **目标、范围与契约**　从正式文档导出同一 URN 注册表，建立本地运行载体；原型输入为合成 Workspace、Ref 与任务，输出为验证结果和技术决策。
- **实现**　比较单进程存储对事务、持久化、可恢复性和安装体积的支持。为源码注册表标注来源版本，禁止维护两份可独立修改的 Schema。
- **测试与验收**　编译所有业务对象和操作，验证缺少字段、额外字段、跨版本输入。终止写入后重启，事务无半写；决策记录列实测环境及成本。
- **风险与回退**　不满足事务要求时弃用原型数据库，仅保留契约与测试夹具。

### E21 · Workspace 与 Project 生命周期

- **依赖与模块**　E20；E。拟写 src/projects/lifecycle.ts、storage/001-projects.sql、tests/project-lifecycle.test.ts；同属 E21 的需求持久化拟写 src/projects/definitions.ts、storage/definitions.sql、tests/definitions.test.ts。
- **目标、范围与契约**　实现 workspace_create/list/get/archive/restore/delete、project_create/list/get/archive/delete；返回 Workspace、Project 或集合及 revision。
- **实现**　从可信会话派生 ownerId，检查父级状态，CAS 更新。删除使用确认验证端口（本任务测试替身，E25 接实）；墓碑与拒绝访问原子写入。
- **测试与验收**　project_list 只列指定工作区可见项目。以 definitions_save/get 重放产品、功能、页面快照，验证跨产品引用、重复 ID、父链环、CAS 冲突和写入中断均不产生半份快照；旧版本仍可精确读取。归档工作区拒绝子树写入；恢复后原已归档项目仍只读；旧 revision 返回 conflict；同幂等请求重复删除获得原回执。
- **风险与回退**　串项目写入风险；停用写入口，从隔离快照验证恢复后再开放。

### E22 · 来源登记与权利决定

- **依赖与模块**　E20；E。拟写 src/sources/registry.ts、src/rights/decision.ts、storage/002-rights.sql、tests/rights.test.ts。
- **目标、范围与契约**　ConnectorManifest 和 RightsEvidence → 服务端 RightsDecision；统一解析上传和外部来源的 sourceId。
- **实现**　登记 file 来源与受控 connector，区分 search、inspect、fetch；按项目、来源状态、有效期及用途核验。仅服务器可设置 verifiedBy。
- **测试与验收**　伪造决定、来源不匹配、过期授权、仅 link 却请求缓存/传图均失败；同一许可的允许/禁止用途可解释。
- **风险与回退**　授权扩大时停用对应 connector 并撤销缓存，不扩大旧 grant。

### E23 · 作业租约、幂等与缓存

- **依赖与模块**　E20；E。拟写 src/jobs/queue.ts、src/cache/scoped-cache.ts、storage/003-jobs.sql、tests/job-recovery.test.ts。
- **目标、范围与契约**　接收作用域、请求摘要与幂等键，输出 job 状态、结果或 Error；供 CLI/API 重用。
- **实现**　有限退避、来源限流、任务租约与提交前重新鉴权。缓存键含项目、授权及来源版本。用合成来源运行。
- **测试与验收**　并发同键只提交一次，不同载荷返回 conflict；杀 worker 后接管，旧租约无法覆盖，撤权后缓存命中亦被拒。
- **风险与回退**　任务重复和陈旧缓存；排空旧队列并按作用域清除，保留幂等回执。

### E24 · 引用快照与项目绑定事务

- **依赖与模块**　E21、E22；E。拟写 src/references/store.ts、storage/004-references.sql、tests/project-reference.test.ts。
- **目标、范围与契约**　reference_store / reference_inspect；验证 ReferenceItem、RightsDecision、ProjectReference，返回授权范围内的条目。
- **实现**　在同一事务写入条目与绑定，以项目和 item 版本去重。rights 取自 decision.rights；重复请求不复活撤权版本。
- **测试与验收**　模拟绑定写入失败、跨项目 ID、同文件不同许可、两次相同请求；无孤儿记录，不能凭摘要取回其他项目内容。
- **风险与回退**　绑定错误时封锁读取，回退事务并从最后一致快照重建索引。

### E25 · 本地 Owner 确认与管理入口

- **依赖与模块**　E21、E23；E。拟写 src/owner/confirm.ts、src/cli/manage.ts、storage/005-confirmations.sql、tests/owner-confirmation.test.ts。
- **目标、范围与契约**　可信本机交互 → 一次性确认 → CAS 变更与审计回执。先接 Workspace/Project 删除；为 Phase 5 提供同一确认端口。
- **实现**　显示具体对象、版本和影响；绑定主体、动作、请求摘要与期限，事务内消费。未获可信在场证明时安全拒绝。
- **测试与验收**　测试取消、过期、跨项目、换参、伪造、并发重放、提交后响应丢失；只有一次业务效果，日志与 MCP 均无句柄。
- **风险与回退**　无法证明在场则禁用敏感操作并保留只读管理；不得退化为脚本参数确认。

### E26 · 本地基础服务收口

- **依赖与模块**　E24、E25；E。拟写 src/cli/main.ts、src/api/local.ts、tests/local-engine.test.ts、docs/local-recovery.md。
- **目标、范围与契约**　接合阶段 2 已实现操作、作业查询与恢复入口；从 CLI 和本地 HTTP 重放同一请求，输出相同业务对象。
- **实现**　绑定本地 Owner 与显式项目，区分传输错误和业务错误；接入归档/删除对任务、绑定与缓存的失效。
- **测试与验收**　两项目隔离、并发归档与在途提交、删除中断后续跑通过，提供冷/热缓存和资源清理基线报告。
- **风险与回退**　聚合层误路由时关闭写端口，保留数据库和审计事实，恢复前版入口。

## Phase 3–7 任务明细

文件范围为拟议归属。每行是一项可领取任务，阶段列给出所属 Phase。涉及外部账户、文件格式、性能预算及实际发布的部分，须以该行的样本或许可为实施前提。

| ID / 阶段 / 名称 | 依赖 | 模块与文件范围 | 目标、范围及输入 → 输出 | 实现要求 | 测试与验收证据 | 风险与回退 |
| --- | --- | --- | --- | --- | --- | --- |
| E30 / 3 / GitHub 来源 | E26 | E · src/connectors/github/、tests/connectors/github/ | 页面任务 → 公开授权仓库、commit、路径、许可候选 | 按清单声明能力；分别核对代码与素材授权 | 真实获准样本及限流夹具，能自动发现且保留 commit | 来源变更时停用插件，返回缺口 |
| E31 / 3 / Figma 文件与上传来源 | E26 | E · src/connectors/figma/、src/connectors/upload/ 及对应测试 | 用户授权文件 key 或本地来源登记 → 统一候选/检查结果 | 限定文件与节点范围，上传只检索本项目清单；与 E40 对接字节导入 | 各取一份授权样本，撤权、未知来源及跨项目查询均失败 | 账户权限待实测，无法读取时降级至获准链接 |
| E32 / 3 / 检索与排序 | E30、E31 | E · src/search/、tests/search/ | reference_search 输入 → 排序候选、理由、分页与 gaps | 按页面任务查询，先过滤用途再排序，去重保留来源，单源失败返回部分结果 | 音乐/金融样本比较冷、热查询及人工相关性；记录数据集和命中率 | 权重待样本细化；回选上版排序配置 |
| E40 / 4 / Asset 导入与交付 | E32 | E · src/assets/、tests/assets/ | asset_import/inspect/get/redeem → Asset、Delivery 与受控回执 | 绑定同一 sourceId、版本、摘要与用途；有界解析，隔离暂存，兑换时重新鉴权 | 成功传图、伪路径、格式错配、超限、撤权、并发兑换、缓存清理；检查实际字节 | 格式白名单与限额待细化；停用特定解析器并清临时副本 |
| E41 / 4 / 结构和视觉证据 | E40 | E · src/analysis/、tests/analysis/ | reference_extract 的 item、节点树或宿主 findings → ReferenceAnalysis | 区分观察与推断，锁定条目版本；视觉模式必须核验对应交付回执 | 用人工标注区域核对定位和限制；仅元数据或过期回执不能生成视觉成功结果 | 解析错误时使派生版本 stale，保留出处与前一可用方法 |
| E50 / 5 / 按页参考包 | E41 | E · src/packs/、tests/packs/ | reference_pack、pack_page_update → DesignReferencePack | 只维护 pages，单页变更须比较 Pack 和组 revision；确认分析属于该组条目版本 | 三页音乐任务共享同图但理由不同，只改 queue 后其他组逐字一致 | 错页或冲突时回读上一快照重新组装 |
| E51 / 5 / 蓝图生成与校验 | E50 | E · src/blueprints/generate、src/blueprints/validate 及测试 | 用户需求、宿主决定与 Pack → draft，验证 → validated 修订 | 用记录的宿主输入先验收；检查覆盖、导航、断点、引用、当前授权；提供 get/list | 音乐/金融不同信息结构，悬空引用和过期证据返回可定位问题 | 生成错误只撤候选，不改 current |
| E52 / 5 / 审核与历史切换 | E51、E25 | E · src/blueprints/lifecycle、storage/blueprint-bindings、tests/blueprints/ | approve/set_current/withdraw → 不可变蓝图与项目绑定事件 | Owner 确认、授权、revision 及 current 唯一性同事务处理 | 并发两个 set_current、提交时崩溃、撤权后回选；至多一个 current，旧版本可审计 | 以有效历史 approved 版本重新选用，失权则撤回 |
| A60 / 6 / 产品分析与主题映射 | D13、E52 | A · skills/design-planning/SKILL.md、instructions/implementation.md、examples/ | brief → 产品、功能与页面；证据与物料 → 带理由的蓝图提议及实施映射 | 用 definitions_save/get 持久化并重读需求，再由用户宿主推理，绑定来源与主题版本，缺失物料单列 | 音乐与金融重放，换主题时蓝图引用不变，无强制行业模板 | 回退 Skill 版本，保留 Engine 的证据快照 |
| E60 / 6 / 规格存证与导出 | D13、E52 | E · src/specs/、src/validation-records/ 及测试 | spec_save/get/list、validation_record、spec_export → 规格、记录与 JSON/Markdown | 服务端从本次校验返回取得 validatorVersion、从 Engine 构建取得 engineVersion，固定规则和节点，规格与记录互相引用且事务写入 | 预检后升级校验器，记录必须反映实际复核构建；版本缺失或清单不匹配拒绝存证。两种主题、两个算法版本可区分，幂等重试无重复；失败记录保留，阻断错误不可导出 | 写入失败回滚整笔事务；旧版本保持可读 |
| E61 / 6 / MCP 与双宿主接入 | A60、E60 | E · interfaces/mcp/；A · integrations/codex/、integrations/claude-code/ | 20 项工具从注册表打包 Schema → 宿主可读取的业务结果与内容块 | CLI/API/MCP 同一业务服务；管理确认不注册为工具，协商图片/资源链接能力 | 实测两个目标宿主的图片、兑换、拒绝授权和 CLI 降级；记录版本及摘要 | 内容传递方式待实测；失败返回明确错误并回选可用版本 |
| V70 / 7 / 端到端与兼容审核 | E61、阶段 1–6 通过凭据 | E/A · tests/e2e/、reports/；DS · 兼容性报告 | 两领域需求 → 最终设计、验证回执、包兼容和原型基准 | 覆盖 PRD 音乐全链、跨项目、撤权与版本回退；对比锁定基线 | 提交机器、软件、样本、次数、p50/p95、峰值内存与错误率；阈值待批准时标待验 | 缺陷退回对应任务，保留证据，阻止有回归的发布 |
| V71 / 7 / 分模块发布交接 | V70、独立发布许可 | DS/E/A · 各自 release/ 发布清单及运维文档 | 已验收版本 → 可追溯发布清单、兼容矩阵与回退说明 | 各模块独立版本；现有网站按原 Codeup 流程，npm 先比对已发包；具体版本号与发布日期待细化 | 隔离安装、导出解析与回滚演练。实际发布有许可后登记回执 | 固定上一可用组合，网站走原 deploy.sh，已发 npm 错误用修复版 |

## 交接与启动

领 D10 时先读现有包导出和 20 份规格；领 D11 时先准备材质正反例；领 E20 时只复用共享契约与授权合成样本。这三项可以在用户批准后同时启动。阶段 3 的真实来源、阶段 6 的宿主账户和阶段 7 的发布许可各有独立验收条件；尚未取得的外部能力记录在审核报告中。

## Phase 6–7 页面工程交付（Approved，2026-11-21）

**A60**　分析功能、用户任务及页面需求，调用 Engine 检索并分析获授权参考，形成 Blueprint，映射主题、组件及布局规则并生成 DesignImplementationSpec。按目标项目与用户要求选择技术栈。驱动 Codex 或 Claude Code 编辑真实文件，执行项目启动命令，打开浏览器，记录视觉、响应式、交互与可访问性问题。修改源码并重复原操作，提交可运行页面及证据。缺少编辑、执行或浏览器能力时记录受阻步骤，保留待验状态。

**E60**　持久化 Component 与 CompositionNode 映射、实施规格、主题与规则版本、ValidationRecord，并导出实施规格。**E61** 在 Codex 和 Claude Code 分别连接 MCP，实际调用并核对设计数据与错误回执。编辑源码、执行命令及浏览器操作均走宿主能力。

**V70**　每个领域从需求和页面分析开始，关联参考、Blueprint、实施规格、源码版本及浏览器结果。音乐样本在歌单选曲后检查播放器与队列状态，金融样本从资产总览查看行情并查询交易记录。根据实际任务解释布局与物料选择。允许使用清楚标识的测试数据。核心流程可选授权上传或 GitHub 参考，Figma 实文件另行验收。

逐项核对需求与主要交互状态、主题与组件映射、规则诊断。在真实浏览器以桌面与移动视口操作页面，记录视口、截图、布局溢出、键盘焦点和控件名称检查结果。为发现的问题关联源码修订、相同视口及操作的复测结果；有阻断缺陷或缺少实际页面证据时保留待验。用干净工作目录按交付说明重建依赖、构建并启动两个样本，重放主要交互。

**V71**　随交付提供源码版本、依赖锁定信息（纯静态页面注明零依赖）、环境版本、构建或静态启动命令、测试数据说明、截图与可复现测试结果。Design System、Engine、Agent 分别按既有许可和版本流程发布。
