---
"kriedombu-ui": minor
---

화면 아래 고정 막대가 쓸 수 있는 화면 높이를 줄입니다 — 새 쪽 변수 `--kui-bottom-h`(결정 161 G14 · WCAG C43).

- `--kui-bottom-h` = 화면 아래에 고정한 막대의 쉬는 높이 합(막대 + 띄움 · 화면 글쇠판 올림은 뺌). `--kui-screen-h`가 그만큼 줄고(`calc(100dvh - var(--kui-bottom-h))`) 문서 끝 여백은 `html { padding-bottom }` 한 곳에 생깁니다. 화면 높이 틀(FocusPage · 오류 쪽 · 목록 옆 상세 · 문서 틀 · 어드민 틀과 옆 막대)이 막대 옆에서 헛 스크롤되거나 아래 끝이 막대에 가리던 것이 풀립니다.
- `StickyBar`(fixed)가 스스로 적습니다. 막대 앞의 자리 div(`data-slot="sticky-bar-space"`)는 걷었습니다. 저장 막대 꼴의 띄움도 자리에 들어갑니다.
- 앱의 아래 고정 막대(검토 막대 등)는 `usePageVar("--kui-bottom-h", ref)` 한 줄로 적기만 합니다 — 막대가 둘이면 합으로 쌓이고 `StickyBar`는 앱 막대 위에 섭니다. 앱 CSS에서 `--kui-screen-h`를 덮거나 `body`에 아래 여백을 두던 우회는 걷습니다(두 번 셉니다).
- `StickyBar`도 `usePageVar`와 같은 장부로 `--kui-float-h`를 적습니다(적는 길 하나 — 서로 지우지 않음). `--kui-float-h`의 뜻은 그대로(막대 윗변 · 글쇠판 올림 포함 — scroll-padding · 토스트).
- `scroll-padding-bottom` · 아래 토스트 자리가 `--kui-bottom-h`도 봅니다.

`PageVar`에 이름 하나를 더했습니다. 앱이 `--kui-screen-h`를 덮지 않았다면 고칠 것이 없습니다.
