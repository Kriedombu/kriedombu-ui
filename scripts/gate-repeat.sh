#!/usr/bin/env bash
# 게이트 몫 + 고친 줄 되풀이 — 맥은 VS Code 터미널에서 `pnpm gate:repeat:mac` · 스팀덱은 scripts/gate-repeat-deck.bat 더블클릭(Claude 세션 없이)
# 맥에서 Terminal.app으로 띄우는 .command(scripts/gate-repeat-mac.command · gate-mac.command)는 macOS 26.4+ 터미널 보호(XProtect)가 막는다(2026-12-06 — docs/decisions.md 결정 151)
# 인자: mac | deck [--repeat-only]. deck은 origin/master 머리로 받아 시험만 돈다(결정 126 — 고치기 · 커밋 없음)
# --repeat-only: 게이트 몫을 건너뛰고 검토 빌드 + 되풀이 줄만 · 환경 PICK=이름,이름 — 되풀이 줄 가운데 고른 것만(이름은 아래 REPEATS 첫 칸)
# ① 게이트 몫(scripts/gate-run.mjs --part) ② 되풀이 줄(아래 REPEATS — 고친 줄을 부하(PARTS_CONCURRENCY=3)를 걸고 n벌)
# 결과: 맥 ~/Library/Caches/kriedombu-ui/repeat/<커밋>-mac/결과.md · 스팀덱 ~/.cache/kriedombu-ui/repeat/<커밋>-deck/결과.md
# 끝나면(성공 · 실패 모두) ~/.claude/hooks/notify-done.sh로 Discord 알림(이월 장부 C-045)
# 몸 전체를 { … }로 감싼다 — bash는 스크립트를 돌리면서 이어 읽어, 도는 중에 파일이 바뀌면(커밋 · git switch) 엉뚱한 자리를 읽는다(2026-12-06 gate-repeat 「e: command not found」 · scripts/gate-run.test.mjs)
{
part="$1"
case "$part" in mac) engines=chromium ;; deck) engines=firefox,webkit ;; *) echo "인자: mac | deck"; exit 1 ;; esac
cd "$(dirname "$0")/.." || exit 1
if [ "$(uname)" = Darwin ]; then base="$HOME/Library/Caches/kriedombu-ui"; else base="$HOME/.cache/kriedombu-ui"; fi
note() { [ -x "$HOME/.claude/hooks/notify-done.sh" ] && "$HOME/.claude/hooks/notify-done.sh" "gate-repeat-$part" "$1"; }
if [ "$part" = deck ]; then
  pre="$base/repeat/pre-deck.md"; mkdir -p "$base/repeat" || exit 1
  { git fetch -q origin && git switch -q --detach origin/master && pnpm install --frozen-lockfile; } > "$pre" 2>&1 ||
    { echo "멈춤 — 받기 · 설치 실패($pre)" >> "$pre"; note "$pre"; exit 1; }
fi
if [ -n "$(git status --short)" ]; then echo "멈춤 — 커밋 안 된 변경이 있습니다"; exit 1; fi
commit=$(git rev-parse --short=12 HEAD)
OUT="$base/repeat/$commit-$part"; RES="$OUT/결과.md"
mkdir -p "$OUT/logs" || exit 1
: > "$RES"
keep() { if command -v caffeinate > /dev/null; then caffeinate -i "$@"; else "$@"; fi; }
echo "# gate-repeat $part · 커밋 $commit · $(date '+%Y-%m-%d %H:%M') · node $(node -v) · 엔진 $engines" >> "$RES"
echo "" >> "$RES"
echo "| 단계 | 원시 종료 코드 | 초 | 마지막 줄 |" >> "$RES"
echo "| --- | --- | --- | --- |" >> "$RES"
fails=0
run() { # 이름 명령…
  local name="$1"; shift
  local log="$OUT/logs/$name.log" t0=$SECONDS
  echo "▶ $name"
  keep "$@" > "$log" 2>&1
  local code=$?
  [ $code -ne 0 ] && fails=$((fails + 1))
  echo "| $name | $code | $((SECONDS - t0)) | $(grep -v '^\s*$' "$log" | grep -v ELIFECYCLE | tail -1 | cut -c1-200) |" >> "$RES"
  [ $code -ne 0 ] && grep -E '^- ' "$log" | head -30 | sed 's/^/    /' >> "$RES"
  echo "  종료 $code"
}
# ① 게이트 몫(검토 빌드를 그 안에서 함) · 되풀이만일 때는 검토 빌드부터 — 부품을 고친 커밋을 옛 빌드로 재지 않게(2026-12-06 결정 154)
if [ "$2" = --repeat-only ]; then run build-review pnpm -s build:review
else run "gate-$part" node scripts/gate-run.mjs --part "$part" --no-notify; fi
# ② 되풀이 줄 — 이번 회차(결정 150 · 154 · 155 · 156): 이름|ONLY|GREP|REPEAT
REPEATS=(
  "progress-뒤로|progress|주소가 바뀐 바로 뒤|30"
  "바뀐-부품-154|progress,undo-list,list-query,search-field,combo-box,filter,address-fields,amount-input,date-field,time-field,date-range,form-dialog,photo-manager,leave-guard,aria-router,back-forward-refresh|.|1"
  "바뀐-부품-155-156|status-tabs,stats-toolbar,document-page,back-button,golden-document-page,frame-1b,frame-2a,screen-7|.|1"
  "copy-button-시계|copy-button|1500 뒤|resetMs|다시 세고|10"
  "meter-늦음|meter|늦음 주입|5"
)
for r in "${REPEATS[@]}"; do
  name="${r%%|*}"; rest="${r#*|}"; only="${rest%%|*}"; rest="${rest#*|}"
  n="${rest##*|}"; grep_="${rest%|*}"
  [ -n "$PICK" ] && [[ ",$PICK," != *",$name,"* ]] && continue
  run "$name" env ENGINES="$engines" ONLY="$only" GREP="$grep_" REPEAT="$n" PARTS_CONCURRENCY=3 pnpm -s check:parts
done
echo "" >> "$RES"
echo "## 관찰 줄" >> "$RES"
grep -h "^관찰 " "$OUT"/logs/*.log "$base/gate-run/$commit-$part/logs/"*.log 2>/dev/null | cut -c1-600 | head -40 >> "$RES"
echo "" >> "$RES"
echo "## 게이트 결과" >> "$RES"
cat "$base/gate-run/$commit-$part/결과.md" >> "$RES" 2>/dev/null || echo "게이트 결과.md 없음" >> "$RES"
echo "" >> "$RES"
echo "끝 · $(date '+%H:%M') · 실패 단계 $fails" >> "$RES"
note "$RES"
echo "끝났습니다 — 결과: $RES"
[ $fails -eq 0 ]
exit
}
