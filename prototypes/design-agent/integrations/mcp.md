# Codex 与 Claude Code 本地 MCP 接入

两种宿主使用同一个 stdio 启动命令。为每个宿主选用单独的 `VEYRUI_MCP_HOST_ID`。将本机 Node 可执行文件及参数写入宿主自己的工作区 MCP 配置；启动参数固定选择已有 Workspace 和 Project。

```sh
node prototypes/reference-engine/interfaces/mcp/server.mjs /absolute/path/to/engine.sqlite WORKSPACE_ID PROJECT_ID
```

可信启动器环境配置如下。路径由本机 Owner 选定，业务工具输入不包含这些路径。

- `VEYRUI_VALIDATOR_MANIFEST` 指向已核验的发布清单；`VEYRUI_VALIDATOR_EXECUTABLE` 指向对应的离线 Validator。安装包预打包构建可使用 `node scripts/build-validator-release.mjs`。
- `VEYRUI_THEME_METADATA` 指向该发布版本的元数据文件。
- `VEYRUI_MCP_HOST_ID` 必填。不同宿主使用各自 ID。
- `VEYRUI_MCP_DELIVERY` 是在当前宿主实际核验后由启动器指定的交付方式，取 `inline`、`resource` 或两者。未配置时文件交付返回明确错误。

先核对 20 项工具及主题元数据版本，再用选中项目的合法对象验证内容交付、兑换和拒绝路径。需要读取实际 Asset 时，应由本机可信启动代码配置 Engine 已有的来源和权利解析端口。默认 CLI 启动保持该授权解析口关闭。Owner 批准、设为当前及撤回继续从管理 CLI 执行。宿主无法读取素材时，使用无素材的 CLI 元数据和规格导出记录缺口。
