# Veyrui Ecosystem 产品需求 · 评审稿 v1

开发者在 Codex 或 Claude Code 中描述软件目标后，应当得到一份可实施、可追溯的设计规格。规格要说明每个页面服务什么任务、借鉴哪些证据、使用哪一版主题，以及哪些决定仍需产品负责人确认。现有 Veyra Design System 官网是唯一官方入口。

## 品牌与工程名称

生态总称为 **Veyrui Ecosystem**。三个模块在跨产品文档中分别写作 **Veyra Design System**、**Veyrui Design Reference Engine**、**Veyrui Agent**。Design System、Engine、Agent 是上下文明确时的简称。Veyra UI 是现有组件库品牌，官网标题为 Veyra Design System。工程标识按仓库原值引用：根包 veyra-design-system、私有官网 @veyra-ui/showcase、发布包 @veyra-ui/core 与 @veyra-ui/theme-flat-glass、Codeup 主仓 veyraui、GitHub 镜像 weicheng333/veyra-ui。新模块的仓库名与包名待立项。本节是七份文档的命名依据。[仓库说明](../../README.md) · [官网标题](../../apps/showcase/index.html) · [根配置](../../package.json)

## 本地首版的项目与来源

用户在 Workspace 中选择 Project。本地用户是唯一 Owner，可在一个 Workspace 下创建多个 Project，仅在当前获准项目内检索、保存参考和导出蓝图。来源首选具有明确许可的 GitHub 公共资源、用户授权的 Figma 文件和用户上传的图片或设计文件；自动外部发现首先通过 GitHub，后两类在已授权文件范围内检索。Mobbin 为可选扩展。上传、查看、缓存、转交宿主与再分发分别核验。账户协作界面与远程托管仍待决策。[项目模型](../architecture/DATA_MODELS.md) · [来源与验收](../architecture/ECOSYSTEM_ARCHITECTURE.md)

## 基线与范围

现有 Vue 官网、pnpm Monorepo、@veyra-ui/core、@veyra-ui/theme-flat-glass、原生 CSS、Element Plus、三套平级配色和组件规格属于 Design System。组合指导与材质分层已有文档；机器可读组合规则、验证器、Engine 和 Agent 属于拟建能力。清理计划仍待审核，详情页承载与 Arco 兼容性沿用其决议流程。本设计不依赖清理完成。[当前架构](../architecture/ARCHITECTURE.md) · [清理计划](RESOURCE_CLEANUP_PLAN.md)

| 使用者 | 需要完成的任务 | 可验收的交付 |
| --- | --- | --- |
| 产品负责人 | 将需求拆成用户任务与页面，审查布局取舍 | 每个页面可追溯到功能；缺失需求有明确待决项 |
| 使用编码宿主的开发者 | 为当前项目找到参考并取得实施指导 | 一个版本化 Pack、一份含响应式与交互状态的 Blueprint、一份校验记录 |
| 主题维护者 | 更新材质、适配与规则 | 既有包导出与视觉基线通过，诊断能定位具体节点 |
| 集成人员 | 在不同宿主重放一次设计任务 | 相同请求通过 CLI、API 或 MCP 读取同一语义对象，权限缺失可以降级 |

## 一次设计任务

1. Agent 从需求提取领域、平台、角色、主任务与限制。需求不足以决定导航时，记录待决项，先处理已知页面。
2. 按页面职责向 Engine 发出多次检索。音乐产品分为发现、播放器、歌单、专辑详情、搜索、播放队列；金融产品分为资产总览、行情、交易、资金管理、交易记录。同一“列表”在浏览歌曲和核对流水时，排序、密度和误操作成本不同。
3. Engine 返回按任务排序的出处与可执行的访问动作。Agent 选取证据并说明弃用理由。用户可补充参考链接；自动发现从获准来源开始。
4. Engine 提取有来源的结构信息。Agent 在宿主中提出页面关系及布局取舍，提交给 Engine 组装成项目 Blueprint。负责人可替换一个区域的参考并只重算受影响页面。
5. Agent 根据平台、组件语义及材质层级映射到 Design System，调用规则验证；处理错误后导出到宿主。输出包含页面树、布局、状态、导航、断点、组件与适配器、依赖版本、参考及待验证项。

