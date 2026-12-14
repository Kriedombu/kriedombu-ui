#!/usr/bin/env bash
# 게이트 담당 + 고친 테스트 되풀이 — 맥은 VS Code 터미널에서 `pnpm gate:repeat:mac` · 리눅스 기계은 scripts/gate-repeat-deck.bat 더블클릭(Claude 세션 없이)
# 맥에서 Terminal.app으로 띄우는 .command는 macOS 26.4+ 터미널 보호(XProtect)가 막는다(2026-12-06 — docs/decisions.md 결정 151) — 실행기 파일은 지웠다(결정 166)
# 인자: mac | deck [--repeat-only]. deck은 origin/master 머리로 받아 테스트만 돈다(결정 126 — 고치기 · 커밋 없음)
# --repeat-only: 게이트 담당을 건너뛰고 검토 빌드 + 이번 단계(아래 STEPS) + 되풀이 테스트만 · 환경 PICK=이름,이름 — 단계 · 되풀이 테스트 가운데 고른 것만(이름은 STEPS · REPEATS 첫 필드)
# ① 게이트 담당(scripts/gate-run.mjs --part) ② 되풀이 테스트(아래 REPEATS — 고친 테스트를 부하(PARTS_CONCURRENCY=3)를 걸고 n회)
# 결과: 맥 ~/Library/Caches/kriedombu-ui/repeat/<커밋>-mac/결과.md · 리눅스 기계 ~/.cache/kriedombu-ui/repeat/<커밋>-deck/결과.md
# 끝나면(성공 · 실패 모두) ~/.claude/hooks/notify-done.sh로 Discord 알림(이월 장부 C-045)
# 몸 전체를 { … }로 감싼다 — bash는 스크립트를 돌리면서 이어 읽어, 도는 중에 파일이 바뀌면(커밋 · git switch) 엉뚱한 위치를 읽는다(2026-12-06 gate-repeat 「e: command not found」 · scripts/gate-run.test.mjs)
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
# ① 게이트 담당(검토 빌드를 그 안에서 함) · 되풀이만일 때는 검토 빌드부터 — 컴포넌트를 고친 커밋을 옛 빌드로 검사하지 않게(2026-12-06 결정 154)
if [ "$2" = --repeat-only ]; then run build-review pnpm -s build:review
else run "gate-$part" node scripts/gate-run.mjs --part "$part" --no-notify; fi
# ①′ 이번 단계(--repeat-only 때만 · 검토 빌드 뒤 · 되풀이 테스트 앞) — 이번 회차(결정 174 리눅스 기계 고침 → 맥 담당 · 결정 175): 이름|명령
#   기준 복원 PARTS = 기준 목록에 있는데 맥 캐시(BASE_CACHE)에 PNG가 없던 페이지 19(462장 · 2026-12-10 측정) — 바이트가 다른 조각만 캐시를 쓰므로 그때 「기준 이미지 없음」이 되지 않게
STEPS=(
  "기준-복원|env PARTS=back-forward-refresh,status-tabs,panel,product-card,error-state,page-head,photo,photo-manager,container,grid,admin-frame,list-page,detail-page,form-page,overview-page,list-detail-page,document-page,sales,stats-toolbar pnpm -s visual:restore"
  "그림-16조합|pnpm -s check:visual"
)
if [ "$2" = --repeat-only ]; then
  for s in "${STEPS[@]}"; do
    name="${s%%|*}"; cmd="${s#*|}"
    [ -n "$PICK" ] && [[ ",$PICK," != *",$name,"* ]] && continue
    run "$name" bash -c "$cmd"
  done
fi
# ② 되풀이 테스트 — 이번 회차(결정 174 리눅스 기계 보고 5절): 이름|ONLY|GREP|REPEAT[|ENGINES — 비면 위 engines]
#   ① 리눅스 기계 Windows WebKit 26.6에서 고치기 전 코드로도 실패하던 테스트 → 맥 WebKit 판정
#   ② 세 엔진 동시일 때만 실패(불안정 추정) → 세 엔진 · 부하 3 · 10회(실패율을 모르는 테스트 — 전역 규칙 5③)
REPEATS=(
  "webkit-윈도우빨강|stat-tiles,save-toggle,side-nav,filter,slider,error-summary,text-link,frame-4a,screen-7|.|1|webkit"
  "photo-manager-03-06|photo-manager|UC-92-0[36]|10|chromium,firefox,webkit"
  "search-field-가짜시계|search-field|가짜 시계|10|chromium,firefox,webkit"
)
for r in "${REPEATS[@]}"; do
  IFS='|' read -r name only grep_ n eng <<< "$r"
  [ -n "$PICK" ] && [[ ",$PICK," != *",$name,"* ]] && continue
  run "$name" env ENGINES="${eng:-$engines}" ONLY="$only" GREP="$grep_" REPEAT="$n" PARTS_CONCURRENCY=3 pnpm -s check:parts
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
