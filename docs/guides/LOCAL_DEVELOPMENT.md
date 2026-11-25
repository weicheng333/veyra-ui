# 本地开发与远程部署

## 将仓库迁移到本地机器
1. 解压或克隆仓库。
2. 安装 Node.js 20+。
3. 启用 Corepack 并激活锁定的 pnpm 版本：`corepack enable`，然后 `corepack prepare pnpm@9.15.4 --activate`（或用你偏好的方式安装 pnpm 9.15+）。
4. 在仓库根目录运行 `pnpm install`（同时会安装 Turborepo）。
5. 运行 `pnpm dev` 启动官方网站。
6. 提交前运行 `pnpm typecheck` 和 `pnpm build`。两个根脚本都通过 Turborepo 执行（`turbo run …`），无需全局安装 turbo 或配置 key。远程缓存是可选的，需要 Vercel Remote Cache 凭据（`TURBO_TOKEN`、`TURBO_TEAM`）。

## 远程部署基线

远程主机已选定：Cloudflare 后面的阿里云 ECS（CentOS Stream 9 x86_64 UEFI），CI/CD 使用**阿里云云效（Flow）**。这是六步计划的基线；第 1 步的三项决策已于 2026-11-08 确认。此处内容尚未应用到服务器。部署检查清单见 `docs/planning/ROADMAP.md`。

### 已确认环境
| 项目 | 内容 |
| --- | --- |
| CI/CD | 阿里云云效 Flow，**地域组织（Region 站）** `veyraxplus-cn-beijing`（北京） |
| 代码仓库 | 云效 Codeup `veyraui`，SSH 克隆地址 `veyraxplus@veyraxplus-cn-beijing.devops.aliyuncs.com:codeup/veyraui.git` |
| 部署通道 | SSH + rsync |
| ECS | 阿里云 ECS 北京（CentOS Stream 9 64 位 UEFI；SSH 22；密钥登录；22 入站白名单：本地 IP + 云效出口）。HTTPS 待 ICP 备案（决策 A，2026-11-09，见约束 8） |
| 生产域名 | `www.cursortrial.top`（根域 `cursortrial.top` 服务同一站点） |
| 预发域名 | `test.cursortrial.top`（一级子域） |
| 触发方式 | 预发：Codeup 合并请求；生产：手动运行 |
| 构建产物 | `apps/showcase/dist`（Vite SPA，`createWebHistory`） |

### 边界
永不进入流水线：Origin CA 私钥、Cloudflare DNS 记录与 SSL 模式、ECS 安全组、Nginx TLS `server` 块。它们是一次性基础设施，需人工修改并经过 `nginx -t` 检查。

只属于流水线：`pnpm build` -> `dist` -> `rsync` 到 `releases/<sha>` -> 原子切换 `current` symlink -> 健康检查 -> Cloudflare 缓存处理 -> 失败回滚。

两半的唯一交汇点：Nginx `root` 指向固定的 `current` symlink。当 TLS 链路可以通过占位 `index.html` 验证后，手工工作即停止；`dist` 绝不手工上传。

### 发布契约
```text
/var/www/veyra/
├── prod/
│   ├── releases/<sha>/        # 不可变构建
│   └── current -> releases/<sha>
└── staging/
    ├── releases/<sha>/
    └── current -> releases/<sha>
```
一台 ECS 承载两个环境：两个 Nginx `server` 块监听 :443，按 `server_name` 分流，共用一张 Origin CA 证书。预发与生产使用不同的系统用户，避免预发流水线写入生产目录。由于路由使用 history 模式，每个 `server` 块都需要 `try_files $uri $uri/ /index.html;`；`/explore`、`/themes/...`（含 `/themes/flat-glass/components`）、`/guides/...` 和 `/` 都解析到同一个 `index.html`。

