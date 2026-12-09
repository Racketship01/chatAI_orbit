#!/usr/bin/env bash
#
# lint-autofix.sh — detect ESLint issues, auto-fix only safe/fixable ones, and
# report what still needs a human.
#
# Safety by design:
#   * never commits, pushes, rebases, amends, or discards changes
#   * never disables a rule
#   * never writes outside the repository (reports go to a temp dir, removed on exit)
#   * `--check` is the default and never modifies files
#
# Usage: ./scripts/lint-autofix.sh [options]   (see --help)
# Docs:  scripts/README.md

set -Eeuo pipefail

# ---------------------------------------------------------------------------
# Run from the repository root, regardless of the caller's current directory.
# ---------------------------------------------------------------------------
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"

# ---------------------------------------------------------------------------
# Output helpers — colors only when stdout is a terminal.
# ---------------------------------------------------------------------------
if [ -t 1 ]; then
  C_RESET=$'\033[0m'; C_INFO=$'\033[36m'; C_WARN=$'\033[33m'
  C_ERR=$'\033[31m'; C_OK=$'\033[32m'; C_BOLD=$'\033[1m'
else
  C_RESET=''; C_INFO=''; C_WARN=''; C_ERR=''; C_OK=''; C_BOLD=''
fi

info()  { printf '%s[INFO]%s %s\n'    "$C_INFO" "$C_RESET" "$*"; }
warn()  { printf '%s[WARN]%s %s\n'    "$C_WARN" "$C_RESET" "$*" >&2; }
error() { printf '%s[ERROR]%s %s\n'   "$C_ERR"  "$C_RESET" "$*" >&2; }
okmsg() { printf '%s[SUCCESS]%s %s\n' "$C_OK"   "$C_RESET" "$*"; }

# Optional Node runtime, used only to pretty-print the JSON report. The script
# works without it: it falls back to ESLint's own stylish formatter.
NODE_BIN=""
for candidate in node node.exe nodejs; do
  if command -v "$candidate" >/dev/null 2>&1; then NODE_BIN="$candidate"; break; fi
done

# ---------------------------------------------------------------------------
# Temp workspace, cleaned up on every exit path.
# ---------------------------------------------------------------------------
TMP_DIR="$(mktemp -d)"
JSON_REPORT="$TMP_DIR/eslint.json"
TXT_REPORT="$TMP_DIR/eslint.txt"
ERR_LOG="$TMP_DIR/eslint.err"
RENDER_JS="$TMP_DIR/render.mjs"
BEFORE_DIFF="$TMP_DIR/changed-before.txt"
AFTER_DIFF="$TMP_DIR/changed-after.txt"
ESLINT_CHANGED="$TMP_DIR/eslint-changed.txt"
STAGED_LIST="$TMP_DIR/staged.txt"

cleanup() {
  local rc=$?
  trap - EXIT
  if [ -n "${TMP_DIR:-}" ] && [ -d "$TMP_DIR" ]; then rm -rf "$TMP_DIR"; fi
  exit "$rc"
}
trap cleanup EXIT

# ---------------------------------------------------------------------------
# Usage
# ---------------------------------------------------------------------------
usage() {
  cat <<'HELP_TEXT'
lint-autofix.sh — safely detect, auto-fix, and report ESLint issues.

USAGE
  ./scripts/lint-autofix.sh [options]

OPTIONS
  --check              Lint without modifying files. This is the default.
  --fix                Apply ESLint's automatic fixes, then verify the result.
  --dry-run            Use ESLint's --fix-dry-run to list what is fixable
                       without writing any change.
  --staged             Lint only Git-staged files (added/copied/modified/renamed).
  --all                Lint the whole project (default scope).
  --max-warnings=N     Fail when warnings exceed N (forwarded to ESLint).
  --restage            With --staged --fix, re-stage only the files ESLint modified
                       and that were already staged. Off by default.
  --report PATH        Copy the human-readable report to PATH (JSON is kept in temp).
  -h, --help           Show this help.

EXIT CODES
  0  Lint passed.
  1  Lint completed but errors, or too many warnings, remain.
  2  ESLint could not run (configuration, plugin, or parser problem).

EXAMPLES
  ./scripts/lint-autofix.sh --check
  ./scripts/lint-autofix.sh --staged
  ./scripts/lint-autofix.sh --fix
  ./scripts/lint-autofix.sh --staged --fix
  ./scripts/lint-autofix.sh --staged --fix --restage
  ./scripts/lint-autofix.sh --check --max-warnings=0
HELP_TEXT
}

