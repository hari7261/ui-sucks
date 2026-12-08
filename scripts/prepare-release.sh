#!/usr/bin/env bash
set -euo pipefail

# Build the proposal from the exact main commit validated by this workflow.
branch="changeset-release/${GITHUB_REF_NAME}"
previous=$(git ls-remote --heads origin "refs/heads/$branch" | cut -f1)
pnpm version-packages
git add -u
git diff --cached --quiet && { echo "Changesets produced no version changes" >&2; exit 1; }
git -c user.name='github-actions[bot]' -c user.email='41898282+github-actions[bot]@users.noreply.github.com' commit -m 'chore: release packages'
git push --force-with-lease="refs/heads/$branch:$previous" origin "HEAD:refs/heads/$branch"

existing=$(gh pr list --base "$GITHUB_REF_NAME" --head "$branch" --state open --json url --jq '.[0].url')
if [[ -n "$existing" ]]; then
  echo "Updated release proposal: $existing" >> "$GITHUB_STEP_SUMMARY"
elif result=$(gh pr create --base "$GITHUB_REF_NAME" --head "$branch" --title 'chore: release packages' --body 'Review the version changes before merging to publish.' 2>&1); then
  echo "Created release proposal: $result" >> "$GITHUB_STEP_SUMMARY"
elif [[ "$result" == *'GitHub Actions is not permitted to create or approve pull requests'* ]]; then
  echo "The repository requires a maintainer to open the release PR. [Review the prepared version changes]($GITHUB_SERVER_URL/$GITHUB_REPOSITORY/compare/$GITHUB_REF_NAME...$branch?expand=1)." >> "$GITHUB_STEP_SUMMARY"
else
  echo "$result" >&2
  exit 1
fi
