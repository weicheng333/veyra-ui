# 部署与发布契约（Veyra Design System）

> 状态：**部署链路已跑通并实测**（2026-11-09）。站点已实际发布到 ECS，`/`、`/themes/flat-glass/components`、`/explore` 等路由在源站全部 200。
> 唯一未完成的是外部可达：`soveyraui.com` 未备案，443 的 SNI 被云侧拦截，Cloudflare 回源报 525。备案通过后**服务器侧零改动**。

---

## 1. 拓扑

```
浏览器 → Cloudflare（边缘 TLS + 301 跳 https）
        → 源站 123.56.12.78:443（Cloudflare Origin CA 证书）
        → nginx 按 SNI 分流
             soveyraui.com / www  → /var/www/veyra/prod/current
             test.soveyraui.com    → /var/www/veyra/staging/current
             其他 SNI               → 444（default_server）
```

- 80 端口无监听（跳转由 Cloudflare 边缘完成）。
- 发布走 **22 端口 SSH**，与备案状态无关；这就是备案期间仍能完成全部部署工作的原因。
- nginx 不需要 reload：`root` 指向 `current` 符号链接，每次请求按路径解析，切换链接即生效。

## 2. 目录、身份与密钥

| 用途 | 路径 / 身份 |
|---|---|
| 发布器（服务器侧） | `/var/www/veyra/deploy.sh`（root:root 755，两个部署用户可执行） |
| 生产根目录 | `/var/www/veyra/prod/`（属主 `deploy-prod`） |
| 预发根目录 | `/var/www/veyra/staging/`（属主 `deploy-staging`） |
| 版本目录 | `<env>/releases/<sha>/` |
| 当前版本 | `<env>/current` → `releases/<sha>`（符号链接） |
| 发布日志 | `<env>/deploy.log` |
| nginx 配置 | `/etc/nginx/conf.d/veyra.conf` |
| 证书 | `/etc/nginx/ssl/origin.pem`、`origin.key`（Origin CA，SAN `*.soveyraui.com`，至 2041-11） |

| 密钥 | 位置 | 用途 |
|---|---|---|
| `~/.ssh/veyra_admin_ed25519` | 本机 | root 运维（别名 `ecs-veyra`） |
| `~/.ssh/veyra_deploy_staging` | 本机 | staging 发布，公钥在 `deploy-staging` 的 authorized_keys |
| `~/.ssh/veyra_deploy_prod` | 本机 | prod 发布，公钥在 `deploy-prod` 的 authorized_keys |

私钥以 base64 单行存入云效加密变量 `DEPLOY_KEY_B64`（每个环境一条，互不复用）：
`base64 < ~/.ssh/veyra_deploy_staging | tr -d '\n'`

权限约束由文件系统兜底：`prod/` 属主是 `deploy-prod`，staging 用户即使拿到命令也写不进去；`deploy.sh` 另有一层身份自检（只允许属主本人或 root）。

## 3. 产物约定（Task 4）

`pnpm build`（Turborepo）产出 `apps/showcase/dist`：

| 项 | 值 |
|---|---|
| 文件数 / 体积 | 17 个 / 3.1 MB |
| JS | `assets/index-<hash>.js` ≈ 1.27 MB（gzip 412 KB），单 chunk |
| CSS | `assets/index-<hash>.css` ≈ 491 KB（gzip 72 KB） |
| 字体 | `assets/*.woff2 / *.woff` ≈ 1.3 MB，其中思源黑体斜体 1.15 MB |
| 其他 | `index.html`（1.08 kB）、`favicon.svg` |
| 哈希规则 | `assets/[name]-[hash8].[ext]`，内容变则名变；`index.html` 不哈希 |
| 引用方式 | `index.html` 用**绝对路径** `/assets/...` → 只能部署在域名根路径，不能放子目录 |

配套的缓存策略（已在 nginx 落地）：

