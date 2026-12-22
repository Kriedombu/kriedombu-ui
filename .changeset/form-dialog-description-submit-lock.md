---
"kriedombu-ui": minor
---

`FormDialog`에 `description`(제목 아래 한 줄 설명 — 다이얼로그의 설명 `aria-describedby`로 읽힘 · `--kui-x` 크기 · `muted` 색)과 보내기 잠금 `isSubmitDisabled` · `disabledReason`을 더했습니다. 잠그면 저장 버튼 누름과 필드의 Enter 모두 `onSubmit`을 부르지 않습니다. 이유를 주면 페이지 템플릿 주요 액션의 `disabledReason`과 같은 패턴로 — 저장 버튼 아래 보이는 글이 서고, 버튼은 흐린 채 포커스를 받아 이유와 함께 읽힙니다(이유가 없으면 비활성 버튼). 페이지 템플릿 주요 액션의 모양 · 동작은 바뀌지 않았습니다.
