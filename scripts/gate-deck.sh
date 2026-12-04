#!/usr/bin/env bash
# 게이트 — 스팀덱 몫(결정 133 · 136 · WSL2 Ubuntu). Windows 쪽 .bat이 부른다: wsl -d Ubuntu -- bash -lc "~/kriedombu-ui/scripts/gate-deck.sh <커밋>"
# 시험만 돈다(결정 126 — 고치기 · 커밋 없음). 커밋을 주면 그 커밋으로, 없으면 origin/master 머리로
cd "$HOME/kriedombu-ui" || exit 1
git fetch -q origin || exit 1
git switch -q --detach "${1:-origin/master}" || exit 1
pnpm install --frozen-lockfile || exit 1
node scripts/gate-run.mjs --part deck
echo "끝났습니다 — 위 「결과」 경로의 결과.md 내용을 맥 세션에 옮겨 주세요"