- `/index.html` 与 `/`：`no-cache, no-store, must-revalidate` —— 保证新版本立刻被感知
- `/assets/`：`public, max-age=31536000, immutable` —— 文件名带内容哈希，可永久缓存
- 其他路径：`try_files $uri $uri/ /index.html` —— SPA fallback

> 已知待优化：JS 单 chunk 1.27 MB 触发 Vite 的 500 kB 警告。属性能项，不是部署阻塞；需要时用 `manualChunks` 拆分。

## 4. 发布流程

### 4.1 两步契约

```
CI（云效构建集群）                            服务器（deploy.sh）
1. rsync dist → <env>/releases/.incoming-<sha>   →  2. 校验 → 改名为 releases/<sha>
                                                      → 原子切 current → 健康检查
                                                      → 失败自动回滚 / 成功清理旧版本
```

CI 侧只做「同步 + 调用」，不做任何判断。手工救火执行的也是同一份 `deploy.sh`，因此流水线和人工操作不可能出现行为分叉。

### 4.2 脚本

| 文件 | 运行位置 | 职责 |
|---|---|---|
| `scripts/deploy.sh` | 服务器 | 校验、原子切换、健康检查、回滚、保留 N 版 |
| `scripts/ci-publish.sh` | CI 构建集群 | 解私钥 → mkdir → rsync → 调用 deploy.sh |

```bash
# 本机/CI 手工发布（等价于流水线动作）
DEPLOY_ENV=staging DEPLOY_HOST=123.56.12.78 DEPLOY_USER=deploy-staging \
DEPLOY_KEY_B64="$(base64 < ~/.ssh/veyra_deploy_staging | tr -d '\n')" \
DEPLOY_SHA=$(git rev-parse --short HEAD) \
bash scripts/ci-publish.sh
```

更新服务器上的发布器（改完仓库里的 `scripts/deploy.sh` 之后必须同步，否则两侧行为会分叉）：

```bash
scp scripts/deploy.sh ecs-veyra:/var/www/veyra/deploy.sh
ssh ecs-veyra 'chown root:root /var/www/veyra/deploy.sh && chmod 755 /var/www/veyra/deploy.sh && bash -n /var/www/veyra/deploy.sh'
```

### 4.3 deploy.sh 子命令

```bash
deploy.sh <env> <sha>            # 把 .incoming-<sha> 提升为当前版本
deploy.sh <env> rollback [sha]   # 回滚到上一版（或指定版本）
deploy.sh <env> status           # 当前版本、历史版本、待发布暂存
deploy.sh <env> verify           # 只做健康检查
```

行为细节：

- **原子切换**：`ln -sfn <release> current.next` + `mv -Tf current.next current`。任何时刻 `current` 都指向一个完整版本，不存在指向半成品或悬空的窗口。
- **发布前校验**：`index.html` 非空、`assets/` 存在，否则直接失败，不切换。
- **健康检查**（连不上就回滚，不靠人工看日志）：
  1. `https://<host>/` 返回 200（最多重试 15 次，每次间隔 1 秒）
  2. `index.html` 里引用的主 JS `/assets/*.js` 返回 200
  3. 深层路由 `/themes/flat-glass/components` 返回 200（SPA fallback 的真实考验）
  4. `/explore` 返回 200
- **失败自动回滚**：任一检查失败 → 切回上一版本 → 退出码 1，CI 变红。
- **保留策略**：`KEEP_RELEASES`（默认 5）个历史版本按修改时间保留，当前版本永不删除；`.incoming-*` 超过 1 天、`.trash-*` 一律清掉。
- 健康检查用 `curl -k --resolve <host>:443:127.0.0.1`，不依赖公网 DNS，**备案前同样可用**。

## 5. 回滚

```bash
# 线上出问题，一条命令退回上一版（健康检查同样会跑）
ssh -i ~/.ssh/veyra_deploy_prod deploy-prod@123.56.12.78 \
  'bash /var/www/veyra/deploy.sh prod rollback'

# 退到指定版本
ssh ... 'bash /var/www/veyra/deploy.sh prod rollback 9ca68a1'
```

