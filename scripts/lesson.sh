#!/bin/sh
# Start, check and track the Use Salable lessons in docs/labs.
#   sh scripts/lesson.sh list               lessons, and which ones you have finished
#   sh scripts/lesson.sh NN                 start lesson NN: what it needs and what is missing
#   sh scripts/lesson.sh NN check [--live]  run its checks and quiz; --live also checks your app and Test Mode workspace
#   sh scripts/lesson.sh NN apply           switch on the app feature this lesson adds, and restart the app
#   sh scripts/lesson.sh NN done            mark lesson NN finished
# A lesson declares what it needs on its first line, for example:
#   <!-- lesson needs=key,app check=tests/labs/l04.test.mjs live=scripts/labs/l04.live.mjs quiz=yes -->
set -eu
cd "$(dirname "$0")/.."
lessons=${LESSONS_DIR:-docs/labs}
dir=${CLAUDE_CONFIG_DIR:-$HOME/.claude-salable-lessons}/lessons
log=$dir/progress.jsonl
port=${PORT:-4318}

record() { # LESSON EVENT [OK] [DETAIL]
  mkdir -p "$dir"
  jq -nc --arg l "$1" --arg e "$2" --arg ok "${3:-}" --arg d "${4:-}" \
    '{at: (now | todate), lesson: $l, event: $e} + (if $ok == "" then {} else {ok: ($ok == "true")} end) + (if $d == "" then {} else {detail: $d} end)' >> "$log"
}
number() { printf '%02d' "$(echo "$1" | sed 's/^0*//; s/^$/0/')"; }
file_for() { ls "$lessons/$1"-*.md 2>/dev/null | head -1; }
title() { sed -n 's/^# //p' "$1" | head -1; }
meta() { sed -n '1s/^<!-- lesson \(.*\) -->$/\1/p' "$1" | tr ' ' '\n' | sed -n "s/^$2=//p"; }
health() { curl -s --max-time 3 "http://127.0.0.1:$1/healthz" 2>/dev/null; }

need() { # NAME: prints a tick or a cross and a hint, and returns 1 when missing
  case $1 in
    key) case ${SALABLE_API_KEY:-} in sk_test_?*) echo '  ✓ Test Mode key' ;; *) echo '  ✗ Test Mode key: restart with sh scripts/setup.sh and supply your sk_test_ key'; return 1 ;; esac ;;
    app) if health "$port" >/dev/null; then echo '  ✓ Reports app is running'; else echo "  ✗ Reports app: start it from the practice pane: sh scripts/app.sh start"; return 1; fi ;;
    billing) if health "$port" | grep -q '"billing":true'; then echo '  ✓ Reports app is connected to Salable'; else echo '  ✗ Salable is not connected to the app yet: see lesson 08'; return 1; fi ;;
    receiver) if health 4319 >/dev/null; then echo '  ✓ Webhook receiver is running'; else echo '  ✗ Webhook receiver: see lesson 10'; return 1; fi ;;
    state:*) item=${1#state:}; if node scripts/labs/state.mjs has "$item"; then echo "  ✓ $item from an earlier lesson"; else echo "  ✗ $item: finish the lesson that creates it first"; return 1; fi ;;
    *) echo "  ? unknown requirement $1"; return 1 ;;
  esac
}

case ${1:-} in
  ''|-h|--help) sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//' >&2; exit 2 ;;
  list)
    for f in "$lessons"/[0-9][0-9]-*.md; do
      [ -f "$f" ] || continue
      n=$(basename "$f" | cut -c1-2)
      mark=' '
      [ -f "$log" ] && jq -e --arg l "$n" 'select(.lesson == $l and .event == "done")' "$log" >/dev/null 2>&1 && mark='✓'
      printf ' %s %s  %s\n' "$mark" "$n" "$(title "$f" | sed 's/^Lesson [0-9]* — //')"
    done ;;
  *)
    n=$(number "$1")
    f=$(file_for "$n")
    [ -n "$f" ] || { echo "There is no lesson $n yet. Run: sh scripts/lesson.sh list" >&2; exit 1; }
    case ${2:-start} in
      start)
        echo "$(title "$f")"
        echo "Read it: $f"
        missing=0
        needs=$(meta "$f" needs | tr ',' ' ')
        if [ -n "$needs" ]; then
          echo 'You need:'
          for item in $needs; do need "$item" || missing=1; done
        else
          echo 'You need nothing else for this one.'
        fi
        record "$n" start "$([ $missing = 0 ] && echo true || echo false)"
        [ $missing = 0 ] && echo "When you have worked through it: sh scripts/lesson.sh $n check" ;;
      check)
        ok=true
        pending=false
        check=$(meta "$f" check)
        live=$(meta "$f" live)
        if [ -n "$check" ]; then
          echo "Offline check: $check"
          if node --test --test-reporter=dot "$check" >/dev/null 2>&1; then echo '  ✓ passed'; else echo "  ✗ failed. See why with: node --test $check"; ok=false; fi
        fi
        if [ "${3:-}" = --live ] && [ -n "$live" ]; then
          echo "Live check: $live"
          if node "$live"; then echo '  ✓ passed'; else echo '  ✗ failed (details above)'; ok=false; fi
        elif [ -n "$live" ]; then
          echo "Add --live to check your app and Test Mode workspace too."
        fi
        if [ "$(meta "$f" quiz)" = yes ]; then
          if [ -t 0 ]; then
            echo 'Quiz:'
            node scripts/labs/quiz.mjs "$n" || ok=false
          else
            echo "Quiz: run sh scripts/lesson.sh $n check in your practice pane to answer it."
            pending=true
          fi
        fi
        [ -n "$check$live$(meta "$f" quiz)" ] || echo 'This lesson has no automatic check. Compare your answer with the worked example.'
        record "$n" check "$ok"
        if [ "$ok" != true ]; then exit 1
        elif [ "$pending" = true ]; then echo 'Answer the quiz before marking the lesson done.'
        else echo "Finished? Mark it: sh scripts/lesson.sh $n done"; fi ;;
      apply)
        feature=$(meta "$f" feature)
        [ -n "$feature" ] || { echo 'This lesson has nothing to switch on.' >&2; exit 1; }
        current=$(node scripts/labs/state.mjs get features 2>/dev/null || true)
        case ",$current," in
          *",$feature,"*) echo "$feature is already on." ;;
          *) node scripts/labs/state.mjs set features "${current:+$current,}$feature"; echo "Switched on: $feature" ;;
        esac
        record "$n" apply true "$feature"
        if health "$port" >/dev/null; then sh scripts/app.sh restart; else echo 'Start the app to use it: sh scripts/app.sh start'; fi ;;
      done) record "$n" done; echo "Lesson $n marked done. Next: sh scripts/lesson.sh $(number $((${n#0} + 1)))" ;;
      *) echo 'Use start, check, apply or done.' >&2; exit 2 ;;
    esac ;;
esac
