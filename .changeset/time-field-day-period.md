---
"kriedombu-ui": patch
---

TimeField의 오전/오후 구획 글을 시스템 문구로 그립니다 — 지금까지는 react-aria가 브라우저의 `Intl`로 만든 글을 그대로 그려, 오전/오후를 「AM · PM」으로 내는 브라우저 빌드(리눅스 웹킷 한 기계에서 확인)에서는 서버 HTML(「오후」)과 첫 그림(「PM」)이 갈려 React 붙이기 오류(#418)가 나고 값이 12시간 어긋났습니다.

- 오전/오후 구획의 글 · 읽는 글(aria-valuetext)과 시 구획의 읽는 글(「오후 2시」 · 「14시」)을 `copy.time`(`am` · `pm` · 새 `hourUnit`)으로 만듭니다
- 오전/오후 구획에 친 글자(「오」 — 한글 입력기 조합 포함)를 시스템 글과 먼저 맞춥니다 — 브라우저 글과 상관없이 같은 동작입니다

보이는 꼴과 API는 그대로입니다. 문구를 덮어 쓰는 앱(`CopyProvider`)은 `time.hourUnit`을 함께 줄 수 있습니다.

린트 규칙 `kui/no-runtime-date-format`이 글 없이 닫힌 `<DateSegment />`도 잡습니다 — react-aria의 런타임 `Intl` 글을 그대로 그리는 꼴입니다.
