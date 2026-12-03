#!/bin/zsh
# 조립 비교 실험(액션플랜 D10 ⑥) — 더블클릭하면 18회(3바퀴 × 6조건)를 차례로 돌린다. 다시 더블클릭하면 남은 회차부터
# 한 회 = 빈 앱 복사 → claude -p "<과제 글>" → 기록 · 재기. 자세한 것은 docs/D10-6-조립-비교.md
# 맥이 잠들지 않게 caffeinate로 감싼다. 창은 끝나도 닫히지 않는다(Enter로 닫음)
export PATH="/opt/homebrew/bin:$HOME/.local/bin:/usr/local/bin:$PATH"
cd "${0:A:h}/../.." || exit 1
echo "조립 비교 실험 — 레포 $(pwd)"
echo "기록: ~/Library/Caches/kriedombu-ui/assembly-trial/run-log.txt"
echo
caffeinate -i node scripts/assembly-trial/run.mjs
code=$?
echo
if [ $code -eq 0 ]; then
  echo "끝났습니다 — 맥 세션에 알려 주세요"
else
  echo "멈췄습니다(종료 코드 $code) — 맥 세션에 알려 주세요. 다시 더블클릭하면 남은 회차부터 돕니다"
fi
echo "요약: ~/Library/Caches/kriedombu-ui/assembly-trial/summary/요약.md"
read -r "?창을 닫으려면 Enter를 누르세요 "
