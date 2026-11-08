#!/usr/bin/env bash
# ============================================================================
# Veyra UI — 服务器侧发布器 (release promoter)
#
# 部署契约：CI 只做两件事 —— 把 dist 同步到 <env>/releases/.incoming-<sha>，
# 然后调用本脚本；其余（校验、原子切换、健康检查、回滚、清理）全在这里。
# 手工救火与流水线走同一条路径，行为不会分叉。
#
# 用法：
#   deploy.sh <env> <sha>            把 .incoming-<sha> 提升为当前版本
#   deploy.sh <env> rollback [sha]   回滚到上一个版本（或指定版本）
#   deploy.sh <env> status           查看当前版本与历史发布
#   deploy.sh <env> verify           仅对当前版本做健康检查
#
# env: prod | staging
# 退出码: 0 成功 / 1 失败（失败时已自动回滚）/ 2 用法错误
# ============================================================================
set -Eeuo pipefail

KEEP_RELEASES="${KEEP_RELEASES:-5}"
HEALTH_RETRIES="${HEALTH_RETRIES:-15}"
HEALTH_INTERVAL="${HEALTH_INTERVAL:-1}"

usage() {
  sed -n '11,20p' "$0" | sed 's/^# \{0,1\}//'
}

log() {
  local line
  line="$(date '+%Y-%m-%d %H:%M:%S') [$ENV] $*"
  printf '%s\n' "$line"
  [ -w "$ROOT/deploy.log" ] && printf '%s\n' "$line" >>"$ROOT/deploy.log"
  return 0
}

die() { log "ERROR: $*"; exit 1; }

[ $# -ge 2 ] || { usage; exit 2; }
ENV="$1"; ACTION="$2"; shift 2

case "$ENV" in
  prod)
    ROOT="/var/www/veyra/prod"
    HOST="cursortrial.top"
    OWNER="deploy-prod"
    ;;
  staging)
    ROOT="/var/www/veyra/staging"
    HOST="test.cursortrial.top"
    OWNER="deploy-staging"
    ;;
  *)
    echo "未知环境: $ENV（只接受 prod | staging）" >&2
    exit 2
    ;;
esac

RELEASES="$ROOT/releases"
CURRENT="$ROOT/current"

[ -d "$RELEASES" ] || die "发布目录不存在: $RELEASES"

# 权限自检：prod 只能由 deploy-prod 发布，staging 只能由 deploy-staging 发布。
# root 允许（人工救火），其余身份一律拒绝，避免跨环境污染。
RUN_AS="$(id -un)"
if [ "$RUN_AS" != "$OWNER" ] && [ "$RUN_AS" != "root" ]; then
  die "当前用户 $RUN_AS 无权发布 $ENV（应为 $OWNER）"
fi

# --- 健康检查（不走公网 DNS，用 --resolve 直连本机回环） ---------------------
probe() { # probe <path> → 200 则返回 0
  local code
  code="$(curl -k -s -o /dev/null -w '%{http_code}' \
            --resolve "$HOST:443:127.0.0.1" --max-time 5 \
            "https://$HOST$1" 2>/dev/null || true)"
  [ "$code" = "200" ]
}

health_all() { # health_all <release-dir>
  local dir="$1" i asset

  for i in $(seq 1 "$HEALTH_RETRIES"); do
    probe "/" && break
    [ "$i" -eq "$HEALTH_RETRIES" ] && { log "健康检查失败: / 未在 ${HEALTH_RETRIES}s 内返回 200"; return 1; }
    sleep "$HEALTH_INTERVAL"
  done

  asset="$(grep -o '/assets/[^"]*\.js' "$dir/index.html" 2>/dev/null | head -1 || true)"
  if [ -z "$asset" ]; then
    log "健康检查失败: index.html 中找不到 /assets/*.js 引用"; return 1
  fi
  probe "$asset" || { log "健康检查失败: 主 JS 资源 $asset 非 200"; return 1; }

  # SPA fallback 的真正考验：深层路由必须由 index.html 兜住
  probe "/themes/flat-glass/components" || { log "健康检查失败: 嵌套路由 /themes/flat-glass/components 非 200"; return 1; }
  probe "/explore" || { log "健康检查失败: /explore 非 200"; return 1; }

  return 0
}

# --- 原子切换符号链接 -------------------------------------------------------
flip() { # flip <abs-release-dir>
  ln -sfn "$1" "$ROOT/.current.next"
  mv -Tf "$ROOT/.current.next" "$CURRENT"
}

current_target() { readlink -f "$CURRENT" 2>/dev/null || true; }