回滚本身也会做健康检查；如果目标版本也挂，会自动退回切换前的状态并报错，不会把站点留在「两版都不对」的状态。
旧版本目录保留 5 个，回滚窗口是最近 5 次发布。

## 6. 云效流水线

`.workflow/staging.yml`（develop，`push` 触发）与 `.workflow/prod.yml`（main，`mergeRequestMerged` 触发）。

触发策略（2026-11-09 用户定）：预发是 develop 上任何推送都自动发；生产是 MR 合并进 main 时自动发，直接 `git push main` 不触发，手动点「运行」依然可用。**生产已不再「纯手动」**——合并即上线；若需要上线前的人工确认，在云效流水线设置里加「人工卡点」审批，或给 `publish_job` 配 `driven: manual`。

**控制台是地域站**：`https://veyraxplus-cn-beijing.devops.aliyuncs.com/workbench`（Flow 在 `/flow`）。旧版 `devops.aliyun.com` / `flow.aliyun.com` 是另一套组织，资源 ID 不通用，别在那里取值。

资源 ID 已于 2026-11-09 在地域站控制台核对，两个 yml 已填好，无需再替换占位符：

| 项 | 值 | 来源 |
|---|---|---|
| `endpoint` | `https://veyraxplus-cn-beijing.devops.aliyuncs.com/codeup/veyraui.git` | Codeup 仓库页 → 克隆/下载 → **HTTPS**。云效 Flow 的 codeup 源**不接受 SSH 地址**（会报「codeup代码源不支持ssh地址，请使用http协议」）；SSH 形式只用于本机 git remote |
| `serviceConnection` | `kd14niw97xy6mhfy` | 全局设置 → 服务连接管理 →「主账号的云效Codeup服务连接」（2026-11-09 组织初始化时自动创建） |
| `runsOn.group` | `public/cn-beijing` | 全局设置 → 构建集群管理 → 云效北京公共构建集群（地域站同样可用） |

⚠️ 旧版控制台里另有一个云效Codeup 连接 `jckcpna99mgsqhs3m`，**不属于本组织**，不要用它。

**不再需要 VPC 托管构建集群**：该组织可直接用云效公共集群（北京），ECS 也在北京，走公网 rsync 即可。云效控制台「构建集群管理」页同时列出了北京、杭州、中国香港公共集群，以及托管 VPC / 私有集群；后两者本方案不需要。

ECS 安全组 TCP 22 需放行构建集群公网出口。北京公共集群页显示的出口 IP 为
`47.93.89.246`、`47.94.150.17`；此前按 VPC 方案登记的 `47.94.144.69`、`39.107.96.88`
建议保留作为兜底，不要删已有规则。以控制台「构建集群管理」页当前显示为准。

流水线变量（变量与缓存 → 流水线变量）：

| 变量 | staging | prod |
|---|---|---|
| `DEPLOY_ENV` | `staging` | `prod` |
| `DEPLOY_HOST` | `123.56.12.78` | `123.56.12.78` |
| `DEPLOY_USER` | `deploy-staging` | `deploy-prod` |
| `DEPLOY_KEY_B64` | staging 私钥 base64（**私密模式**） | prod 私钥 base64（**私密模式**） |

2026-11-09 已在地域站 Flow 建好两条 YAML 流水线并通过校验：`veyra-staging`（ID `1408574`）、`veyra-prod`（ID `1408575`）；以上 4 个变量均已配置，`DEPLOY_KEY_B64` 勾选「私密模式」。私钥明文只进云效变量，不进仓库。

构建与发布放在同一个 job 的两个 step：跨 job 不共享工作空间，传 `dist` 就得走制品上传/下载，这里没必要。

