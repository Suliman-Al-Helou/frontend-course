#!/usr/bin/env sh
set -eu

echo "pwd: $(pwd)"
echo "branch: $(git rev-parse --abbrev-ref HEAD)"
git fetch origin --quiet
git status -sb

# 1) DB_HOST Guard (prevent accidental Neon/remote runs)
if [ -f "../backendCourse/.env" ]; then
  db_host=$(grep -E '^DB_HOST=' ../backendCourse/.env | head -n1 | cut -d= -f2- | tr -d '\r"'\''')
  case "$db_host" in
    127.0.0.1|localhost|"") ;;
    *)
      echo "❌ [preflight] ../backendCourse/.env DB_HOST='$db_host' is NOT local. Use --env=testing (127.0.0.1)."
      exit 1
      ;;
  esac
fi

# 2) Backend api.json existence & freshness check
backend_dir="../backendCourse"
api_json="$backend_dir/public/api.json"
if [ ! -f "$api_json" ]; then
  echo "❌ [preflight] Missing $api_json."
  exit 1
fi

if [ -e "$backend_dir/.git" ]; then
  git -C "$backend_dir" fetch origin --quiet || true
  behind=$(git -C "$backend_dir" rev-list --count HEAD..origin/main -- public/api.json 2>/dev/null || echo "0")
  if [ "$behind" -gt 0 ]; then
    echo "❌ [preflight] $api_json is behind backend origin/main by $behind commit(s). Sync backend first."
    exit 1
  fi
fi

echo "✅ [preflight] All local preflight checks passed."
