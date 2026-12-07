#!/usr/bin/env bash
set -euo pipefail

SOURCE_BRANCH="${SOURCE_BRANCH:-main}"
BASE_BRANCH="${BASE_BRANCH:-next}"
SYNC_BRANCH="${SYNC_BRANCH:-sync/main-into-next}"
REMOTE="${REMOTE:-origin}"

summary() {
  if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
    printf '%s\n' "$1" >> "$GITHUB_STEP_SUMMARY"
  fi
}

only_version_conflicts() {
  awk '
    /^<<<<<<< / { inside = 1; next }
    /^>>>>>>> / { inside = 0; next }
    /^=======$/ && inside { next }
    inside && $0 !~ /^[[:space:]]*"version":/ { unexpected = 1 }
    END { exit unexpected }
  ' "$1"
}

keep_both_sides() {
  awk '
    /^<<<<<<< / { next }
    /^>>>>>>> / { next }
    /^=======$/ { if (previous != "") print ""; previous = ""; next }
    { print; previous = $0 }
  ' "$1" > "$1.resolved"
  mv "$1.resolved" "$1"
}

keep_our_side() {
  local base ours theirs status=0
  base="$(mktemp)" ours="$(mktemp)" theirs="$(mktemp)"
  git show ":1:$1" > "$base" && git show ":2:$1" > "$ours" && git show ":3:$1" > "$theirs" \
    && git merge-file --ours -p "$ours" "$base" "$theirs" > "$1" || status=1
  rm -f "$base" "$ours" "$theirs"
  return "$status"
}

resolve_known_conflicts() {
  local conflicts="$1" file regenerate_lockfile=false

  while IFS= read -r file; do
    if [[ "$file" =~ ^packages/[^/]+/package\.json$ ]]; then
      only_version_conflicts "$file" || return 1
      keep_our_side "$file" || return 1
    elif [[ "$file" =~ ^packages/[^/]+/CHANGELOG\.md$ ]]; then
      keep_both_sides "$file"
    elif [ "$file" = "pnpm-lock.yaml" ]; then
      git checkout --ours -- "$file"
      regenerate_lockfile=true
    else
      return 1
    fi
  done <<< "$conflicts"

  if [ "$regenerate_lockfile" = true ]; then
    pnpm install --lockfile-only || return 1
  fi

  while IFS= read -r file; do
    if grep -qE '^(<<<<<<<|>>>>>>>) ' "$file"; then
      return 1
    fi
    git add -- "$file"
  done <<< "$conflicts"

  git commit --quiet --no-edit
}

if [ "$(git rev-parse --is-shallow-repository)" = "true" ]; then
  git fetch --quiet --unshallow "$REMOTE"
fi

git fetch --quiet "$REMOTE" \
  "+refs/heads/$SOURCE_BRANCH:refs/remotes/$REMOTE/$SOURCE_BRANCH" \
  "+refs/heads/$BASE_BRANCH:refs/remotes/$REMOTE/$BASE_BRANCH"

if git merge-base --is-ancestor "$REMOTE/$SOURCE_BRANCH" "$REMOTE/$BASE_BRANCH"; then
  echo "$BASE_BRANCH already contains $SOURCE_BRANCH. Nothing to sync."
  summary "$BASE_BRANCH already contains $SOURCE_BRANCH. Nothing to sync."
  exit 0
fi

open_pr="$(gh pr list --base "$BASE_BRANCH" --head "$SYNC_BRANCH" --state open --json number --jq '.[0].number // empty')"
if [ -n "$open_pr" ]; then
  echo "Sync PR #$open_pr is already open. Nothing to do."
  summary "Sync PR #$open_pr is already open. Nothing to do."
  exit 0
fi

commit_count="$(git rev-list --count "$REMOTE/$BASE_BRANCH..$REMOTE/$SOURCE_BRANCH")"

git checkout --quiet -B "$SYNC_BRANCH" "$REMOTE/$BASE_BRANCH"

auto_resolved=""

if ! merge_output="$(git merge --no-ff --no-edit -m "chore: merge $SOURCE_BRANCH into $BASE_BRANCH" "$REMOTE/$SOURCE_BRANCH" 2>&1)"; then
  conflicts="$(git diff --name-only --diff-filter=U)"

  if [ -n "$conflicts" ] && resolve_known_conflicts "$conflicts"; then
    auto_resolved="$conflicts"
  else
    git merge --abort 2>/dev/null || true

    if [ -z "$conflicts" ]; then
      message="Merging $SOURCE_BRANCH into $BASE_BRANCH failed, and not because of conflicts:

$merge_output"
    else
      message="Merging $SOURCE_BRANCH into $BASE_BRANCH has conflicts that could not be resolved automatically:

$(printf '%s\n' "$conflicts" | sed 's/^/- /')

Only version-only conflicts in package.json, CHANGELOG.md conflicts and pnpm-lock.yaml are resolved automatically. Resolve them locally, then push the branch and open the PR:

    git fetch $REMOTE && git checkout -B $SYNC_BRANCH $REMOTE/$BASE_BRANCH
    git merge --no-ff $REMOTE/$SOURCE_BRANCH
    git push $REMOTE $SYNC_BRANCH

Keep $BASE_BRANCH's package versions and take $SOURCE_BRANCH's changelog entries. Merge the PR with a merge commit."
    fi

    echo "$message" >&2
    summary "$message"
    exit 1
  fi
fi

git push --force "$REMOTE" "$SYNC_BRANCH"

body="Merges $commit_count commit(s) from \`$SOURCE_BRANCH\` into \`$BASE_BRANCH\`.

**Merge with a merge commit. Do not squash or rebase**: that discards the shared history this flow depends on.

Opened by the Sync main into next workflow."

if [ -n "$auto_resolved" ]; then
  body="$body

Conflicts in these files were resolved automatically (kept \`$BASE_BRANCH\`'s package versions, kept both sets of changelog entries, regenerated the lockfile):

$(printf '%s\n' "$auto_resolved" | sed 's/^/- /')

Review them before merging."
fi

pr_url="$(gh pr create --base "$BASE_BRANCH" --head "$SYNC_BRANCH" --title "chore: merge $SOURCE_BRANCH into $BASE_BRANCH" --body "$body")"
echo "Opened $pr_url"
summary "Opened $pr_url"