指定容器环境用**完整镜像地址** `runsOn.container: build-steps-public-registry.cn-beijing.cr.aliyuncs.com/build-steps/alinux3:latest`（云效官方镜像，alinux3 = Alibaba Cloud Linux 3，包管理器为 `dnf`/`yum`）。依据官方文档「流水线任务 jobs」：container 必须是「公网可直接访问的 public 镜像地址」；**不能写可视化编排下拉里的镜像显示名**（如 `China-Build-Node22`），那是 UI 别名，YAML 里拉不到镜像，会卡在「申请运行环境」且日志为空。镜像地址是 `runsOn` 的子字段，不是 job 级 `container.image`。四个注意点：

1. **必须 `corepack enable` 后在同一 step 里执行 `pnpm build`** —— turbo 需要真实 pnpm 可执行文件，否则报 `cannot find binary path`（本机踩过）。alinux3 不含 Node 22，用官方 `SetupNode` 步骤安装（`versionType: custom` + **`customNodeVersion: "22.22.2"`**），不要再手动下载 Node tarball。注意 `nodeVersion` 只在 `versionType: predefined` 下使用；写成 `custom` + `nodeVersion` 会触发编辑器校验「未填写[customNodeVersion]字段」并连带标红整个 `with` 块。
2. **改动任何 `package.json` 依赖（含新增 `peerDependencies`）后，必须 `CI=true pnpm install --lockfile-only --ignore-scripts --no-frozen-lockfile` 重生成 `pnpm-lock.yaml` 并随代码一起推送**。项目 `.npmrc` 开了 `auto-install-peers=true`，peer 依赖会写进 lockfile importer；漏了会让 CI 的 `pnpm install --frozen-lockfile` 报 `ERR_PNPM_OUTDATED_LOCKFILE`（#8 实测）。该命令在非交互 shell 下会卡在「modules directories will be removed…」确认提示，故需 `CI=true`。
3. 发布 step 需先装 rsync 与 ssh 客户端（alinux3 镜像不含）：`dnf install -y -q rsync openssh-clients || yum install -y -q rsync openssh-clients`。容器已固定为 alinux3，不再保留 apt-get 分支。
4. 北京公共集群拉 `registry.npmjs.org` 易超时，build step 显式 `pnpm config set registry https://registry.npmmirror.com`。**不要添加官方模板里的 `SetupNpmrc` 步骤**：它会把 `.npmrc` 指向云效私有 npm 代理，导致 `npm install` 报 404（可视化编排示例流水线 #2 就是这个错误）。

> 2026-11-11 更正（二次）：早期用 `node:22-bookworm` 等自定义镜像从 Docker Hub 拉取，导致「申请运行环境」卡 31 分钟超时；曾据此误判「地域站没有公共构建集群」。后来把「YAML #6 `request runtime success.`」当成「`China-Build-Node22` 镜像可用」也是错的——#6 只申请到调度资源、12 秒就被手动取消，根本没走到拉镜像。2026-11-11 `veyra-staging` #7 用 `China-Build-Node22` 实跑，卡「申请运行环境」17 分钟、日志为空，已取消。**结论：地域站有公共集群 `public/cn-beijing`，但 YAML 的 container 必须用官方文档给出的完整镜像地址。** 可视化编排能跑通是因为 UI 下拉自动填了真实地址。

> 2026-11-11 首次全链路成功（#9）：`veyra-staging` 由 `develop` push 自动触发，1 分 26 秒跑完 build → rsync → `deploy.sh`。修好镜像后 #8 暴露出 `ERR_PNPM_OUTDATED_LOCKFILE`（工作区 peer 依赖未同步 lockfile），重生成 `pnpm-lock.yaml` 并推送 `34d0fca` 后 #9 成功。ECS `staging/current` → `releases/34d0fca9f87e1b5b57ea3833e3c3c94558691467`，目录属主 `deploy-staging`，回环健康检查 200。

