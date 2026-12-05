---
"kriedombu-ui": minor
---

상위 이동은 맥락마다 하나 · 제목은 늘 내용 시작선(결정 147). 페이지 틀 `header.parentLink`(`PageHead parentLink` — `{ href, label }`)가 제목 위 자기 줄에 상위 화면 링크를 그림(웹 셸 · 폭과 상관없이 같은 꼴 · 인쇄 빠짐). 어드민 셸(상단바 현재 위치)은 넘기지 않고 `SetCrumb parentHref`로 바로 위 칸 주소(온 목록의 조건)를 바꿈. 옛 `header.back` · `PageHead back`은 같은 자리에 그리고 v0.5에서 걷음. 렌더 검사(`kriedombu-ui/testing`) ⑥ 「상위 이동 둘」 — 보이는 현재 위치와 머리 상위 링크가 함께 있으면 위반. `DocumentPage` 앱 바 뒤로는 그대로.
