#!/bin/bash
# kriedombu-ui 검토 — 검토 빌드(pnpm build:review)를 만들고 견본 앱을 http://localhost:3210 에 띄운 뒤 부품 목차 첫 화면(/ — 층별 묶음 · W2 판정 표시)을 브라우저로 엽니다
# 판정은 부품 목차에서 층 순서로 합니다(액션플랜-디자인시스템 D2 — 이 대화에 「부품이름 좋음」 · 「부품이름 다시 — 까닭」). 이 창을 닫으면 서버가 멈춥니다(scripts/review-serve.mjs가 신호를 받아 서버를 끔). 비밀 파일은 읽지 않습니다
echo "kriedombu-ui 검토를 엽니다 — 검토 빌드를 만들고(20초 안팎) 견본 앱을 http://localhost:3210 에 띄운 뒤 층별 부품 목차를 엽니다. 이 창을 닫으면 서버가 멈춥니다."
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
pause() { read -r -p "Enter를 누르면 창을 닫습니다 " _; }
if [ ! -d node_modules ]; then
  echo "처음 한 번 — 의존성을 설치합니다"
  pnpm install --frozen-lockfile || { echo "설치 실패 — 위 글을 세션에 붙여 주십시오"; pause; exit 1; }
fi
pnpm build:review || { echo "검토 빌드 실패 — 위 글을 세션에 붙여 주십시오"; pause; exit 1; }
node scripts/review-serve.mjs || { echo "견본 앱을 띄우지 못함 — 위 글을 세션에 붙여 주십시오"; pause; exit 1; }