# ---------------------------------------------------------------------------
# Defaults / option parsing (default mode is check — never fix).
# ---------------------------------------------------------------------------
MODE="check"           # check | fix | dryrun
SCOPE="all"            # all | staged
MAX_WARNINGS=""
RESTAGE=0
REPORT_PATH=""

die_usage() {
  error "$1"
  printf '\n' >&2
  usage >&2
  exit 2
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --check)     MODE="check" ;;
    --fix)       MODE="fix" ;;
    --dry-run)   MODE="dryrun" ;;
    --staged)    SCOPE="staged" ;;
    --all)       SCOPE="all" ;;
    --restage)   RESTAGE=1 ;;
    --max-warnings=*) MAX_WARNINGS="${1#*=}" ;;
    --max-warnings)
      shift
      [ "$#" -gt 0 ] || die_usage "--max-warnings requires a value."
      MAX_WARNINGS="$1"
      ;;
    --report=*)  REPORT_PATH="${1#*=}" ;;
    --report)
      shift
      [ "$#" -gt 0 ] || die_usage "--report requires a path."
      REPORT_PATH="$1"
      ;;
    -h|--help)   usage; exit 0 ;;
    *)           die_usage "Unknown option: $1" ;;
  esac
  shift
done

case "$MAX_WARNINGS" in
  ""|*[!0-9]*) [ -z "$MAX_WARNINGS" ] || die_usage "--max-warnings must be a non-negative integer." ;;
esac

if [ "$RESTAGE" -eq 1 ] && { [ "$SCOPE" != "staged" ] || [ "$MODE" != "fix" ]; }; then
  warn "--restage only applies to '--staged --fix'; ignoring it."
  RESTAGE=0
fi

# ---------------------------------------------------------------------------
# Detect the package manager from the lockfile.
# ---------------------------------------------------------------------------
detect_pm() {
  if [ -f pnpm-lock.yaml ]; then
    PM="pnpm"
  elif [ -f package-lock.json ]; then
    PM="npm"
  elif [ -f yarn.lock ]; then
    PM="yarn"
  else
    error "No supported package manager detected (looked for pnpm-lock.yaml, package-lock.json, yarn.lock)."
    exit 2
  fi
}

# ---------------------------------------------------------------------------
# Resolve the ESLint command: always the project-local install, never global.
# LINT_CMD may override it (space-separated), e.g. LINT_CMD="pnpm exec eslint".
# ---------------------------------------------------------------------------
resolve_eslint() {
  if [ -n "${LINT_CMD:-}" ]; then
    # shellcheck disable=SC2206
    ESLINT=(${LINT_CMD})
  else
    case "$PM" in
      pnpm) ESLINT=(pnpm exec eslint) ;;
      npm)  ESLINT=(npx --no-install eslint) ;;
      yarn) ESLINT=(yarn eslint) ;;
    esac
  fi

  if ! "${ESLINT[@]}" --version >/dev/null 2>&1; then
    error "ESLint is not runnable through '${ESLINT[*]}'. Run '$PM install' first."
    exit 2
  fi
}

is_git_repo() { git rev-parse --is-inside-work-tree >/dev/null 2>&1; }

# ---------------------------------------------------------------------------
# Build the target list.
#   SCOPE=all    -> no positional arguments; ESLint's own defaults + config
#                   ignores apply (never hard-code a directory).
#   SCOPE=staged -> the staged files ESLint can process, as a safe array.
# ---------------------------------------------------------------------------
TARGETS=()

collect_staged_targets() {
  is_git_repo || { error "'--staged' requires a Git repository."; exit 2; }

  local staged file
  mapfile -t staged < <(git diff --cached --name-only --diff-filter=ACMR)

  for file in ${staged[@]+"${staged[@]}"}; do
    [ -n "$file" ] || continue
    [ -f "$file" ] || continue          # defensive: skip anything already gone
    case "$file" in
      *.js|*.mjs|*.cjs|*.jsx|*.ts|*.mts|*.cts|*.tsx|*.vue) TARGETS+=("$file") ;;
      *) : ;;
    esac
  done
}

# ---------------------------------------------------------------------------
# Counts derived from the JSON report (no Node.js required).
# ---------------------------------------------------------------------------
C_ERRORS=0; C_WARNINGS=0; C_FIXABLE=0