### 第 1 步发现的约束
1. **Universal SSL 只覆盖根域与一级子域。** `www.cursortrial.top` 被覆盖；`www.test.cursortrial.top` 是二级子域，免费套餐拿不到有效的边缘证书。要么把预发扁平化成一级子域（如 `test.cursortrial.top` 或 `staging.cursortrial.top`），要么购买 Advanced Certificate Manager / 上传自定义证书。扁平化免费，是推荐做法。
2. **Origin CA 通配符只允许单级。** `*.*.example.com` 会被拒绝，但不同层级的多个通配符可以共存于同一张证书（`*.example.com` 加 `*.test.example.com`）。如果预发扁平化为一级，一张含 `cursortrial.top` 与 `*.cursortrial.top` 的证书即可覆盖两个环境。
3. **地域组织（Region 站）与构建集群（2026-11-09 控制台复核、2026-11-11 运行日志坐实）。** 克隆主机 `veyraxplus-cn-beijing.devops.aliyuncs.com` 符合地域组织域名模式 `组织标识-地域标识.devops.aliyuncs.com`。早期据此判断「地域组织没有公共构建集群」，但在 Flow「全局设置 → 构建集群管理」实测看到该组织可用**云效北京 / 杭州 / 中国香港公共构建集群**，因此本方案直接用 `public/cn-beijing`，**不必自建 VPC 托管或私有集群**；2026-11-11 可视化编排下拉「云效默认」分组中也确实列出「云效北京构建集群」。2026-11-11 二次更正：`veyra-staging` #6 的 `request runtime success.` 只代表调度成功、12 秒后就被手动取消，没走到拉镜像；#7 用 `container: China-Build-Node22` 实跑卡 17 分钟、日志为空。**`China-Build-Node22` 是可视化编排的镜像显示名，不是合法 YAML 镜像地址**。YAML 必须用官方文档的完整地址 `build-steps-public-registry.cn-beijing.cr.aliyuncs.com/build-steps/alinux3:latest`（alinux3 不含 Node 22，配官方 `SetupNode` 步骤），并跳过模板里的 `SetupNpmrc`（会把源指向云效私有代理导致 404）。当初卡 31 分钟是 `node:22-bookworm` 等自定义镜像从 Docker Hub 拉取失败。北京集群页显示公网出口 IP `47.93.89.246`、`47.94.150.17`；按 VPC 方案早期登记的 `47.94.144.69`、`39.107.96.88` 保留作兜底，不要删。更早引用的杭州集群出口 IP（`47.96.173.226`、`116.62.173.28`）不适用。出口 IP 一律以云效控制台当前显示为准，按 `/32` 加入 TCP 22 白名单并保留现有本地 IP 规则。这只影响第 3-5 步；第 2 步需要的是 TCP 443，不是 22。
4. **`index.html` 必须以 `Cache-Control: no-cache` 提供**，带 hash 的静态资源则用长 `immutable` 缓存。否则 Cloudflare 会持续返回旧的 `index.html`，其引用的 hash 文件已被删除，部署成功也会白屏。
5. **rsync 必须两侧都存在。** 在 ECS 上安装（`dnf install -y rsync`），并在 Flow 构建步骤中确保可用；默认构建镜像不一定自带。
6. **Codeup 是流水线源**，触发方式由 YAML 的 `triggerEvents` 决定（2026-11-09 用户定）：`develop` 用 `push`、`main` 用 `mergeRequestMerged`。无需外部 webhook；服务连接只用于克隆授权。
7. **仓库身份已统一。** `AGENTS.md` 与 `docs/planning/PROJECT_CONTEXT.md` 现在记录双仓库：Codeup `veyraui` 为主仓库（remote `codeup`），GitHub `weicheng333/veyra-ui` 作为镜像（remote `origin`）持续同步。
8. **`cursortrial.top` 无 ICP 备案，触发 SNI 拦截（2026-11-09 确认）。** 北京实例 443 上携带 `cursortrial.top` SNI 的 TLS ClientHello 被重置：ECS 本机测试 200 正常、Mac 直连以 IP 作 SNI 握手完整、Cloudflare 回源采样 6/6 全部 525。这是大陆服务器对未备案域名的强制行为，不是配置错误。注意区分：这台 ECS 的备案服务码状态显示「已备案」（冀ICP备2025124587号-1，2025-07-30），但站长工具查询确认 `cursortrial.top` 本身查无备案——该备案号下的网站域名并不是它。出路（决策 A）：对已有主体走「新增网站」流程把 `cursortrial.top` 加入备案，需先申请一个新的备案服务码绑定本台 ECS（一个服务码只能授权一个网站）。不得尝试用非标端口等方式规避拦截。

