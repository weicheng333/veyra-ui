# Engine 本地恢复

应用入口为 `src/api/local.mjs` 的 `openLocalEngine`。持久化文件使用 SQLite WAL。会话 Owner 由本地入口确定；项目操作需要显式选择 Workspace 与 Project。选择本身不授予访问权。

CLI 从私有目录打开数据库，并接受包含 `input`、可选 `scope` 和 `idempotencyKey` 的 JSON 文件。删除凭证始终由 Owner 管理入口在进程内处理。

```sh
node src/cli/main.mjs engine.sqlite workspace_list
node src/cli/main.mjs engine.sqlite recover
```

本地 HTTP 可由宿主以 `createLoopbackServer(engine, token)` 启动，只接受 IPv4 回环上的 Bearer 会话。令牌使用随机高熵值并保存在本地进程私有配置中。Owner 删除走本机 CLI 的系统确认。生产来源、证据解析和上传资产解析由可信宿主端口提供；缺少这些端口时相应操作拒绝访问。

Workspace 或 Project 归档会取消尚未完成的作业、清空匹配缓存，同时允许按现行授权读取已绑定的引用。撤权会清空对应来源缓存，并由每次读取和作业提交重新验证用途与授权修订。删除先提交墓碑与清理意图，访问在提交后立即关闭。若进程随后中断，重开数据库运行 `recover`，会在事务中将绑定标为 removed、清除作业结果和缓存，并消费意图；重跑不会重复清理。保留已撤销的权利、墓碑和幂等记录以供审计。

回退前关闭 HTTP、CLI 写入及 worker，使用 SQLite 备份或在全部连接关闭后保存一致快照。保留待清理意图、引用及权利记录。恢复模块版本后重放同一清理入口，再验证已删除范围继续不可读。已经清理的缓存可按当前权限重算。
