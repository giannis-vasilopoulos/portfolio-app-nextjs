#!/usr/bin/env bash
# /split-scan: refactor candidates (size/split, hooks, reuse) in a TS/React repo.
#   scan.sh [dir=src]   report, run from the repo root
#   scan.sh --files F…  post-action check: rows naming F… + open action-points IDs they touch
#   scan.sh --guard     PostToolUse hook: hook JSON on stdin, exit 2 + stderr past the ceiling
# bash 3.2 + BSD grep/awk (macOS): no associative arrays, no gawk-only functions.
# shortcut: grep heuristics, not an AST — false positives possible; move to react-impact if noisy.
set -u

CEILING=300
SPLIT=250
WATCH=200
WINDOW=6

# Shared by report + guard so the two counts can't drift.
eff_lines() { grep -cvE '^[[:space:]]*($|//|/\*|\*)' "$1"; }
is_src() {
	case "$1" in
	*.test.* | *.spec.* | *.d.ts) return 1 ;;
	*.ts | *.tsx) return 0 ;;
	esac
	return 1
}

if [ "${1:-}" = "--guard" ]; then
	f=$(jq -r '.tool_input.file_path // empty' 2>/dev/null)
	if [ -z "$f" ] || [ ! -f "$f" ] || ! is_src "$f"; then exit 0; fi
	n=$(eff_lines "$f")
	if [ "$n" -le "$CEILING" ]; then exit 0; fi
	echo "$f: $n effective lines (> $CEILING ceiling). Stop growing it; propose a split slice (/split-scan)." >&2
	exit 2
fi

# Post-action check: the whole-repo scan (reuse needs both sides), filtered to rows naming a
# changed file, plus the open action-point IDs those files touch.
if [ "${1:-}" = "--files" ]; then
	shift
	pats=$(mktemp)
	trap 'rm -f "$pats"' EXIT
	# A zsh unquoted "$F" arrives as one path-with-spaces; matching nothing would read as a clean scan.
	for f in "$@"; do
		if [ ! -e "$f" ]; then
			case $f in *' '*)
				echo "scan.sh: not a file: $f (several paths in one argument?)" >&2
				exit 2 ;;
			esac
			echo "scan.sh: $f not on disk (deleted?)" >&2
		fi
		echo "${f#"$PWD"/}"
	done >"$pats"
	bash "$0" . | grep -F -e '== ' -f "$pats"
	ap=action-points/split-scan/observed-issues.md
	[ -f "$ap" ] || exit 0
	echo
	echo "== Open action points touching these files ($ap) =="
	grep -F -f "$pats" "$ap" | grep -E '^\| [SHR][0-9]+ ' || echo "(none)"
	exit 0
fi

dir=${1:-src}
[ -d "$dir" ] || { echo "split-scan: no '$dir' dir (run from the repo root or pass a dir)" >&2; exit 1; }

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
# In git: tracked + untracked, minus .gitignore / .git/info/exclude (plans/, graphify-out/, …).
# public/ holds static assets, never refactor targets. Outside git: find with fixed prunes.
list_files() {
	if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
		git -c core.quotePath=false ls-files -co --exclude-standard -- "$dir"
	else
		find "$dir" -type f ! -path '*/node_modules/*' ! -path '*/dist/*'
	fi | grep -vE '(^|/)(public|node_modules|dist)/' | sort |
		while IFS= read -r f; do [ -f "$f" ] && echo "$f"; done # ls-files keeps deleted-but-unstaged files
}
list_files >"$tmp/all"
while IFS= read -r f; do is_src "$f" && echo "$f"; done <"$tmp/all" >"$tmp/src"
grep '\.tsx$' "$tmp/src" >"$tmp/tsx" || true
grep '\.css$' "$tmp/all" >"$tmp/css" || true

# xargs over the newline list, NUL-split so paths with spaces stay whole.
each() { tr '\n' '\0' | xargs -0 "$@"; }

# Is NAME used by a src file other than SELF?
used_elsewhere() { grep -v -x -F "$2" "$tmp/src" | each grep -lw -- "$1" 2>/dev/null | head -1; }

