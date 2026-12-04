#!/usr/bin/env bash
# ============================================================================
# Veyra UI — CI 发布入口（在云效构建集群里执行）
#
# 只做三件事：准备私钥 → rsync 产物到暂存目录 → 调用服务器上的 deploy.sh。
# 所有发布逻辑都在服务器侧 /var/www/veyra/deploy.sh，这里不做判断。
#
# 必需环境变量：
#   DEPLOY_ENV        prod | staging
#   DEPLOY_HOST       源站 IP（如 123.56.12.78）
#   DEPLOY_USER       deploy-prod | deploy-staging
#   DEPLOY_KEY_B64    该用户私钥的 base64 单行内容（云效加密变量）
# 可选环境变量：
#   DEPLOY_SHA        发布版本号，默认取 CI_COMMIT_SHA / git rev-parse --short
#   SSH_PORT          SSH 端口，默认 22
#   DIST_DIR          产物目录，默认 apps/showcase/dist
# ============================================================================
set -Eeuo pipefail

: "${DEPLOY_ENV:?缺少 DEPLOY_ENV（prod | staging）}"
: "${DEPLOY_HOST:?缺少 DEPLOY_HOST}"
: "${DEPLOY_USER:?缺少 DEPLOY_USER（deploy-prod | deploy-staging）}"
: "${DEPLOY_KEY_B64:?缺少 DEPLOY_KEY_B64（云效加密变量）}"

SSH_PORT="${SSH_PORT:-22}"
DIST_DIR="${DIST_DIR:-apps/showcase/dist}"
DEPLOY_SHA="${DEPLOY_SHA:-${CI_COMMIT_SHA:-}}"

case "$DEPLOY_ENV" in
  prod)    EXPECTED_USER="deploy-prod";    REMOTE_ROOT="/var/www/veyra/prod" ;;
  staging) EXPECTED_USER="deploy-staging"; REMOTE_ROOT="/var/www/veyra/staging" ;;
  *) echo "DEPLOY_ENV 只能是 prod 或 staging（收到: $DEPLOY_ENV）" >&2; exit 2 ;;
esac

if [ "$DEPLOY_USER" != "$EXPECTED_USER" ]; then
  echo "DEPLOY_USER 与环境不匹配: $DEPLOY_ENV 需要 $EXPECTED_USER，收到 $DEPLOY_USER" >&2
  exit 2
fi

# 版本号：优先 CI 提供的 commit sha，退化为本地 git
if [ -z "$DEPLOY_SHA" ]; then
  DEPLOY_SHA="$(git rev-parse --short HEAD 2>/dev/null || true)"
fi
[ -n "$DEPLOY_SHA" ] || { echo "无法确定 DEPLOY_SHA" >&2; exit 2; }
DEPLOY_SHA="$(printf '%s' "$DEPLOY_SHA" | cut -c1-40)"

# 产物预检：宁可在这里失败，也不要在服务器上切换到一个空壳版本
[ -s "$DIST_DIR/index.html" ] || { echo "产物缺失: $DIST_DIR/index.html（构建是否执行？）" >&2; exit 1; }
[ -d "$DIST_DIR/assets" ] || { echo "产物缺失: $DIST_DIR/assets" >&2; exit 1; }

WORKDIR="$(mktemp -d)"
KEY_FILE="$WORKDIR/deploy_key"
trap 'rm -rf "$WORKDIR"' EXIT

# 私钥落地：去掉可能的空白/换行污染，权限 600
printf '%s' "$DEPLOY_KEY_B64" | tr -d '\r\n ' | base64 --decode >"$KEY_FILE" 2>/dev/null \
  || printf '%s' "$DEPLOY_KEY_B64" | tr -d '\r\n ' | base64 -D >"$KEY_FILE"
chmod 600 "$KEY_FILE"
grep -q "PRIVATE KEY" "$KEY_FILE" || { echo "DEPLOY_KEY_B64 解码后不是私钥" >&2; exit 1; }

SSH_OPTS=(-i "$KEY_FILE" -p "$SSH_PORT" -o StrictHostKeyChecking=accept-new -o BatchMode=yes -o ConnectTimeout=15)
TARGET="$DEPLOY_USER@$DEPLOY_HOST:$REMOTE_ROOT/releases/.incoming-$DEPLOY_SHA"

echo "==> 准备暂存目录 $REMOTE_ROOT/releases/.incoming-$DEPLOY_SHA"
ssh "${SSH_OPTS[@]}" "$DEPLOY_USER@$DEPLOY_HOST" \
  "mkdir -p '$REMOTE_ROOT/releases/.incoming-$DEPLOY_SHA'"

echo "==> 同步产物 $DIST_DIR → $DEPLOY_ENV/.incoming-$DEPLOY_SHA"
if command -v rsync >/dev/null 2>&1; then
  # -rlptz：不用 -a，避免非 root 用户执行 chown 失败
  # 不用 --mkpath：老版本 rsync（如 macOS 自带的 2.6.9）不支持，目录已由上面 ssh mkdir 创建
  rsync -rlptz --delete \
    --chmod=Du=rwx,Dgo=rx,Fu=rw,Fgo=r \
    -e "ssh ${SSH_OPTS[*]}" \
    "$DIST_DIR/" "$TARGET/"
else
  # 兜底通道：云效构建镜像装不上 rsync（dnf 无外网会长时间挂起）时，
  # 用基础镜像一定自带的 tar + ssh 完成同样的落地效果，权限与 rsync 分支保持一致。
  echo "    rsync 不可用，改用 tar 管道"
  tar -czf - -C "$DIST_DIR" . | ssh "${SSH_OPTS[@]}" "$DEPLOY_USER@$DEPLOY_HOST" \
    "rm -rf '$REMOTE_ROOT/releases/.incoming-$DEPLOY_SHA' \
     && mkdir -p '$REMOTE_ROOT/releases/.incoming-$DEPLOY_SHA' \
     && tar -xzf - -C '$REMOTE_ROOT/releases/.incoming-$DEPLOY_SHA' \
     && chmod -R u=rwX,go=rX '$REMOTE_ROOT/releases/.incoming-$DEPLOY_SHA'"
fi

echo "==> 调用服务器发布器"
ssh "${SSH_OPTS[@]}" "$DEPLOY_USER@$DEPLOY_HOST" \
  "bash /var/www/veyra/deploy.sh $DEPLOY_ENV $DEPLOY_SHA"

echo "==> 发布完成: $DEPLOY_ENV @ $DEPLOY_SHA"
