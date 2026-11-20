# 业务接口 v1 · 评审草案

项目业务路由以 /v1/workspaces/{workspaceId}/projects/{projectId} 开头，主题清单与无状态验证使用 /v1。路径 ID 仅选择上下文，每次访问须重新核验本地 Owner和项目归属。MCP/CLI 绑定相同的项目会话。下表定义逻辑操作；本地可直接调用应用服务，远程才需要 HTTP。Design System 的 GET 可由静态版本化清单实现。Agent 操作由宿主 Skill 执行，只在调用方已有宿主时可映射为服务，不创建集中推理后端。类型及 Ref 见[数据字典](DATA_MODELS.md)。

| 操作 | 请求（必填，? 为可选） | 成功结果 |
| --- | --- | --- |
| POST /search | pageId、task、platform、requiredAction；domain?、flow?、visual?、sources?、cursor? | items[{ref,score,reason}]、gaps[]、nextCursor?；无匹配为成功空集合 |
| GET /references/{id} | revision?、用途 action | ReferenceItem 及本次可执行动作；不可读附件省略 |
| POST /layout-extractions | item:Ref、mode:structure 或 visual、hostFindings? | ReferenceAnalysis；单图推断有定位及限制 |
| POST /packs | product:Ref、pages:PageReferenceGroup[] | DesignReferencePack |
| POST /blueprints | product:Ref、pack:Ref、pages、navigation、decisions、openQuestions | LayoutBlueprint；每个区域引用已选证据或需求决定 |
| POST /references | sourceId、category、rightsEvidence；url 或私有 assetRef 至少一个 | 服务端核实权利后创建 ReferenceItem，幂等返回已有对象及其 revision |
| GET /packs/{id} | revision? | 权限过滤后的 Pack，撤权返回拒绝 |
| GET /themes/{theme}/{version} | theme、version | 主题元数据、palette、平台状态、规则版本、公开包名与 exports |
| GET /themes/{theme}/{version}/components/{id} | 主题版本及组件 ID | ComponentMetadata 与原始规范引用 |
| GET /themes/{theme}/{version}/rules | scope? | {ruleVersion, rules:CompositionRule[]} |
| POST /validations | themeVersion、ruleVersion、nodes:CompositionNode[] | validatorVersion、valid、diagnostics[{ruleId,nodeId,severity,reason,remedy}] |
| GET /themes/{theme}/{version}/package | adapter? | 包名、精确版本、CSS/adapter 子路径及 peer 条件；安装由消费方授权 |
| Agent · product.analyze / references.select | brief、platforms / pageId、搜索结果 | ProductDefinition、FeatureDefinition[]、PageDefinition[] / 选中 Ref[] 及取舍 |
| Agent · design.plan / theme.select | 产品、页面与 Pack / 平台、所需组件与候选主题 | Blueprint 提议 / themeVersion、组件映射与缺口 |
| Agent · composition.validate / spec.export | 映射节点及规则版本 / blueprint、映射、诊断、格式 | 校验结果与修订记录 / Markdown 或 JSON 实施规格，含版本、出处、交互、断点与待核事项 |

本地请求绑定 Owner 与所选项目；未来远程请求还需按租户隔离；读取每个来源时再校验 scope。写入支持 Idempotency-Key，同键不同内容返回 409。分页游标绑定身份和查询。耗时动作可返回 202 与 jobId，GET /jobs/{id} 返回 queued/running/succeeded/failed/cancelled 及 result 或 error，DELETE /jobs/{id} 请求取消。错误统一含 code、message、retryable、requestId；400 输入、版本或格式不支持，401 身份无效，403 用途被拒，404 未发现，409 版本冲突，429 限流，503 来源暂不可用。可部分成功的搜索在 gaps 标注来源错误。

**请求与返回示例（虚构 ID）**

~~~json
{"pageId":"queue","task":"重排下一首","platform":"mobile","requiredAction":"inspect"}
~~~
~~~json
{"items":[{"ref":{"id":"ref7","revision":1},"score":0.86,"reason":"同平台且包含重排状态"}],"gaps":["未观察到键盘路径"]}
~~~

