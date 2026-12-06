#!/bin/zsh
# 게이트 맥 몫 + 고친 줄 되풀이(scripts/gate-repeat.sh mac) — 더블클릭만. 끝나면 Discord 알림
export PATH="/opt/homebrew/bin:$HOME/.local/bin:/usr/local/bin:$PATH"
cd "${0:A:h}/.." || exit 1
bash scripts/gate-repeat.sh mac
echo "맥 세션에 「끝났어」라고 알려 주세요"
read -r "?창을 닫으려면 Enter를 누르세요 "