### 已确认决策（2026-11-08 / 11-09）
- **预发域名：** `test.cursortrial.top`（一级子域；无需 Advanced Certificate Manager）。
- **仓库：** 北京地域组织的云效 Codeup `veyraui`；SSH 克隆地址 `veyraxplus@veyraxplus-cn-beijing.devops.aliyuncs.com:codeup/veyraui.git`。默认分支 `main`；测试分支 `develop`（已定）。Git 远程：`origin` = GitHub 镜像 `weicheng333/veyra-ui`（保持同步用于公开推送），`codeup` = 主 Codeup 仓库。分支流向：feature 分支 -> `develop`（push 触发部署预发）-> `main`（合并请求完成后 `mergeRequestMerged` 触发部署生产；直接 push main 不触发，手动点「运行」仍可用）。生产已不是纯手动，如需上线前人工确认请在 Flow 加「人工卡点」。注意：截至 2026-11-09，本机在旧、新两个地址上探测 Codeup SSH 均返回 `Permission denied (publickey)`；请核对 Codeup 个人设置里登记的公钥指纹是否与本机一致。
- **构建集群（2026-11-09 控制台复核，结论已更新）：** 使用**云效北京公共构建集群** `public/cn-beijing`，不必自建 VPC 托管集群——该组织在「全局设置 → 构建集群管理」中可直接看到北京/杭州/中国香港公共集群。北京集群页显示公网出口 IP `47.93.89.246`、`47.94.150.17`。
- **TCP 22：** 放行北京公共集群出口 `47.93.89.246/32`、`47.94.150.17/32`，并保留现有本地 IP 规则。此前按 VPC 方案登记的 `47.94.144.69/32`、`39.107.96.88/32` 继续保留作兜底，不要删已有规则。以云效「构建集群管理」页当前显示为准。

### DNS 与证书范围
| 类型 | 名称 | 内容 | 代理 |
| --- | --- | --- | --- |
| A | `@` | ECS 公网 IPv4 | Proxied |
| CNAME | `www` | `cursortrial.top` | Proxied |
| CNAME | `test` | `cursortrial.top` | Proxied |

一张 Origin CA 证书覆盖所有主机名：`cursortrial.top` 与 `*.cursortrial.top`（RSA 2048，PEM）。在 SSL/TLS → Overview 设为 **Full (strict)**，并开启 **Always Use HTTPS**。不要在 Nginx 里加 HTTP→HTTPS 跳转。

### 第 2 步操作手册 —— 一次性 HTTPS 配置
以下命令在 ECS 上以具备 sudo 权限的用户执行。任何证书或私钥内容都不应进入仓库或聊天记录。

1. 在 **ECS 安全组**和主机防火墙放行 TCP 443；TCP 22 暂时保持限制。
```bash
sudo dnf install -y nginx rsync
sudo firewall-cmd --permanent --add-service=https && sudo firewall-cmd --reload
```
若配置的软件源里没有 `nginx`，先启用 EPEL。若 firewalld 未运行，跳过 firewalld 两行。

2. 安装 Origin CA 证书。
```bash
sudo mkdir -p /etc/nginx/ssl && sudo chmod 700 /etc/nginx/ssl
# 将 Origin 证书粘贴进 /etc/nginx/ssl/origin.pem
# 将私钥粘贴进   /etc/nginx/ssl/origin.key
sudo chown root:root /etc/nginx/ssl/origin.pem /etc/nginx/ssl/origin.key
sudo chmod 644 /etc/nginx/ssl/origin.pem
sudo chmod 600 /etc/nginx/ssl/origin.key
```

3. 创建发布契约与占位页，让最终目录形态从第一天就存在。
```bash
sudo mkdir -p /var/www/veyra/prod/releases/placeholder /var/www/veyra/staging/releases/placeholder
printf 'OK prod\n'    | sudo tee /var/www/veyra/prod/releases/placeholder/index.html
printf 'OK staging\n' | sudo tee /var/www/veyra/staging/releases/placeholder/index.html
sudo ln -sfn /var/www/veyra/prod/releases/placeholder    /var/www/veyra/prod/current
sudo ln -sfn /var/www/veyra/staging/releases/placeholder /var/www/veyra/staging/current
```

