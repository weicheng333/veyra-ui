#!/usr/bin/env bash
# ============================================================================
# Veyra UI — npm 包发布脚本（在云效构建集群里执行）
#
# 把 monorepo 里的 @veyra-ui/core 与 @veyra-ui/theme-flat-glass 发布到
# 地域站组织的云效 npm 制品仓库（veyra-ui）。
#
# 与 ci-publish.sh（部署 showcase 到 ECS）不同，本脚本只做 npm 发布。
#
# 必需环境变量：
#   NPM_AUTH_TOKEN  云效制品仓库的 _authToken（云效加密变量，私密模式）
#                   在云效控制台 → Packages → Veyra-UI → 指南 → NPM 配置
#                   下载的 .npmrc 中可见，形如 _authToken=xxxx-xxxx-...
# 可选环境变量：
#   NPM_REGISTRY  目标 registry，默认地域站 veyra-ui 仓库：
#     https://veyraxplus-cn-beijing.devops.aliyuncs.com/packages/api/protocol/npm/veyra-ui/
#
# 说明：
#   - 必须用 pnpm publish（不是 npm publish）：pnpm 会自动把
#     theme-flat-glass 里的 @veyra-ui/core: workspace:* 替换成具体版本，
#     npm publish 不会替换，会留下坏依赖。
#   - 发布顺序：core 先（被 theme 依赖），theme 后。
#   - 已存在于仓库的版本会被跳过，因此流水线在 main 每次推送时幂等、
#     不会因重复发布而失败。
#   - 凭证仅写入临时 .npmrc（本仓库发布期间生效，结束即删），不污染
#     用户级 ~/.npmrc，也不写入项目仓库（脚本本身不落盘密钥）。
# ============================================================================
set -Eeuo pipefail

REG="${NPM_REGISTRY:-https://veyraxplus-cn-beijing.devops.aliyuncs.com/packages/api/protocol/npm/veyra-ui/}"
: "${NPM_AUTH_TOKEN:?缺少 NPM_AUTH_TOKEN（云效 _authToken，云效加密变量）}"

# 从 registry URL 取出 host+path 作为 .npmrc 的 _authToken 键
AUTH_KEY="$(printf '%s' "$REG" | sed -E 's#^https?://##; s#/+$##')"

# 临时 .npmrc（仅本仓库发布期间生效，结束即删）
NPMRC="$(pwd)/.npmrc.publish.tmp"
printf '//%s/:_authToken=%s\n//%s/:always-auth=true\n' "$AUTH_KEY" "$NPM_AUTH_TOKEN" "$AUTH_KEY" >"$NPMRC"
trap 'rm -f "$NPMRC"' EXIT

export NPM_CONFIG_USERCONFIG="$NPMRC"

publish_pkg () {
  local dir="$1" pkg="$2" version
  version="$(node -p "require('./$dir/package.json').version" 2>/dev/null || true)"
  [ -n "$version" ] || { echo "无法读取 $dir 的版本号" >&2; exit 1; }

  if npm view "$pkg@$version" version --registry="$REG" >/dev/null 2>&1; then
    echo "==> 跳过 $pkg@$version（已存在于仓库）"
  else
    echo "==> 发布 $pkg@$version"
    pnpm --filter "$pkg" publish --no-git-checks --registry="$REG"
  fi
}

echo "==> 目标 registry: $REG"
publish_pkg "packages/core" "@veyra-ui/core"
publish_pkg "packages/theme-flat-glass" "@veyra-ui/theme-flat-glass"
echo "==> 发布完成：$REG"
