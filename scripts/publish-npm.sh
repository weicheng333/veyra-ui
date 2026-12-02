#!/usr/bin/env bash
# ============================================================================
# Veyra UI — npm 包发布脚本（在云效构建集群或本地执行）
#
# 把 monorepo 里的 @veyra-ui/core、@veyra-ui/effects 与两个主题包发布到
# 公共 npmjs（registry.npmjs.org）。云效制品仓库已移除，不再双发布。
#
# 与 ci-publish.sh（部署 showcase 到 ECS）不同，本脚本只做 npm 发布。
#
# 环境变量：
#   NPM_PUBLIC_TOKEN  npmjs Automation token（云效加密变量，私密模式）
#                     https://www.npmjs.com/settings/<用户名>/tokens
#   NPM_REGISTRY      覆盖目标 registry，默认 https://registry.npmjs.org/
#
# 说明：
#   - 必须用 pnpm publish（不是 npm publish）：pnpm 会自动把
#     theme-flat-glass 里的 @veyra-ui/core: workspace:* 替换成具体版本。
#   - publishConfig.access=public 已写进两个 package.json，pnpm publish
#     会自动使用，不需要额外传 --access。
#   - 发布顺序：core、effects 先（被主题依赖），两个主题包后。
#   - 已存在的版本会跳过，因此重复执行幂等。
#   - 凭证仅写入临时 .npmrc（结束即删，含失败/中断路径），不污染
#     ~/.npmrc、不进仓库。
# ============================================================================
set -Eeuo pipefail

# 兜底清理：任何退出路径（含子 shell 中 publish 失败）都删掉临时凭证文件。
trap 'rm -f "$(pwd)/.npmrc.publish.tmp"' EXIT ERR INT TERM

REG="${NPM_REGISTRY:-https://registry.npmjs.org/}"
: "${NPM_PUBLIC_TOKEN:?缺少 NPM_PUBLIC_TOKEN（npmjs Automation token，云效加密变量）}"

AUTH_KEY="$(printf '%s' "$REG" | sed -E 's#^https?://##; s#/+$##')"
NPMRC="$(pwd)/.npmrc.publish.tmp"
printf '//%s/:_authToken=%s\n//%s/:always-auth=true\n' "$AUTH_KEY" "$NPM_PUBLIC_TOKEN" "$AUTH_KEY" >"$NPMRC"

export NPM_CONFIG_USERCONFIG="$NPMRC"

echo "==> 目标 registry: $REG"
for spec in "packages/core:@veyra-ui/core" \
            "packages/effects:@veyra-ui/effects" \
            "packages/theme-flat-glass:@veyra-ui/theme-flat-glass" \
            "packages/theme-soft-relief:@veyra-ui/theme-soft-relief"; do
  dir="${spec%%:*}"
  pkg="${spec#*:}"
  version="$(node -p "require('./$dir/package.json').version")"

  if npm view "${pkg}@${version}" version --registry="$REG" >/dev/null 2>&1; then
    echo "==> 跳过 ${pkg}@${version}（已存在）"
  else
    echo "==> 发布 ${pkg}@${version}"
    pnpm --filter "$pkg" publish --no-git-checks --registry="$REG"
  fi
done

echo "==> 发布完成"