> 2026-11-11 prod 首次通过流水线发布（#2）：手动跑 `veyra-prod` 时报同一个 `ERR_PNPM_OUTDATED_LOCKFILE`，根因不是配置而是**分支**——lockfile 修复只在 `develop`，而 prod 构建 `main`，`main` 还停在 `be22d97`。`main` 是 `develop` 的严格祖先（无分叉、无合并冲突），因此开 MR `develop → main`（#1）并用 **Fast-forward-only** 合并，`mergeRequestMerged` 自动触发 `veyra-prod` #2，1 分 44 秒成功：日志出现 `Lockfile is up to date, resolution step is skipped`，ECS `prod/current` → `releases/9852df58…`、属主 `deploy-prod`，`/`、主 JS、`/themes/flat-glass`、`/explore` 均 200。**直推 `main` 会被保护分支拒绝**（`PermissionDenied: You are not allowed to push this branch`），只能走 MR。

> 2026-12-04 发布链路恢复：`veyra-staging` #41 与 `veyra-prod` #12 先后卡在 `dnf install rsync openssh-clients`，分别 9 分钟与 2.5 分钟零输出，只能手工取消——容器内 `dnf` 拿不到外网时会无限挂起。修复分两处：`ci-publish.sh` 检测不到 rsync 时改用 `tar -czf - | ssh … tar -xzf -`（附 `chmod -R u=rwX,go=rX`），两份 YAML 的装包改为 `timeout 60 dnf … || true`。之后 staging 自动发布 `722083e` 成功，合并 MR #12 触发的 `veyra-prod` #13 在约 70 秒内完成，`prod/current` → `releases/722083e…`，五路页面 200，属主 `deploy-prod`。**发布链路不再依赖容器装包能力。**

`DEPLOY_SHA` 不配时自动取 `CI_COMMIT_SHA`。

## 7. 排障表

| 现象 | 判断 | 处理 |
|---|---|---|
| 外部 https 报 **525** | Cloudflare 回源 TLS 握手失败，SNI 命中未备案拦截 | 备案。源站本身正常，服务器上 `curl -k --resolve ...:127.0.0.1` 可验证 |
| 源站直连 **空响应 / 444** | 用了 `https://<IP>/`，SNI 是 IP，命中 default_server | 加 `--resolve <host>:443:127.0.0.1` 让 SNI 带上域名 |
| **403** | 版本目录权限不对（rsync 用了 `-a` 想 chown） | `ci-publish.sh` 用 `-rlptz` 而非 `-a`；检查 `--chmod` |
| 页面 200 但白屏 / 资源 404 | `index.html` 指向旧 hash，或版本目录不完整 | `deploy.sh <env> status`；必要时 `rollback` |
| **502 / 连接被拒** | nginx 挂了 | `systemctl status nginx`、`nginx -t` |
| 部署后仍是旧页面 | 浏览器缓存了 `index.html`（被中间层缓存） | 确认 `/index.html` 响应头是 `no-store`；Cloudflare 侧「Purge Everything」 |
| `deploy.sh` 报「无权发布」 | 用错了用户（如 staging 用户发 prod） | 用对应环境的 `DEPLOY_USER` |
| CI 报 `cannot find binary path` | 缺 pnpm shim | 确认 `corepack enable` 与 `pnpm build` 在同一个 step |
| CI 报 `unrecognized option --mkpath` | 老版本 rsync | 脚本已改为先 `ssh mkdir -p` 再 rsync |
| YAML 校验报「codeup代码源不支持ssh地址」 | `endpoint` 填了 SSH 克隆串 | 换成 Codeup 页「HTTPS」地址 `https://veyraxplus-cn-beijing.devops.aliyuncs.com/codeup/veyraui.git` |
| YAML 校验「未填写[customNodeVersion]字段」 | `SetupNode` 用了 `versionType: custom` 却写 `nodeVersion`，编辑器会连带标红整个 `with` 块 | 改用 `customNodeVersion`；`nodeVersion` 只在 `predefined` 模式下使用 |
| CI 报 `ERR_PNPM_OUTDATED_LOCKFILE` | ① 改了 `package.json` 依赖（含 `peerDependencies`）但没重生成 lockfile；② **`develop` 已修好、跑 `main` 的 prod 仍报同一错误** → 说明修复没进 `main` | ① `CI=true pnpm install --lockfile-only --ignore-scripts --no-frozen-lockfile`，提交并推送 `pnpm-lock.yaml`；② 不要重复改 lockfile，改为对比 `git log codeup/main..codeup/develop`，用 MR 把 `develop` 合进 `main` |
| `git push main` 被拒 `PermissionDenied` | `main` 是保护分支（允许推送「无」） | 走 MR：`develop → main`，Fast-forward-only 合并；合并事件本身会触发 `veyra-prod` |
| 流水线卡在「发布到预发/生产」，日志停在 `dnf install …` 且长时间无输出 | 云效 alinux3 容器拿不到外网时 `dnf` 会无限挂起（staging #41 卡 9 分钟、prod #12 卡 2.5 分钟，均只能手工取消） | 装包命令必须 `timeout 60 … \|\| true`；`ci-publish.sh` 检测不到 rsync 时自动改用 `tar \| ssh` 通道，权限用 `chmod -R u=rwX,go=rX` 对齐 rsync 的 `--chmod` |
| 流水线发布成功但 `releases/<sha>` 属主是 root | 手工用 `deploy-local.sh`（root）发过 | `chown -R <deploy-xxx>:<deploy-xxx>` 修正，否则 `deploy.sh` 的 prune 删不掉旧版本 |
| 磁盘满 | 历史版本堆积 | `KEEP_RELEASES=5` 自动清理；`du -sh /var/www/veyra/*/releases/*` 抽查 |

