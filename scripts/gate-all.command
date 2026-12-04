#!/bin/zsh
# 게이트 — 맥 혼자 전부(결정 136). 스팀덱과 나누지 않을 때
# 다시 더블클릭하면 통과한 단계는 건너뛰고 나머지만. 끝나면 Discord 알림 · 결과 파일 경로를 찍는다
export PATH="/opt/homebrew/bin:$HOME/.local/bin:/usr/local/bin:$PATH"
cd "${0:A:h}/.." || exit 1
caffeinate -i node scripts/gate-run.mjs --part all
echo "끝났습니다 — 맥 세션에 「끝났어」라고 알려 주세요"
read -r "?창을 닫으려면 Enter를 누르세요 "