# --- 清理 -------------------------------------------------------------------
prune() {
  local keep target
  target="$(current_target)"

  # 历史版本：按修改时间保留最新的 KEEP_RELEASES 个，当前版本永不删除
  while IFS= read -r dir; do
    [ -n "$dir" ] || continue
    [ "$dir" = "$target" ] && continue
    log "清理旧版本: $(basename "$dir")"
    rm -rf "$dir"
  done < <(find "$RELEASES" -mindepth 1 -maxdepth 1 -type d \
             ! -name '.incoming-*' ! -name '.trash-*' -printf '%T@ %p\n' 2>/dev/null \
           | sort -rn | awk -v k="$KEEP_RELEASES" 'NR>k {sub(/^[^ ]+ /, ""); print}')

  # 半途失败的暂存目录 / 待删目录
  find "$RELEASES" -mindepth 1 -maxdepth 1 -type d -name '.incoming-*' -mtime +1 -exec rm -rf {} + 2>/dev/null || true
  find "$RELEASES" -mindepth 1 -maxdepth 1 -type d -name '.trash-*' -exec rm -rf {} + 2>/dev/null || true
}

# --- 子命令 -----------------------------------------------------------------
do_promote() {
  local sha="$1" stage target prev
  stage="$RELEASES/.incoming-$sha"
  target="$RELEASES/$sha"

  [ -n "$sha" ] || die "缺少 release sha"
  [ -d "$stage" ] || die "暂存目录不存在: $stage（CI 是否已完成 rsync？）"
  [ -s "$stage/index.html" ] || die "$stage/index.html 缺失或为空"
  [ -d "$stage/assets" ] || die "$stage/assets 目录缺失"

  prev="$(current_target)"

  if [ -d "$target" ]; then
    log "目标版本已存在，先移出: $sha"
    mv "$target" "$RELEASES/.trash-$sha-$(date +%s)"
  fi
  mv "$stage" "$target"
  log "产物就位: $target"

  flip "$target"
  log "已切换 current -> releases/$sha（原版本: ${prev:-none}）"

  if health_all "$target"; then
    log "健康检查通过，发布成功: $sha（${HOST}）"
    prune
    exit 0
  fi

  if [ -n "$prev" ] && [ -d "$prev" ]; then
    flip "$prev"
    log "已自动回滚到 $(basename "$prev")"
  else
    log "无可用历史版本，current 保持不动"
  fi
  exit 1
}

do_rollback() {
  local wanted="${1:-}" target prev
  prev="$(current_target)"

  if [ -n "$wanted" ]; then
    target="$RELEASES/$wanted"
  else
    target="$(find "$RELEASES" -mindepth 1 -maxdepth 1 -type d \
                ! -name '.incoming-*' ! -name '.trash-*' ! -path "$prev" -printf '%T@ %p\n' 2>/dev/null \
              | sort -rn | head -1 | sed 's/^[^ ]* //')"
  fi

  [ -n "$target" ] && [ -d "$target" ] || die "找不到可回滚的版本（当前: ${prev:-none}）"
  [ -s "$target/index.html" ] || die "$target 不完整，拒绝切换"

  log "回滚: $(basename "${prev:-none}") -> $(basename "$target")"
  flip "$target"

  if health_all "$target"; then
    log "回滚成功: $(basename "$target")"
    exit 0
  fi

  if [ -n "$prev" ] && [ -d "$prev" ]; then
    flip "$prev"
    log "回滚后健康检查失败，已退回 $(basename "$prev")"
  fi
  exit 1
}

do_status() {
  local target
  target="$(current_target)"
  log "当前版本: ${target:-none}"
  if [ -d "$CURRENT" ]; then
    log "文件数: $(find "$CURRENT/" -type f | wc -l)，体积: $(du -sh "$CURRENT/" | cut -f1)"
  fi
  log "历史版本（保留 $KEEP_RELEASES 个）:"
  find "$RELEASES" -mindepth 1 -maxdepth 1 -type d ! -name '.incoming-*' ! -name '.trash-*' \
    -printf '%TY-%Tm-%Td %TH:%TM  %10s  %f\n' 2>/dev/null | sort -r | sed 's/^/    /'
  local pending
  pending="$(find "$RELEASES" -mindepth 1 -maxdepth 1 -type d -name '.incoming-*' 2>/dev/null || true)"
  [ -n "$pending" ] && { log "待发布暂存:"; printf '%s\n' "$pending" | sed 's/^/    /'; }
  return 0
}

do_verify() {
  local target
  target="$(current_target)"
  [ -n "$target" ] && [ -d "$target" ] || die "current 未指向有效版本"
  health_all "$target" && { log "健康检查通过: $(basename "$target")"; exit 0; }
  exit 1
}

case "$ACTION" in
  rollback) do_rollback "$@" ;;
  status)   do_status ;;
  verify)   do_verify ;;
  *)        do_promote "$ACTION" ;;
esac
