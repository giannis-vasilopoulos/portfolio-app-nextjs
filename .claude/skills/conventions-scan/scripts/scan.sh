#!/usr/bin/env bash
# Mechanical half of /conventions-scan. Usage (repo root):
#   scan.sh                 # .ts/.tsx changed vs merge-base with origin/<default> + uncommitted
#   scan.sh --base <ref>    # same, against <ref>
#   scan.sh --all [dir]     # every .ts/.tsx under dir (default src)
#   scan.sh <files…>        # explicit files
# Rows: file:line [rule] message [new|old]; new = line added in the diff (diff mode only).
set -uo pipefail

LINT_DIR="$HOME/.claude/lint"
SKIP='(__tests__/|/src/test/|^src/test/|/e2e/|^e2e/|\.d\.ts$|\.gen\.ts$|\.test\.tsx?$)'
mode=diff base="" files=()

case "${1:-}" in
  --all) mode=all; dir="${2:-src}" ;;
  --base) base="${2:?--base needs a ref}" ;;
  "") ;;
  *) mode=files; files=("$@") ;;
esac

list=$(mktemp); added=$(mktemp); trap 'rm -f "$list" "$added"' EXIT
if [[ $mode == diff ]]; then
  if [[ -z $base ]]; then
    def=$(git symbolic-ref --short refs/remotes/origin/HEAD 2>/dev/null || echo origin/main)
    base=$(git merge-base HEAD "$def" 2>/dev/null)
  fi
  [[ -n $base ]] || { echo "No base ref (no origin/HEAD or origin/main); pass --base <ref>."; exit 1; }
  { git diff --name-only --diff-filter=AMR "$base"; git ls-files --others --exclude-standard; } | sort -u >"$list"
elif [[ $mode == all ]]; then
  git ls-files "$dir" >"$list" 2>/dev/null || find "$dir" -type f >"$list"
else
  printf '%s\n' "${files[@]}" >"$list"