echo "== Split (size, styles, hooks, components, shared types/consts) =="
while read -r f; do
	n=$(eff_lines "$f")
	flags=""
	w=0
	if [ "$n" -gt "$CEILING" ]; then flags="HARD"; w=3
	elif [ "$n" -gt "$SPLIT" ]; then flags="SPLIT"; w=2
	elif [ "$n" -gt "$WATCH" ]; then flags="watch"; w=1; fi

	styles=$(grep -cE ':[[:space:]]*CSSProperties[[:space:]]*=|style=\{\{' "$f")
	[ "$styles" -ge 3 ] && flags="$flags styles=${styles}→module.css"
	hooks=$(grep -oE '(^|[^A-Za-z])use(State|Effect|Reducer|Ref)\(' "$f" | wc -l | tr -d ' ')
	[ "$hooks" -ge 5 ] && flags="$flags hooks=${hooks}→useX"

	case "$f" in *.tsx)
		comps=$(grep -cE '^(export )?const [A-Z][a-z][A-Za-z0-9]*(: [^=]+)? = (\(|memo|forwardRef)' "$f")
		[ "$comps" -ge 3 ] && flags="$flags comps=${comps}→Part.tsx"
		# Files under @types/ or named types.* are already the types home.
		case "$f" in */@types/* | */types/* | */types.tsx) ;; *)
		for t in $(grep -oE '^export (type|interface) [A-Z][A-Za-z0-9]*' "$f" | awk '{print $3}'); do
			[ -n "$(used_elsewhere "$t" "$f")" ] && flags="$flags xtype:${t}→types.ts"
		done ;;
		esac
		for c in $(grep -oE '^export const [A-Z][A-Z0-9_]+[^A-Za-z0-9_]' "$f" | awk '{print $3}' | tr -cd 'A-Z0-9_\n'); do
			[ -n "$(used_elsewhere "$c" "$f")" ] && flags="$flags xconst:${c}→constants.ts"
		done
		;;
	esac

	[ -n "$flags" ] && printf '%d\t%s:1\t%s\t%s\n' "$w" "$f" "$n" "${flags# }"
done <"$tmp/src" | sort -t "$(printf '\t')" -k1,1nr -k3,3nr | cut -f2- >"$tmp/split"
if [ -s "$tmp/split" ]; then column -t -s "$(printf '\t')" "$tmp/split"; else echo "(none)"; fi