4. 写入 `/etc/nginx/conf.d/veyra.conf`。两个环境共用一张证书和一个 :443 监听，按 `server_name` 分流。
```nginx
server {
    listen 443 ssl;
    server_name cursortrial.top www.cursortrial.top;
    root /var/www/veyra/prod/current;

    ssl_certificate /etc/nginx/ssl/origin.pem;
    ssl_certificate_key /etc/nginx/ssl/origin.key;
    ssl_protocols TLSv1.2 TLSv1.3;

    location = /index.html { add_header Cache-Control "no-cache, no-store, must-revalidate"; }
    location /assets/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
    location / { try_files $uri $uri/ /index.html; }
}

server {
    listen 443 ssl;
    server_name test.cursortrial.top;
    root /var/www/veyra/staging/current;

    ssl_certificate /etc/nginx/ssl/origin.pem;
    ssl_certificate_key /etc/nginx/ssl/origin.key;
    ssl_protocols TLSv1.2 TLSv1.3;

    location = /index.html { add_header Cache-Control "no-cache, no-store, must-revalidate"; }
    location /assets/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
    location / { try_files $uri $uri/ /index.html; }
}

server {
    listen 443 ssl default_server;
    server_name _;
    ssl_certificate /etc/nginx/ssl/origin.pem;
    ssl_certificate_key /etc/nginx/ssl/origin.key;
    return 444;
}
```

5. 先校验再重载，然后确认监听。
```bash
sudo nginx -t && sudo systemctl enable --now nginx
sudo nginx -t && sudo systemctl reload nginx
sudo ss -tlnp | grep ':443'
```

6. 在 Cloudflare：SSL/TLS → Overview = **Full (strict)**；Edge Certificates = Universal SSL 为 Active，并开启 **Always Use HTTPS**。

7. 只验证 TLS 链路，不验证站点内容。在 ECS 本机用 `127.0.0.1`；从其他机器测试时用 `ECS_PUBLIC_IP`。
```bash
curl -k -I --resolve www.cursortrial.top:443:127.0.0.1 https://www.cursortrial.top
curl -k -I --resolve test.cursortrial.top:443:127.0.0.1 https://test.cursortrial.top
curl -I https://www.cursortrial.top
curl -I https://test.cursortrial.top
curl -I http://www.cursortrial.top
```
预期：两个源站探测返回 200 且为占位页；两个 Cloudflare 地址返回 200 且无证书警告；HTTP 返回重定向。`-k` 仅用于源站直连探测，因为浏览器不信任 Origin CA 证书。

### 凭据清单（只列名字，绝不进仓库）
每个环境一对专用 ed25519 部署密钥；公钥写入部署用户的 `authorized_keys`，私钥 Base64 编码后存入 Flow 加密变量，仅在部署阶段解码为 `chmod 600` 的临时文件，用后删除。Origin CA 私钥、Cloudflare Token、云 AccessKey 或 SSH 私钥绝不进入仓库，也不传给构建阶段。

### ICP 备案计划（决策 A，2026-11-09；香港迁移已废弃）
- 主体已有备案号 `冀ICP备2025124587号-1`（2025-07-30），但其网站域名不是 `cursortrial.top`；站长工具查询确认该域名查无备案。
- 路径：阿里云备案控制台 → **新增网站**（主体不变，只加域名）→ 先申请一个新的备案服务码绑定本台 ECS（一个服务码只能授权一个网站）→ 阿里云初审 → 管局审核 → 下发新备案号。主体已备案，新增网站通常比全新备案快（约 1-2 周）。
- 备案期间可推进：任务 4（构建约定）、任务 5（云效流水线：创建两条 YAML 流水线、配加密变量、放行北京公共集群出口 IP）、`docs/guides/DEPLOYMENT.md`；预发产物可以先部署到 `staging/current`，备案通过后域名即用。
- 备案通过后：服务器零改动，直接验证 https；需在官网页脚展示备案号并链接至工信部查询系统（见 ROADMAP）。
- 服务码前置条件（官方口径，2026-11 核对）：中国内地节点 + 包年包月 + **累计购买时长 > 3 个月**（官方明确与剩余期限无关）+ 已购公网带宽。每台 ECS 5 个免费服务码，一个码只能备案一个网站。
- **完整操作手册见 `docs/guides/ICP_FILING.md`**：前置核对、服务码申请、表单逐字段、材料与核验、驳回原因、通过后动作（https 验证 / Full (strict) / 页脚备案号 / 公安联网备案）。
- 历史方案（香港迁移）已废弃：用户评估后认为为一个静态站再购一台服务器不划算。

