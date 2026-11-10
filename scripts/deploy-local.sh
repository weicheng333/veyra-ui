#!/usr/bin/env bash
# ============================================================================
# Veyra UI — 本机手工发布（免费，不需要云效构建集群）
#
# 与 scripts/ci-publish.sh 走同一条服务器路径：
#   把 dist 同步到 <env>/releases/.incoming-<sha> → 调用服务器 /var/www/veyra/deploy.sh
# 区别：这里用本机已有的 `ecs-veyra` SSH 别名（root）直接发，不消耗任何云效核分/不计费。
#
# 用法：
#   bash scripts/deploy-local.sh prod          构建 + 发布到 cursortrial.top
#   bash scripts/deploy-local.sh staging       构建 + 发布到 test.cursortrial.top
#   bash scripts/deploy-local.sh prod --no-build   跳过构建（dist 已最新时）
#
# 前置：~/.ssh/config 里要有 `ecs-veyra` 别名（root@123.56.12.78），且能免密登录。
# ============================================================================
set -Eeuo pipefail

ENV="${1:-prod}"
NO_BUILD=0
[ "${2:-}" = "--no-build" ] && NO_BUILD=1

case "$ENV" in
  prod|staging) ;;
  *) echo "用法: deploy-local.sh [prod|staging] [--no-build]" >&2; exit 2 ;;
esac

DIST_DIR="apps/showcase/dist"
REMOTE_HOST="ecs-veyra"

SHA="$(git rev-parse --short HEAD 2>/dev/null || true)"
[ -n "$SHA" ] || { echo "无法确定 commit sha" >&2; exit 2; }
SHA="$(printf '%s' "$SHA" | cut -c1-40)"

case "$ENV" in
  prod)    ROOT="/var/www/veyra/prod" ;;
  staging) ROOT="/var/www/veyra/staging" ;;
esac

if [ "$NO_BUILD" -eq 0 ]; then
  echo "==> 构建 (pnpm build)"
  pnpm build
fi

[ -s "$DIST_DIR/index.html" ] || { echo "产物缺失: $DIST_DIR/index.html（构建是否执行？）" >&2; exit 1; }
[ -d "$DIST_DIR/assets" ]     || { echo "产物缺失: $DIST_DIR/assets" >&2; exit 1; }

SSH_OPTS=(-o StrictHostKeyChecking=accept-new -o BatchMode=yes -o ConnectTimeout=15)
TARGET="$REMOTE_HOST:$ROOT/releases/.incoming-$SHA"

echo "==> 准备暂存目录 $ROOT/releases/.incoming-$SHA"
ssh "${SSH_OPTS[@]}" "$REMOTE_HOST" "mkdir -p '$ROOT/releases/.incoming-$SHA'"

echo "==> 同步产物 $DIST_DIR → $ENV/.incoming-$SHA"
# -rlptz：不用 -a（非 root 用户 chown 会失败）；不用 --mkpath（老版 rsync 不支持，目录已 mkdir）
rsync -rlptz --delete \
  --chmod=Du=rwx,Dgo=rx,Fu=rw,Fgo=r \
  -e "ssh ${SSH_OPTS[*]}" \
  "$DIST_DIR/" "$TARGET/"

echo "==> 调用服务器发布器"
ssh "${SSH_OPTS[@]}" "$REMOTE_HOST" "bash /var/www/veyra/deploy.sh $ENV $SHA"

echo "==> 发布完成: $ENV @ $SHA"
