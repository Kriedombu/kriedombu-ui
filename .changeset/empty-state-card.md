---
"kriedombu-ui": minor
---

`EmptyState`에 `variant="card"`를 더했습니다. 바탕 · 테두리 · radius · 안쪽 여백이 `Panel`과 같은 서피스(바탕 `surface` · 1px 실선 `separator` · `--kui-card-r` · `--kui-card-p`)라, 패널이 늘어선 페이지에서 페이지 전체의 빈 상태가 「채워질 칸」으로 보이고, 패널과 나란히 두면 글 시작선이 같습니다. 글은 `box`와 같고, 강제 색상에서도 둘레 선이 보입니다. 다른 서피스(패널 · 얼럿 · 표 칸) 안에서는 `box`처럼 테두리 · 바탕을 떼고, 렌더 검사(`checkRender`)는 겹침을 그대로 「서피스 안 서피스」로 경고합니다. 기본값 `box`와 `line`의 모양은 바뀌지 않았습니다.