### 停止点
第 2 步完成的标志是：TLS 链路可以通过占位页验证。**不要**手工上传 `apps/showcase/dist`。第 3 步创建部署用户与密钥；第 5 步把占位 `current` symlink 替换为真实发布。

注意：Codeup 对 `ssh -T` 探测请求一律返回 `Permission denied (publickey)`，只有真正的 git 操作（fetch/push）才做认证——探测结果不能说明公钥登记失败，用 `git ls-remote codeup` 或直接 push 验证。

### 第 3 步操作手册 —— 部署用户、密钥与防火墙

1. 在 ECS 创建两个部署用户，并把发布目录分别划给它们（预发流水线因此写不到生产目录）。
```bash
sudo useradd -m -s /bin/bash deploy-staging
sudo useradd -m -s /bin/bash deploy-prod
sudo chown -R deploy-staging:deploy-staging /var/www/veyra/staging
sudo chown -R deploy-prod:deploy-prod /var/www/veyra/prod
```

2. 在本机（Mac）生成每环境一对部署密钥，无密码。
```bash
ssh-keygen -t ed25519 -f ~/.ssh/veyra_deploy_staging -N "" -C "veyra-deploy-staging"
ssh-keygen -t ed25519 -f ~/.ssh/veyra_deploy_prod    -N "" -C "veyra-deploy-prod"
```

3. 把两个公钥分别装进对应部署用户的 `authorized_keys`（在 ECS 上执行，公钥内容从本机读取后粘贴）。
```bash
sudo mkdir -p /home/deploy-staging/.ssh /home/deploy-prod/.ssh
# 将 veyra_deploy_staging.pub 的内容追加进 /home/deploy-staging/.ssh/authorized_keys
# 将 veyra_deploy_prod.pub    的内容追加进 /home/deploy-prod/.ssh/authorized_keys
sudo chmod 700 /home/deploy-staging/.ssh /home/deploy-prod/.ssh
sudo chmod 600 /home/deploy-staging/.ssh/authorized_keys /home/deploy-prod/.ssh/authorized_keys
sudo chown -R deploy-staging:deploy-staging /home/deploy-staging/.ssh
sudo chown -R deploy-prod:deploy-prod /home/deploy-prod/.ssh
```
本机验证：`ssh -i ~/.ssh/veyra_deploy_prod deploy-prod@ECS_PUBLIC_IP 'echo ok'` 应输出 ok。

4. ECS 安全组 TCP 22 追加北京公共构建集群出口 `47.93.89.246/32`、`47.94.150.17/32`，保留现有本地 IP 规则与已登记的两条 VPC 方案 IP（兜底，不要删）。出口 IP 以云效「全局设置 → 构建集群管理」页当前显示为准。

5. 私钥以 Base64 存入云效 Flow 加密变量（本机执行，内容只进云效变量，不进仓库、不进聊天）。**两条流水线各配一个同名变量 `DEPLOY_KEY_B64`**，值分别是 staging / prod 的私钥；`ci-publish.sh` 只认 `DEPLOY_KEY_B64` 这个名字。
```bash
base64 -i ~/.ssh/veyra_deploy_staging | tr -d '\n' | pbcopy   # 粘贴到 veyra-staging 的 DEPLOY_KEY_B64（勾选加密）
base64 -i ~/.ssh/veyra_deploy_prod    | tr -d '\n' | pbcopy   # 粘贴到 veyra-prod 的 DEPLOY_KEY_B64（勾选加密）
```

6. **不需要创建 VPC 托管构建集群**：Flow「全局设置 → 构建集群管理」已提供北京公共集群 `public/cn-beijing`，两条 YAML 直接引用它。用「YAML 化编排 → 空模板」创建 `veyra-staging` / `veyra-prod` 两条流水线并粘贴 `.workflow/*.yml` 即可。

## 稍后发布主题包
发布前：
- 先发布 `@veyra-ui/core`，再发布 `@veyra-ui/theme-flat-glass`，因为主题包声明了对核心包的依赖。
- 确认 npm 组织对 `@veyra-ui` scope 的访问权限，并在本地 `npm login`（绝不提交 token）。
- 决定包是公开还是私有。
- 添加包版本管理（推荐 Changesets）。
- 将 npm token 配置为仓库 secret，绝不提交。
- 运行包校验，并从一个干净的示例应用测试安装。
