#!/usr/bin/env bash
# 게이트 — 스팀덱 담당(결정 133 · 136 · WSL2 Ubuntu). Windows 바탕화면의 scripts/gate-deck.bat이 호출한다 — Claude 세션 없이 더블클릭만
# 테스트만 돈다(결정 126 — 고치기 · 커밋 없음). 커밋을 주면 그 커밋으로, 없으면 origin/master 머리로
# 실행기까지 못 가고 멈춰도(가져오기 · 설치 실패) Discord로 알린다 — 실행기가 돌면 실행기가 알림
# 몸 전체를 { … }로 감싼다 — bash는 스크립트를 돌리면서 이어 읽어, 도는 중에 파일이 바뀌면(커밋 · git switch) 엉뚱한 위치를 읽는다(2026-12-06 gate-repeat 「e: command not found」 · scripts/gate-run.test.mjs)
{
notify() {
  local hook="$HOME/.claude/hooks/discord-notify.sh"
  [ -x "$hook" ] || return 0
  printf '{"hook_event_name":"Stop","cwd":"%s","message":"%s"}' "$PWD" "$1" | "$hook" || true
}
fail() {
  echo "멈춤 — $1"
  notify "스팀덱 게이트 멈춤 — $1"
  exit 1
}
cd "$HOME/kriedombu-ui" || fail "~/kriedombu-ui가 없습니다"
git fetch -q origin || fail "git fetch 실패"
git switch -q --detach "${1:-origin/master}" || fail "git switch 실패(${1:-origin/master})"
pnpm install --frozen-lockfile || fail "pnpm install 실패"
node scripts/gate-run.mjs --part deck
code=$?
echo "끝났습니다(종료 $code) — 위 「결과」 경로의 결과.md를 맥 세션에 옮겨 주세요"
exit $code
exit
}
