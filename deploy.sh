#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
command -v gh >/dev/null || { echo '请先安装 GitHub CLI（macOS: brew install gh）并执行 gh auth login。' >&2; exit 1; }
command -v git >/dev/null || { echo '需要 Git。' >&2; exit 1; }
gh auth status -h github.com
owner=$(gh api --hostname github.com user --jq .login)
repo=frontend-performance-lab
full="$owner/$repo"
if gh repo view "$full" >/dev/null 2>&1; then
  echo "$full 已存在，停止以避免覆盖。请使用该仓库已有的发布流程。" >&2
  exit 1
fi
if [[ -e .git ]]; then echo '目录已有 Git 仓库，请在新的解压目录运行，避免覆盖。' >&2; exit 1; fi
printf '即将创建公开仓库 %s 并发布教学网站。\n' "$full"
read -r -p '确认发布公开仓库？ [y/N] ' confirm
[[ "$confirm" == y || "$confirm" == Y ]] || exit 0
gh auth setup-git -h github.com
git init -b main
git add index.html style.css classroom.css vendor/gsap-3.15.1.min.js course.js app.js components lessons README.md .nojekyll deploy.sh check.sh
git commit -m 'Initial interactive frontend performance course'
gh repo create "$full" --public --source=. --remote=origin --push --description 'Interactive frontend performance and release safety course'
printf '%s\n' '{"build_type":"legacy","source":{"branch":"main","path":"/"}}' | gh api --hostname github.com --method POST "repos/$full/pages" --input - --jq '{url: .html_url, status: .status}' || {
  echo "仓库已创建，但自动开启 Pages 失败。请打开 https://github.com/$full/settings/pages 并选择 main / (root)。" >&2
  exit 1
}
echo "仓库: https://github.com/$full"
echo 'Pages 构建状态（以 GitHub 返回为准）:'
gh api --hostname github.com "repos/$full/pages" --jq '{url:.html_url,status:.status}'
