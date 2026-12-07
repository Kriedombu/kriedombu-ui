---
"kriedombu-ui": minor
---

제목(`--kui-t`)보다 큰 글 — 표시 단계 셋을 더했습니다(결정 161 · 빈틈 G5).

- 토큰 `--kui-display-7` · `--kui-display-8` · `--kui-display-9`와 그 줄 높이 `-lh` · 자간 `-ls`(28/36 · 35/40 · 60/60 — Radix Themes 글 단계 7 · 8 · 9 그대로). 밀도와 상관없는 한 값이고 `tokens.json`의 `display` 묶음에 있습니다.
- `PageHead size="display"` · 페이지 틀 `header.size: "display"` — 큰 제목(목록 가운데 제목 · 큰 절 제목). 컨테이너(`Container`) 폭 1024 위 35/40, 아래 28/36 · 굵기 700. 기본 `size="page"`는 그대로입니다.
- 쓰는 곳은 닫혀 있습니다 — 히어로 제목 · 배너 표지 글 · 큰 제목뿐. 앱이 표시 단계 토큰 · 클래스를 바로 부르면 조립 린트 `no-raw-font-size`와 `kriedombu-ui check`(덮기 「사」 — 앱 CSS도)가 막습니다.