count_from_json() {
  [ -f "$JSON_REPORT" ] || return 0
  # grep exits 1 on no match; `|| true` keeps `set -e`/`pipefail` from ending the run.
  C_ERRORS=$(grep -oE '"severity": *2' "$JSON_REPORT" | wc -l | tr -d ' ' || true)
  C_WARNINGS=$(grep -oE '"severity": *1' "$JSON_REPORT" | wc -l | tr -d ' ' || true)
  C_FIXABLE=$(grep -oE '"fix": *\{' "$JSON_REPORT" | wc -l | tr -d ' ' || true)
  C_ERRORS=${C_ERRORS:-0}; C_WARNINGS=${C_WARNINGS:-0}; C_FIXABLE=${C_FIXABLE:-0}
}

# ---------------------------------------------------------------------------
# Render the JSON report as readable text; fall back to a stylish pass.
# ---------------------------------------------------------------------------
write_renderer() {
  cat > "$RENDER_JS" <<'NODE'
import { readFileSync } from 'node:fs'
let results
try {
  results = JSON.parse(readFileSync(process.argv[2], 'utf8'))
} catch {
  process.exit(3)
}
const out = []
for (const r of results) {
  if (!r.messages || r.messages.length === 0) continue
  out.push(r.filePath)
  for (const m of r.messages) {
    const sev = m.severity === 2 ? 'error' : 'warning'
    const rule = m.ruleId || 'fatal'
    const fix = m.fix ? ' [fixable]' : ''
    out.push(`  ${m.line}:${m.column}  ${sev}  ${m.message}  (${rule})${fix}`)
  }
}
process.stdout.write(out.join('\n') + (out.length ? '\n' : ''))
NODE
}

render_human_report() {
  if [ -n "$NODE_BIN" ]; then
    write_renderer
    if "$NODE_BIN" "$RENDER_JS" "$JSON_REPORT" > "$TXT_REPORT" 2>/dev/null; then
      cat "$TXT_REPORT"
      return 0
    fi
  fi
  # Fallback: a second pass with the default (stylish) formatter.
  "${ESLINT[@]}" ${TARGETS[@]+"${TARGETS[@]}"} > "$TXT_REPORT" 2>&1 || true
  cat "$TXT_REPORT"
}

# ---------------------------------------------------------------------------
# Normalize a path from ESLint's JSON into a repo-relative POSIX path so it can
# be compared with `git diff --name-only` output. ESLint may report Windows
# separators (`C:\\repo\\app\\x.ts`) even when this script runs under WSL or Git
# Bash, where the repo root looks like `/mnt/c/repo`.
# ---------------------------------------------------------------------------
normalize_report_path() {
  local p base
  # JSON escapes Windows separators as '\\'; turn either form into '/'.
  p="$(printf '%s' "$1" | sed -e 's|\\\\|/|g' -e 's|\\|/|g')"
  case "$p" in
    "$PROJECT_ROOT"/*) p="${p#"$PROJECT_ROOT"/}" ;;
    *)
      base="$(basename "$PROJECT_ROOT")"
      case "$p" in
        */"$base"/*) p="${p#*/"$base"/}" ;;
      esac
      ;;
  esac
  printf '%s\n' "$p"
}

# ---------------------------------------------------------------------------
# Which files did ESLint actually rewrite? ESLint's own JSON carries an
# `output` key only for files it changed, which also covers untracked files that
# `git diff` cannot see. Parsed with POSIX tools so no Node runtime is required.
# `git diff` remains the fallback when the JSON report is unusable.
# ---------------------------------------------------------------------------
changed_files_from_json() {
  [ -s "$JSON_REPORT" ] || return 0
  sed 's/},{"filePath"/}\n{"filePath"/g' "$JSON_REPORT" |
    while IFS= read -r record; do
      case "$record" in
        *'"output":'*)
          local raw="${record#*\"filePath\":\"}"
          raw="${raw%%\"*}"
          normalize_report_path "$raw"
          ;;
      esac
    done
}

collect_changed_files() {
  : > "$ESLINT_CHANGED"
  changed_files_from_json > "$ESLINT_CHANGED" 2>/dev/null || true

  # Fallback for environments where the JSON report could not be parsed.
  if [ ! -s "$ESLINT_CHANGED" ] && is_git_repo; then
    git diff --name-only 2>/dev/null | sort > "$AFTER_DIFF" || true
    comm -13 "$BEFORE_DIFF" "$AFTER_DIFF" > "$ESLINT_CHANGED" 2>/dev/null || true
  fi

  CHANGED_COUNT=$(wc -l < "$ESLINT_CHANGED" | tr -d ' ' || true)
  CHANGED_COUNT=${CHANGED_COUNT:-0}
}

