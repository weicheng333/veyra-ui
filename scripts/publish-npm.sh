#!/usr/bin/env bash
# ============================================================================
# Veyra UI — npm 包发布脚本（在云效构建集群或本地执行）
#
# 把 monorepo 里的 @veyra-ui/core 与 @veyra-ui/theme-flat-glass 发布到：
#   1) 地域站云效 npm 制品仓库（veyra-ui）—— 可选，默认开启
#   2) 公共 npmjs registry（registry.npmjs.org）—— 可选，需显式给 token
#
# 与 ci-publish.sh（部署 showcase 到 ECS）不同，本脚本只做 npm 发布。
#
# 环境变量：
#   NPM_AUTH_TOKEN    云效制品仓库的 _authToken（私密加密变量）
#                     云效控制台 → Packages → Veyra-UI → 指南 → NPM 配置
#   NPM_PUBLIC_TOKEN  npmjs 的 Automation token（私密加密变量）
#                     https://www.npmjs.com/settings/<user>/tokens
#   NPM_REGISTRY      云效 registry，默认：
#                     https://veyraxplus-cn-beijing.devops.aliyuncs.com/packages/api/protocol/npm/veyra-ui/
#   NPM_PUBLIC_REGISTRY 公共 registry，默认 https://registry.npmjs.org/
#   SKIP_YUNXIAO=1    只发 npmjs，跳过云效
#   SKIP_NPMJS=1      只发云效，跳过 npmjs
#
# 说明：
#   - 必须用 pnpm publish（不是 npm publish）：pnpm 会自动把
#     theme-flat-glass 里的 @veyra-ui/core: workspace:* 替换成具体版本。
#   - publishConfig.access=public 已写进两个 package.json，pnpm publish
#     会自动使用，不需要额外传 --access。
#   - 发布顺序：core 先（被 theme 依赖），theme 后。
#   - 已存在的版本会跳过，因此重复执行幂等。
#   - 凭证仅写入临时 .npmrc（结束即删），不污染 ~/.npmrc、不进仓库。
# ============================================================================
set -Eeuo pipefail

# 兜底清理：任何退出路径（含子 shell 中 publish 失败）都删掉临时凭证文件。
# publish_to 内的普通 rm 只在成功时执行；trap 保证失败也不残留 token。
trap 'rm -f "$(pwd)/.npmrc.publish.tmp"' EXIT ERR INT TERM

YUNXIAO_REG="${NPM_REGISTRY:-https://veyraxplus-cn-beijing.devops.aliyuncs.com/packages/api/protocol/npm/veyra-ui/}"
NPMJS_REG="${NPM_PUBLIC_REGISTRY:-https://registry.npmjs.org/}"

publish_to () {
  local reg="$1" token="$2" label="$3"
  local auth_key npmrc pkg dir version

  auth_key="$(printf '%s' "$reg" | sed -E 's#^https?://##; s#/+$##')"
  npmrc="$(pwd)/.npmrc.publish.tmp"
  printf '//%s/:_authToken=%s\n//%s/:always-auth=true\n' "$auth_key" "$token" "$auth_key" >"$npmrc"

  (
    export NPM_CONFIG_USERCONFIG="$npmrc"
    echo "==> [$label] registry: $reg"

    for spec in "packages/core:@veyra-ui/core" "packages/theme-flat-glass:@veyra-ui/theme-flat-glass"; do
      dir="${spec%%:*}"
      pkg="${spec#*:}"
      version="$(node -p "require('./$dir/package.json').version")"

      if npm view "$pkg@$version" version --registry="$reg" >/dev/null 2>&1; then
        echo "==> [$label] 跳过 $pkg@$version（已存在）"
      else
        echo "==> [$label] 发布 $pkg@$version"
        pnpm --filter "$pkg" publish --no-git-checks --registry="$reg"
      fi
    done
  )

  rm -f "$npmrc"
}

published=0

if [ "${SKIP_YUNXIAO:-0}" != "1" ] && [ -n "${NPM_AUTH_TOKEN:-}" ]; then
  publish_to "$YUNXIAO_REG" "$NPM_AUTH_TOKEN" "云效"
  published=1
elif [ "${SKIP_YUNXIAO:-0}" != "1" ]; then
  echo "==> 跳过云效：未设置 NPM_AUTH_TOKEN"
fi

if [ "${SKIP_NPMJS:-0}" != "1" ] && [ -n "${NPM_PUBLIC_TOKEN:-}" ]; then
  publish_to "$NPMJS_REG" "$NPM_PUBLIC_TOKEN" "npmjs"
  published=1
elif [ "${SKIP_NPMJS:-0}" != "1" ]; then
  echo "==> 跳过 npmjs：未设置 NPM_PUBLIC_TOKEN"
fi

if [ "$published" -eq 0 ]; then
  echo "错误：没有任何可用的发布凭证（NPM_AUTH_TOKEN / NPM_PUBLIC_TOKEN 均未设置）" >&2
  exit 1
fi

echo "==> 全部发布流程结束"
