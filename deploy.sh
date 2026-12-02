#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

command -v gh >/dev/null || { echo '请先安装 GitHub CLI 并执行 gh auth login。' >&2; exit 1; }
repo=$(gh repo view --json nameWithOwner --jq .nameWithOwner)
source=$(gh api "repos/$repo/pages" --jq .build_type)

if [[ "$source" != workflow ]]; then
  gh api --method PUT "repos/$repo/pages" -f build_type=workflow
  echo "已切换 $repo 的 Pages 来源为 GitHub Actions。"
fi

gh api "repos/$repo/pages" --jq '{url: .html_url, build_type, status}'
echo '推送到 main 或在 Actions 页面运行 Deploy course to GitHub Pages 后可查看部署结果。'