# ---------------------------------------------------------------------------
# One ESLint run producing the JSON report. Returns ESLint's exit code.
# ---------------------------------------------------------------------------
run_json() {
  local extra="$1" rc=0
  # shellcheck disable=SC2086
  "${ESLINT[@]}" ${TARGETS[@]+"${TARGETS[@]}"} $extra --format json \
    > "$JSON_REPORT" 2> "$ERR_LOG" || rc=$?
  return "$rc"
}

# ---------------------------------------------------------------------------
# Category summary + recommended action.
# ---------------------------------------------------------------------------
print_classification() {
  local rc="$1" manual threshold
  manual=$(( C_ERRORS + C_WARNINGS - C_FIXABLE )); [ "$manual" -lt 0 ] && manual=0
  threshold="no"
  if [ -n "$MAX_WARNINGS" ] && [ "$C_WARNINGS" -gt "$MAX_WARNINGS" ]; then threshold="yes"; fi

  printf '\n%s== Remaining issues by category ==%s\n' "$C_BOLD" "$C_RESET"
  printf '  %-28s %s\n' "Auto-fixable"            "$C_FIXABLE  (run --fix to apply)"
  printf '  %-28s %s\n' "Manual fix required"     "$manual  (developer must change code)"
  printf '  %-28s %s\n' "Configuration error"     "$( [ "$rc" -eq 2 ] && echo 'yes — fix ESLint config/plugins/parser' || echo no )"
  printf '  %-28s %s\n' "Warning threshold exceeded" "$threshold"
  printf '\n'
}

# ---------------------------------------------------------------------------
# Write the human-readable report to a user-chosen path (opt-in only).
# ---------------------------------------------------------------------------
persist_report() {
  [ -n "$REPORT_PATH" ] || return 0
  local dir
  dir="$(dirname "$REPORT_PATH")"
  if [ ! -d "$dir" ]; then
    error "Report directory does not exist: $dir"
    return 0   # non-fatal: the run's exit code still reflects the lint result
  fi
  # The text report is only rendered when issues were found; a clean run has none.
  [ -s "$TXT_REPORT" ] || printf 'No ESLint issues found.\n' > "$TXT_REPORT"
  if ! cp "$TXT_REPORT" "$REPORT_PATH" 2>/dev/null; then
    warn "Could not write the report to $REPORT_PATH"
    return 0   # non-fatal: never let reporting change the lint exit code
  fi
  info "Human-readable report written to $REPORT_PATH"
}

# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
detect_pm
resolve_eslint

if [ "$SCOPE" = "staged" ]; then
  collect_staged_targets
  if [ "${#TARGETS[@]}" -eq 0 ]; then
    okmsg "No staged files to lint."
    exit 0
  fi
fi

EXTRA=""
[ -n "$MAX_WARNINGS" ] && EXTRA="--max-warnings=$MAX_WARNINGS"

info "Package manager : $PM"
info "ESLint          : ${ESLINT[*]} ($("${ESLINT[@]}" --version))"
info "Mode            : $MODE"
info "Scope           : $SCOPE${TARGETS:+ (${#TARGETS[@]} file(s))}"

RC=0
CHANGED_COUNT=0