## 8. 已知未完成项

| 项 | 阻塞 | 影响 |
|---|---|---|
| ICP 备案 `soveyraui.com` | 域名实名认证已完成，目前在**通信管理局审核中**；逐步手册见 `docs/guides/ICP_FILING.md` | 只挡外部 443；通过后零改动 |
| 首次流水线端到端验证 | ✅ 已完成（2026-11-11）：staging `#9`（`develop` push 自动触发，1m26s）与 prod `#2`（MR `develop → main` 合并触发，1m44s）都跑通 build → rsync → `deploy.sh`；两个环境 `current` 均切到 `9852df58…`、属主分别是 `deploy-staging` / `deploy-prod`，健康检查全 200 | 流水线双环境可用 |
| 安全组放行构建集群出口 | ✅ 已完成：`sg-2ze068w6mzc6von81gbu` 入方向新增 `47.93.89.246/32`、`47.94.150.17/32` → TCP 22 (SSH)，规则数 8 → 9；旧规则保留 | — |
| Cloudflare 切 Full (strict) | 可选 | 现在本来就 525，切了也不中断 |
| JS/CSS 拆包 | — | 首屏 1.27 MB，性能优化项 |
| 页脚备案号 | 依赖备案通过 | 见 [ICP_FILING.md](ICP_FILING.md) |

## 9. 实测记录（2026-11-09）

- 构建：`pnpm build` 通过，17 文件 / 3.1 MB，6 秒（依赖已就位）。
- 预发发布：`9ca68a1` 上线，健康检查通过。
- 生产发布：`9ca68a1` 上线，健康检查通过。
- 路由矩阵（源站 `--resolve` 实测）：`/`、`/index.html`、`/themes`、`/themes/flat-glass`、`/themes/flat-glass/components`、`/explore`、`/guides/platforms`、`/guides/component-adapters`、`/roadmap` 全部 **200**。
- 缓存头：`/assets/*.js` → `public, max-age=31536000, immutable`；`/` → `no-cache, no-store, must-revalidate`。
- 回滚演练：`deadbeef` 发布 → `rollback 9ca68a1` 成功。
- 故障演练：故意投放引用不存在 JS 的版本 → 健康检查失败 → **自动回滚**到 `9ca68a1`，退出码 1。