echo
echo "== Hooks (inline logic → custom or existing hook) =="
mantine=0
grep -q '"@mantine/hooks"' package.json 2>/dev/null && mantine=1
{
	while read -r f; do
		grep -q 'useEffect(' "$f" || continue
		l=$(grep -nE 'fetch\(|axios|[^A-Za-z]api\.|addEventListener|setInterval' "$f" | head -1 | cut -d: -f1)
		[ -n "$l" ] && printf 'hook:effect-io\t%s:%s\tuseEffect + IO → custom useX / query hook\n' "$f" "$l"
		l=$(grep -n 'setTimeout(' "$f" | head -1 | cut -d: -f1)
		[ "$mantine" = 1 ] && [ -n "$l" ] && printf 'hook:mantine\t%s:%s\tsetTimeout in effect → useDebouncedValue / useTimeout\n' "$f" "$l"
	done <"$tmp/tsx"
	if [ "$mantine" = 1 ]; then
		# pattern@@suggestion ('@@' because patterns contain '|') — only tsx: .ts modules can't call hooks.
		for rule in \
			'\[[A-Za-z]*([Oo]pen|[Ss]how|[Vv]isible|[Ee]xpanded|[Cc]ollapsed)[A-Za-z]*,.*useState\((false|true)\)@@useDisclosure' \
			'localStorage\.@@useLocalStorage' \
			"addEventListener\\(['\"]resize@@useViewportSize / useWindowEvent" \
			'matchMedia\(@@useMediaQuery' \
			'navigator\.clipboard@@useClipboard'; do
			pat=${rule%%@@*}
			sug=${rule#*@@}
			[ -s "$tmp/tsx" ] && each grep -HnE "$pat" <"$tmp/tsx" 2>/dev/null | cut -d: -f1,2 |
				while read -r loc; do printf 'hook:mantine\t%s\t→ %s\n' "$loc" "$sug"; done
		done
	fi
	# Same adjacent pair of non-builtin hooks (with first arg) in 3+ files → shared hook.
	while read -r f; do
		grep -oE '(^|[^A-Za-z])use[A-Z][A-Za-z0-9]*\([A-Za-z_]*' "$f" | sed 's/^[^u]*//' |
			awk -v f="$f" '
				/^use(State|Effect|LayoutEffect|Ref|Memo|Callback|Reducer|Context|Id|Transition|DeferredValue)\(/ { next }
				prev != "" && prev != $0 { print prev " + " $0 "\t" f }
				{ prev = $0 }'
	done <"$tmp/tsx" | sort -u | awk -F'\t' '
		{ n[$1]++; files[$1] = files[$1] " " $2 }
		END { for (p in n) if (n[p] >= 3) printf "hook:repeat\t%s\t%d files:%s\n", p, n[p], files[p] }'
} >"$tmp/hooks"
if [ -s "$tmp/hooks" ]; then column -t -s "$(printf '\t')" "$tmp/hooks"; else echo "(none)"; fi

echo
echo "== Reuse (duplication across files) =="
{
	# dup-block: identical $WINDOW-line windows (trimmed; blank/comment/import/punctuation-only lines
	# skipped) in 2+ files. Files are read in sorted order, so occ[] lists files sorted too.
	cat "$tmp/src" "$tmp/css" | each awk -v N="$WINDOW" '
		FNR == 1 { k = 0 }
		{
			s = $0; gsub(/^[ \t]+|[ \t]+$/, "", s)
			if (s == "" || s ~ /^(\/\/|\/\*|\*)/ || s ~ /^import / || s ~ /^[][(){};,<>\/ ]*$/) next
			k++; txt[k % N] = s; ln[k % N] = FNR
			if (k < N) next
			key = ""; for (i = k - N + 1; i <= k; i++) key = key "\034" txt[i % N]
			if ((key, FILENAME) in seen) next
			seen[key, FILENAME] = 1; cnt[key]++
			occ[key] = occ[key] "\t" FILENAME ":" ln[(k - N + 1) % N] ":" FNR
		}
		END {
			for (key in cnt) {
				if (cnt[key] < 2) continue
				m = split(substr(occ[key], 2), e, "\t"); sig = ""; rest = ""
				for (i = 1; i <= m; i++) { split(e[i], p, ":"); sig = sig " " p[1]; if (i > 1) rest = rest " " p[1] ":" p[2] }
				split(e[1], p, ":")
				print sig "\t" p[1] "\t" p[2] "\t" p[3] "\t" rest
			}
		}' | sort -t "$(printf '\t')" -k1,1 -k3,3n | awk -F'\t' '
		# Overlapping windows of one copied run collapse into a single row.
		$1 == sig && $3 <= end + 1 { if ($4 > end) end = $4; next }
		{ flush(); sig = $1; f = $2; start = $3; end = $4; rest = $5 }
		END { flush() }
		function flush() { if (sig != "") printf "dup-block\t%s:%s-%s\talso:%s\n", f, start, end, rest }'

	# dup-name: same exported component name in 2+ folders.
	[ -s "$tmp/tsx" ] && each grep -HnE '^export const [A-Z][a-z][A-Za-z0-9]* ' <"$tmp/tsx" |
		awk -F: '{ split($3, w, " "); n = w[3]; d = $1; sub(/\/[^\/]*$/, "", d)
			if (!((n, d) in s)) { s[n, d] = 1; c[n]++; at[n] = at[n] " " $1 ":" $2 } }
			END { for (n in c) if (c[n] >= 2) printf "dup-name:%s\t%s\t→ shared component?\n", n, substr(at[n], 2) }'

	# dup-helper: same module-level non-exported camelCase function in 2+ files (handlers excluded).
	each grep -HnE '^const [a-z][A-Za-z0-9]* = (async )?\(' <"$tmp/src" |
		awk -F: '{ split($3, w, " "); n = w[2]; if (n ~ /^handle/) next
			if (!((n, $1) in s)) { s[n, $1] = 1; c[n]++; at[n] = at[n] " " $1 ":" $2 } }
			END { for (n in c) if (c[n] >= 2) printf "dup-helper:%s\t%s\t→ utils/\n", n, substr(at[n], 2) }'

	# dup-literal: same colour literal in 2+ files.
	cat "$tmp/src" "$tmp/css" | each grep -HoE '#[0-9A-Fa-f]{3,8}([^0-9A-Za-z_-]|$)|rgba?\([^)]*\)' 2>/dev/null |
		awk -F: '{ v = tolower($0); sub(/^[^:]*:/, "", v); gsub(/[ ]/, "", v); sub(/[^0-9a-z)]$/, "", v)
			if (!((v, $1) in s)) { s[v, $1] = 1; c[v]++; at[v] = at[v] " " $1 } }
			END { for (v in c) if (c[v] >= 2) printf "dup-literal:%s\t%d files:%s\t→ theme token / constant\n", v, c[v], at[v] }'
} >"$tmp/reuse"
if [ -s "$tmp/reuse" ]; then sort "$tmp/reuse" | column -t -s "$(printf '\t')"; else echo "(none)"; fi