case "$MODE" in
  check)
    info "Running ESLint in check mode — no files will be modified."
    RC=0; run_json "$EXTRA" || RC=$?
    count_from_json
    if [ "$C_ERRORS" -gt 0 ] || [ "$C_WARNINGS" -gt 0 ]; then
      printf '\n%s== Remaining issues ==%s\n' "$C_BOLD" "$C_RESET"
      render_human_report
    fi
    print_classification "$RC"
    ;;

  dryrun)
    # Pass 1 (plain): keeps auto-fixable problems in the report, so they can be counted.
    # Pass 2 (--fix-dry-run): shows what would remain, without writing anything.
    info "Running a check pass first so auto-fixable issues stay visible (nothing is written)."
    RC=0; run_json "$EXTRA" || RC=$?
    count_from_json
    PRE_ERRORS=$C_ERRORS; PRE_WARNINGS=$C_WARNINGS; PRE_FIXABLE=$C_FIXABLE
    if [ "$PRE_ERRORS" -gt 0 ] || [ "$PRE_WARNINGS" -gt 0 ]; then
      printf '\n%s== Current issues ==%s\n' "$C_BOLD" "$C_RESET"
      render_human_report
    fi

    info "Previewing the result with ESLint --fix-dry-run..."
    run_json "$EXTRA --fix-dry-run" || true
    count_from_json
    POST_ERRORS=$C_ERRORS; POST_WARNINGS=$C_WARNINGS

    printf '\n%s== Dry-run preview (no files written) ==%s\n' "$C_BOLD" "$C_RESET"
    printf '  %-28s %s\n' "Errors now"           "$PRE_ERRORS"
    printf '  %-28s %s\n' "Warnings now"         "$PRE_WARNINGS"
    printf '  %-28s %s\n' "Auto-fixable"         "$PRE_FIXABLE"
    printf '  %-28s %s\n' "Errors after --fix"   "$POST_ERRORS"
    printf '  %-28s %s\n' "Warnings after --fix" "$POST_WARNINGS"
    printf '  Some fixes only apply after multiple ESLint passes; re-run --fix to converge.\n'

    C_ERRORS=$PRE_ERRORS; C_WARNINGS=$PRE_WARNINGS; C_FIXABLE=$PRE_FIXABLE
    print_classification "$RC"
    ;;

  fix)
    warn "ESLint will now modify files in $PROJECT_ROOT. No commit or push is performed."
    if is_git_repo; then git diff --name-only 2>/dev/null | sort > "$BEFORE_DIFF" || true; fi

    info "Applying ESLint automatic fixes..."
    RC=0
    # shellcheck disable=SC2086
    "${ESLINT[@]}" ${TARGETS[@]+"${TARGETS[@]}"} $EXTRA --fix --format json \
      > "$JSON_REPORT" 2> "$ERR_LOG" || RC=$?
    collect_changed_files
    okmsg "Applied automatic fixes to ${CHANGED_COUNT} file(s)."

    info "Verifying the result (no --fix)..."
    RC=0; run_json "$EXTRA" || RC=$?
    count_from_json
    if [ "$C_ERRORS" -gt 0 ] || [ "$C_WARNINGS" -gt 0 ]; then
      printf '\n%s== Remaining issues after fix ==%s\n' "$C_BOLD" "$C_RESET"
      render_human_report
    fi

    printf '\n%s== Fix summary ==%s\n' "$C_BOLD" "$C_RESET"
    printf '  %-28s %s\n' "Files changed"     "$CHANGED_COUNT"
    printf '  %-28s %s\n' "Remaining errors"  "$C_ERRORS"
    printf '  %-28s %s\n' "Remaining warnings" "$C_WARNINGS"
    if [ "$RC" -eq 0 ]; then
      printf '  %-28s %s\n' "Suggested next action" "Nothing left — safe to review and commit."
    else
      printf '  %-28s %s\n' "Suggested next action" "Fix the manual items above, then re-run --check."
    fi

    if [ "$RESTAGE" -eq 1 ] && is_git_repo; then
      restaged=0
      git diff --cached --name-only --diff-filter=ACMR > "$STAGED_LIST" 2>/dev/null || true
      while IFS= read -r f; do
        [ -n "$f" ] || continue
        # Re-stage only files that ESLint changed and that were already staged.
        if grep -Fxq -- "$f" "$STAGED_LIST"; then
          git add -- "$f" && restaged=$((restaged + 1)) || true
        fi
      done < "$ESLINT_CHANGED"
      info "Re-staged $restaged file(s) that ESLint modified and were already staged."
    fi

    print_classification "$RC"
    ;;
esac

# ---------------------------------------------------------------------------
# Exit-code handling (preserved for CI).
# ---------------------------------------------------------------------------
case "$RC" in
  0)
    persist_report
    okmsg "ESLint passed."
    exit 0
    ;;
  1)
    persist_report
    error "ESLint finished with errors, or warnings exceeded the threshold."
    exit 1
    ;;
  2)
    error "ESLint could not run correctly (configuration, plugin, or parser problem)."
    if [ -s "$ERR_LOG" ]; then
      printf '%s    First lines of ESLint diagnostics:%s\n' "$C_BOLD" "$C_RESET" >&2
      head -n 20 "$ERR_LOG" | sed 's/^/    /' >&2
    fi
    exit 2
    ;;
  *)
    error "ESLint exited with unexpected code $RC."
    exit "$RC"
    ;;
esac
