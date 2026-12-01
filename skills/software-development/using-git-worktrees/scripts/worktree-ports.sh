# worktree-ports.sh — source only. worktree-dev.sh and copy-env-local.sh both
# call derive_worktree_ports, so a worktree gets one identity and port set,
# stable per worktree path and aligned with the fleet port contract.

derive_worktree_ports() { # derive_worktree_ports <worktree-path>; exports WORKTREE_*
  local worktree_path hash offset
  worktree_path="$(cd "$1" && pwd -P)" || return 1
  hash="$(printf '%s' "$worktree_path" | cksum | awk '{ print $1 }')"
  offset=$((hash % 1400))
  # Avoid well-known macOS/fleet ports by remapping to spare slots no path hashes to:
  # - 940 -> 1400: Convex site 8081 (Andy iOS Metro)
  # - 400 -> 1404: Convex cloud 7000 (macOS AirPlay Receiver)
  # - 897..900 -> 1405..1408: app ports +0..+3 hitting 5000 (macOS AirPlay Receiver)
  case "$offset" in
    940) offset=1400 ;;
    400) offset=1404 ;;
    897) offset=1405 ;;
    898) offset=1406 ;;
    899) offset=1407 ;;
    900) offset=1408 ;;
  esac
  export WORKTREE_ID="${worktree_path##*/}"
  export WORKTREE_APP_PORT=$((4100 + offset))
  export WORKTREE_CONVEX_CLOUD_PORT=$((6200 + offset * 2))
  export WORKTREE_CONVEX_SITE_PORT=$((WORKTREE_CONVEX_CLOUD_PORT + 1))
}