**贯穿案例。** 手机播放队列的主任务是重排下一首。可从获准来源的列表取得排序操作证据，单张截图无法证明拖动手势，应标记推断并提供可访问的上移/下移操作。窄屏采用全宽队列，宽屏可与播放器并列。对应的金融交易记录页以查找历史流水为主，不继承队列的重排操作。换主题只触发材质映射与校验。

## 发布验收与范围

音乐与金融各完成一次从需求到导出的演练。每个必需页面均有功能 ID，每个引用均有出处和使用范围，每条推断可识别；无匹配时规格列出证据缺口。只读素材不能出现在导出附件中。规则错误清零，推断及警告保留给审核人。用无模型凭据的 Engine 重放结构化输入，能完成检索、提取已有结构与蓝图组装；组合验证由 Design System 执行；需要语义推理的步骤交给用户已有宿主。

Studio 延期，未来有需求时可评估官网内的可视化工作区。独立在线对话、自建模型、Token 计费、行业骨架库和指定唯一宿主均在当前范围之外。

## 评审入口

[系统架构与来源研究](../architecture/ECOSYSTEM_ARCHITECTURE.md) · [模块职责与组合规则](../architecture/MODULE_BOUNDARIES.md) · [数据字典](../architecture/DATA_MODELS.md) · [业务接口](../architecture/API_CONTRACTS.md) · [宿主与 MCP](../architecture/MCP_INTERFACE.md) · [七阶段交付](ROADMAP.md)

## V1 音乐 App 验收路径

以下是开发前合同样本。所有操作均使用本地 Owner 的项目上下文。

1. workspace_create 建立个人工作区，project_create 创建音乐项目，以 project_list 核对归属；用 definitions_save 保存产品需求、发现/播放/队列功能及页面定义，用 definitions_get 按修订读取。
2. 对 player、playlist、queue 分别执行 reference_search。将授权图片提交 asset_import，检查 Asset 为 ready，使用 reference_store 保存带结构化权利证据的条目。
3. 宿主用 asset_get 获取允许的图片，或兑换受控链接后读取字节；reference_extract 携 receipt、观察与推断生成分析版本。若平台仅允许看链接，则在对应页面记录缺口。
4. reference_pack 创建三个 PageReferenceGroup。播放器页记录控制区，歌单页记录浏览层级，队列页记录重排任务。同图在其他页再次引用时写明适用场景。更新 queue 后比较其余两组 revision 与内容。
5. blueprint_generate 创建 draft；blueprint_validate 核对三页职责、导航和证据；Owner 执行 blueprint_approve，并用 blueprint_set_current 选用审核版本。保留前后状态与 revision。
6. Agent 根据已批准蓝图选择主题、规则版本及适配器，以统一 CompositionNode 填写 spec_save。对同一蓝图改选主题可产生独立实施规格。缺失物料或适配器冲突进入诊断。
7. composition_validate 纯校验，validation_record 按精确规格快照留下可追溯记录；spec_export 分别生成 Markdown 和 JSON。
8. 生成、批准并切换第二版，blueprint_list/get 核对历史；用当前项目 revision 重新选回有效的首版。再模拟撤权、并发改选和跨项目读取，分别验证禁止发布、版本冲突与拒绝交付。

个人 Owner 可列出、读取、归档、恢复和删除 Workspace。在本机审核蓝图或删除项目/工作区时，确认界面展示目标版本及影响范围。参考授权与校验结果须能追溯到真实来源、决定及算法版本。[业务契约](../architecture/API_CONTRACTS.md) · [工程任务书](IMPLEMENTATION_TASKS.md)

## Phase 6–7 页面工程交付（Approved，2026-11-21）

用户在已有 Codex 或 Claude Code 中取得可运行的前端页面。Agent 从用户任务形成页面需求，选取获授权参考并形成 Blueprint，将主题、组件和组合规则映射为 DesignImplementationSpec，再驱动宿主写入源码、启动页面、检查浏览器并修复问题。技术栈按项目和用户要求选择，可用 Vue、React 或 HTML + CSS。授权的 Figma 文件仅作为可选参考，用户可直接从其他来源完成全流程。