fi
files=()
while IFS= read -r f; do [[ -f $f ]] && files+=("$f"); done < <(grep -E '\.tsx?$' "$list" | grep -vE "$SKIP")
[[ ${#files[@]} -eq 0 ]] && { echo "No .ts/.tsx files to scan."; exit 0; }
echo "Scanning ${#files[@]} file(s) (mode: $mode${base:+, base $(git rev-parse --short "$base")})"

# Added lines per file as "file:line", so diff-mode rows can be tagged new/old.
if [[ $mode == diff ]]; then
  git diff -U0 "$base" -- "${files[@]}" | awk '
    /^\+\+\+ b\// { f = substr($0, 7) }
    /^@@/ { split($3, a, ","); s = substr(a[1], 2); n = (a[2] == "" ? 1 : a[2]); for (i = 0; i < n; i++) print f ":" s + i }' >"$added"
  for f in "${files[@]}"; do git ls-files --error-unmatch "$f" >/dev/null 2>&1 || awk -v f="$f" '{ print f ":" NR }' "$f" >>"$added"; done
fi
tag() { # stdin rows "file:line …" → append [new|old] in diff mode
  if [[ $mode != diff ]]; then cat; return; fi
  awk 'FILENAME == ARGV[1] { a[$0] = 1; next } { split($1, p, ":"); k = p[1] ":" p[2]; print $0 (k in a ? " [new]" : " [old]") }' "$added" -
}

oxlint=node_modules/.bin/oxlint
echo; echo "## Repo lint (rules marked 'enforced by oxlint')"
if [[ -x $oxlint ]]; then
  "$oxlint" --format unix "${files[@]}" 2>/dev/null | grep -E '^[^ ]+:[0-9]+:[0-9]+:' | sed -E 's/^([^:]+:[0-9]+):[0-9]+: /\1 [lint] /' | tag
else
  echo "(no node_modules/.bin/oxlint — skipped)"
fi

echo; echo "## A1 verb prefix (~/.claude/lint plugin)"
if [[ -x $oxlint && -f $LINT_DIR/verb-prefix.oxlintrc.json ]]; then
  "$oxlint" -c "$LINT_DIR/verb-prefix.oxlintrc.json" --format unix "${files[@]}" 2>/dev/null \
    | grep 'verb-prefix' | sed -E 's/^([^:]+:[0-9]+):[0-9]+: (.*) \[.*$/\1 [A1] \2/' | tag
else
  echo "(oxlint or verb-prefix plugin missing — skipped)"
fi

echo; echo "## C9 ternary-null in JSX"
tsx=(); for f in "${files[@]}"; do [[ $f == *.tsx ]] && tsx+=("$f"); done
# Attribute values (`value={a ? b : null}`) are data, not conditional JSX; `={` inside a JSX branch isn't.
[[ ${#tsx[@]} -gt 0 ]] && grep -nHE '(\?.*|^[[:space:]]*\) *): *null *\}[[:space:]]*$' "${tsx[@]}" | grep -vE '=\{[^<]*\?' \
  | sed -E 's/^([^:]+:[0-9]+):.*/\1 [C9] `? … : null` → `cond \&\& <X \/>`/' | tag

echo; echo "## D1 no blank line around if"
# The block end is the first line at the `if`'s own indent starting with `}` (or `)` + `;`); relies on oxfmt indentation.
awk '
  function indent(s) { match(s, /^[ \t]*/); return substr(s, 1, RLENGTH) }
  FNR == 1 { prev = ""; depth = 0; pend = 0 }
  {
    if (pend) {
      if ($0 !~ /^[ \t]*($|[})\]]|else([ \t{]|$)|case |default:|if \()/) print FILENAME ":" endln " [D1] blank line after if"
      pend = 0
    }
    ind = indent($0)
    if (depth && ind == stack[depth] && $0 ~ /^[ \t]*[})]/) {
      if ($0 ~ /^[ \t]*\}[ \t]*else/) { if ($0 !~ /\{[ \t]*$/) { depth--; pend = 1; endln = FNR } }
      else if ($0 ~ /^[ \t]*\}/ || $0 ~ /;[ \t]*$/) { depth--; pend = 1; endln = FNR }
    } else if ($0 ~ /^[ \t]+if \(/) {
      if (prev !~ /^[ \t]*$/ && prev !~ /[{(][ \t]*$/ && prev !~ /^[ \t]*(\/\/|\*|\/\*)/ && prev !~ /^[ \t]*(case .*|default):[ \t]*$/) print FILENAME ":" FNR " [D1] blank line before if"
      if ($0 ~ /;[ \t]*$/) { pend = 1; endln = FNR } else stack[++depth] = ind
    }
    prev = $0
  }' "${files[@]}" | tag

echo; echo "## D10 multi-line comments"
# `//` runs: one row per run; lint directives and TODO(...) lines don't count.
awk '
  FNR == 1 { run = 0 }
  /^[ \t]*\/\*/ && !/\*\// { print FILENAME ":" FNR " [D10] multi-line /* */ block → one line, the why only" }
  /^[ \t]*\/\// && !/(oxlint|eslint)-disable|@ts-|TODO\(/ { if (++run == 2) print FILENAME ":" FNR - 1 " [D10] multi-line // run → one line, the why only"; next }
  { run = 0 }' "${files[@]}" | tag

echo; echo "## B7 readonly"
# Arrays only: fields are judged by reading (store state, shared data shapes; never props/actions).
grep -nHE ':[[:space:]]*[A-Za-z_<>]+\[\]' "${files[@]}" | grep -v 'readonly ' \
  | sed -E 's/^([^:]+:[0-9]+):.*/\1 [B7] mutable array type → readonly T[] (judgment: keep if mutated or a library wants T[])/' | tag

echo; echo "## X1 unused exports/types (fallow, whole repo: knip skips types used only in signatures)"
# Whole repo, not just the scanned files: a diff that drops the last importer makes another file's export dead.
x1=$(npx -y fallow@4.1.0 dead-code --only-rules unused-export,unused-type --format compact 2>/dev/null); code=$?
# Findings can exit non-zero too; a failure prints no rows.
[[ $code -ne 0 && -z $x1 ]] && echo "X1 skipped: fallow failed (exit $code), run it by hand to see why"
awk -F: '/^unused-(export|type):/ { print $2 ":" $3 " [X1] " $1 " " $4 " → drop export (or remove if unused in-file)" }' <<<"$x1" | tag