POST /validations 的输入输出如下。Agent 映射材质与组件，宿主报告挂载状态。节点定义和字段来源见[数据字典](DATA_MODELS.md#compositionnode)，完整请求与响应见[工具 Schema](MCP_INTERFACE.md#composition_validate)。

~~~json
{"themeVersion":"flat-glass@0.3.0","ruleVersion":"proposal-1","nodes":[{"id":"drawer","role":"overlay","material":"glass","state":"default","themeVersion":"flat-glass@0.3.0","adapter":"element-plus","mountContext":"unknown"},{"id":"panel","parentId":"drawer","role":"supporting","material":"glass","state":"default","themeVersion":"flat-glass@0.3.0","adapter":"element-plus","mountContext":"unknown"}]}
~~~
~~~json
{"validatorVersion":"1.2.0+build.abc123","valid":true,"diagnostics":[{"ruleId":"nested-glass","nodeId":"panel","severity":"warning","reason":"主要浮层内重复强调辅助信息","remedy":"将辅助区域映射为轻表面"}]}
~~~

valid 表示无 error。warning 与 needsReview 保留在最终规格；原图不能导出时只交付允许的来源指针。破坏性变更使用新主版本，客户端遇到无法识别的必需能力时返回 unsupported_version。

## 传输对应关系

每项工具的必填、可选字段与成功返回以 [工具 Schema](MCP_INTERFACE.md#工具-schema-目录) 为准。HTTP 将路径和查询值映射为同名参数，余下字段使用 JSON body。规则列表包含 ruleVersion。theme/version 路径组合成 themeVersion，例如 flat-glass@0.3.0。写入存在幂等冲突时返回 conflict；读取越权对象可统一返回 not_found，避免泄露其存在。作业状态和游标绑定原 Owner及项目，完成时再次检查权限。

## V1 补充操作

表中名称同时定位[共享注册表](DATA_MODELS.md#v1-共享-schema-注册表)里的请求和返回。所有相对路由挂在项目路径下。本地 CLI 以相同名称、JSON 字段及错误执行；Owner 专属操作须由可信的用户交互入口签发一次性 confirmation，绑定项目、动作、快照和有效期。宿主无法自行签发。表中“本地管理/CLI”表示不作为 MCP 工具暴露。

| HTTP | 操作 / Schema 前缀 | 调用入口 |
| --- | --- | --- |
| PATCH /packs/{id}/pages | pack_page_update | 本地管理/CLI |
| POST /assets | asset_import | 本地管理/CLI |
| GET /assets/{assetRef} | asset_inspect | 本地管理/CLI |
| POST /assets/{assetRef}/deliveries | asset_get | MCP、CLI |
| POST /asset-deliveries/{ticket}/redeem | asset_redeem | 本地管理/CLI |
| GET /blueprints/{id}/versions/{revision} | blueprint_get | MCP、CLI |
| GET /blueprints | blueprint_list | MCP、CLI |
| POST /blueprints/validate | blueprint_validate | MCP、CLI |
| POST /blueprints/approve | blueprint_approve | 本地管理/CLI |
| POST /blueprints/current | blueprint_set_current | 本地管理/CLI |
| POST /blueprints/withdraw | blueprint_withdraw | 本地管理/CLI |
| POST /v1/workspaces | workspace_create | 本地管理/CLI |
| GET /v1/workspaces | workspace_list | 本地管理/CLI |
| GET /v1/workspaces/{id} | workspace_get | 本地管理/CLI |
| POST /v1/workspaces/{id}/archive | workspace_archive | 本地管理/CLI |
| POST /v1/workspaces/{id}/restore | workspace_restore | 本地管理/CLI |
| DELETE /v1/workspaces/{id} | workspace_delete | 本地管理/CLI，Owner 确认 |
| POST /v1/workspaces/{workspaceId}/projects | project_create | 本地管理/CLI |
| GET /v1/workspaces/{workspaceId}/projects | project_list | 本地管理/CLI |
| PUT /products/{productId}/definitions | definitions_save | MCP、CLI |
| GET /products/{productId}/definitions | definitions_get | MCP、CLI |
| GET /v1/workspaces/{workspaceId}/projects/{id} | project_get | 本地管理/CLI |
| POST /v1/workspaces/{workspaceId}/projects/{id}/archive | project_archive | 本地管理/CLI |
| DELETE /v1/workspaces/{workspaceId}/projects/{id} | project_delete | 本地管理/CLI |
| POST /implementation-specs | spec_save | MCP、CLI |
| POST /validation-records | validation_record | MCP、CLI |
| POST /implementation-specs/export | spec_export | MCP、CLI |
| GET /implementation-specs/{id}/versions/{revision} | spec_get | 本地管理/CLI |
| GET /implementation-specs | spec_list | 本地管理/CLI |

### 生命周期、并发与交付

- workspace_create 绑定当前本地用户，project_create 继承 Owner。project_get 可读取归档项目；归档禁止业务写入，删除返回墓碑并启动可重试的清理。每个项目独立保存引用、蓝图和规格。同一个 Owner 也须显式向目标项目授权导入。
- asset_import 接受用户选取后传入的有界 base64 字节或允许的 connector 外部 ID。内部服务负责检查文件、核验并隔离落盘；无 cache 权只允许经授权的临时处理并清除。asset_inspect 只返回允许查看的元数据；asset_get 要求 ready、正确 revision 和 sendToHost。inline 返回 MIME、摘要、实际字节和 receipt；resource 返回项目绑定的短时 URI，通过 asset_redeem 交换字节与 receipt。redeem 再次鉴权且票据单次有效。receipt 由 Engine 签发，绑定项目、宿主、文件版本、摘要及用途。visual 提取须携带有效 receipt、同一 item 版本和宿主实际观察到的非空 findings。仅收到 ID、元数据或未兑换链接均不能据此宣称完成视觉分析。
- blueprint_generate 只创建 draft。blueprint_validate 检查需求覆盖、图结构、页内证据和当前授权，通过才追加 validated revision；失败返回 validation_failed 与问题说明。blueprint_approve 仅接受最新 validated revision 和本地 Owner 明示确认，追加 approved revision。ProjectBlueprint 与 LayoutBlueprint 独立；current、superseded、withdrawn 是项目选用记录的状态。LayoutBlueprint 的 superseded 保留给内容退役，不因项目改选而覆写任何历史快照。
- blueprint_set_current 在同一事务检查 expectedProjectRevision、目标 approved 快照、Owner 确认、所有引用的实时可用性，再替换 current，追加新旧绑定事件并递增 Project.revision。并发竞争者返回 conflict。退回仍有效的历史 approved 版本使用同一操作。blueprint_withdraw 撤下匹配的当前绑定、保留审计事件，允许项目暂时没有 current。审计记录保存操作者、时间、原因与前后 Ref。来源失权后阻止新交付和发布，将相关当前绑定标 withdrawn，旧版本只供授权范围内的追溯。
- spec_save 从已批准蓝图生成带选定主题和适配器的实施快照，validation_record 执行持久化复核，spec_export 仅导出引用有效且有成功记录的 validated 快照；返回 Markdown 或可解析的 JSON 字符串。未验证、存在阻断诊断或授权失效时明确失败。服务端导出规格不附带未经授权的原件。
- 通用失败：403 forbidden / revoked / owner_confirmation_required，404 not_found，409 conflict / stale_resource，410 asset_unavailable（含过期票据），413 limit_exceeded，415 unsupported_format，422 delivery_unsupported / validation_failed / invalid_rule_path。业务错误沿用 Error Schema；同一项目内的请求才能复用幂等结果。

### 按页建立证据包

以下 reference_pack 输入使用虚构项目内的 Ref。两个页面可以复用同一条目，分析的 item 必须锁定到对应版本。queue 的空结果只影响 queue。单页更新时传入该组完整内容与旧 revision；其他组由 Engine 从预期 Pack 快照沿用。

~~~json
{"product":{"id":"music","revision":1},"pages":[{"pageId":"player","revision":1,"queries":["播放器主控"],"items":[{"item":{"id":"screen","revision":2},"applicability":"主控按钮的优先级"}],"analyses":[{"id":"controls","revision":1}],"gaps":[]},{"pageId":"playlist","revision":1,"queries":["歌单与当前曲目"],"items":[{"item":{"id":"screen","revision":2},"applicability":"当前曲目在列表中的标记"}],"analyses":[{"id":"selection","revision":1}],"gaps":[]},{"pageId":"queue","revision":1,"queries":["播放队列重排"],"items":[],"analyses":[],"gaps":["未观察到重排行为"]}]}
~~~

### 本地生命周期与 Owner 确认

workspace_list 只返回会话 Owner 的 active/archived 工作区。workspace_get 可读取其删除墓碑。archive/restore 使用 expectedRevision；归档阻止整个子树新写入，并在任务提交前再检查。恢复只解除工作区限制，已归档项目保持归档。删除须先归档工作区，匹配 revision 和一次性确认；写墓碑与禁止交付在同一事务，随后可续跑地下线子项目、作业、票据和缓存。deleted 是终态；同一幂等请求返回原回执，不重复清理。其他非法转移为 conflict。旧 revision 和跨 Owner 访问分别返回 conflict 与 not_found。

blueprint_approve、blueprint_set_current、blueprint_withdraw、project_delete、workspace_delete 采用同一确认协议。Owner 亲自从本机管理入口发起，界面从 Engine 读取并显示动作、目标名称/ID、revision、影响范围。可信入口使用操作系统的用户在场确认或等效的隔离交互代理；普通 CLI 参数、脚本标准输入、模型生成的“同意”及仅检查 isatty 均不构成证明。平台适配未验证时拒绝这些动作。无需单独 Studio。

确认后由 Engine 在 Owner 私有会话签发高熵一次性句柄，服务端保存摘要、Owner、工作区、项目（如适用）、动作、目标快照、规范化请求摘要与过期时间。可信入口直接提交绑定请求；不把句柄写入聊天、日志、Shell 历史、通用 MCP 工具或公开 HTTP 签发端点。执行时在同一事务复核权限、用途、revision、请求摘要和有效期，消费句柄并提交业务事件。取消/过期不产生业务写入；伪造、换参、重放返回 owner_confirmation_required。已提交后响应丢失，仅同主体、同幂等键及同载荷可读取原回执。确认窗口与平台实现由原型测量、验证后选定。

asset_import 两个分支的 origin.sourceId 统一解析来源；reference_store 只接受 rightsEvidence，持久化结果须通过 ProjectReference 和 RightsDecision 检查。validation_record 持久化 engineVersion 与 validatorVersion，调用者不能指定执行版本冒充校验证据。

### 项目枚举与需求快照

project_list 在绑定 Owner 的工作区内按 id 升序返回 Project 数组；未指定 status 时含 active 与 archived，排除 deleted。空工作区返回 items 空数组。归档工作区仍可列出原子项目状态，已删除或不可见的工作区返回 not_found。本地首版一次返回完整列表。

definitions_save 的 HTTP 路径 productId 必须等于 snapshot.product.id；MCP/CLI 从快照读取该 ID。服务端按项目和产品原子保存完整 DefinitionSnapshot。创建时 expectedRevision=0、三类对象 revision=1；更新时必须匹配当前 revision，所有提交对象 revision 均等于 expectedRevision+1。缺省的旧页面/功能退出新版本，旧快照可读。事务前检查 ID 唯一、父产品一致、所有 featureIds 和 parentPageId 属于本快照、页面父链无环、平台属于 product.platforms；引用错误用 invalid_input，并发冲突用 conflict，失败全量回滚。归档工作区或项目拒绝写入，身份与项目绑定沿用本地管理契约。相同幂等键和相同载荷返回原快照。definitions_get 默认读取最新，显式 revision 可重放历史；不存在或越权返回 not_found。已有 Pack 与 Blueprint 始终引用原版本。

### 校验器版本溯源

Design System 在构建校验器时嵌入不可变 validatorVersion，并将该值与发布产物摘要登记在发布清单。一种版本值只能对应一个可执行构建；相同语义版本的不同构建使用不同构建标识。实际执行的实例在每次 composition_validate 返回值中直接填入自身版本，包括 valid=false 的业务诊断。Engine 执行 validation_record 时使用其本次调用返回的 validatorVersion、valid 和 diagnostics 一起写入同一条记录，ruleVersion 取锁定的规则集，engineVersion 取 Engine 自身构建。不得从主题 manifest、依赖声明、之前的预检结果或客户端参数推算算法版本。缺失或不能匹配受信发布清单时返回 unsupported_version，不生成新记录；历史记录继续固定原版本。

创建音乐项目的第一版需求快照（示例标识）。保存成功返回 snapshot 内的三个字段；之后读取 productId=music、revision=1 可取得同一内容。

~~~json
{"expectedRevision":0,"snapshot":{"product":{"id":"music","revision":1,"status":"draft","brief":"管理播放队列","domain":"music","platforms":["mobile"],"roles":["listener"],"goals":["调整下一首"]},"features":[{"id":"reorder","revision":1,"status":"proposed","productId":"music","name":"队列重排","userTask":"移动曲目","acceptance":["重排后顺序可见"]}],"pages":[{"id":"queue","revision":1,"status":"draft","productId":"music","featureIds":["reorder"],"role":"queue","platform":"mobile","tasks":["调整播放顺序"]}]}}
~~~

## D11 父级上下文修订

已批准的 rules_get 契约中，proposal-2 分支允许受控 parent.material、parent.resolution；其他版本沿用原谓词形状。composition_validate 仍只接收统一节点图。未知规则集或不支持该规则集的校验器返回 unsupported_version。历史重放固定节点快照、themeVersion、ruleVersion、validatorVersion 和对应构建摘要。
