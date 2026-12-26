---
"kriedombu-ui": patch
---

`Popover`(`isNonModal`)의 바깥 누름 닫기를 React Aria `useInteractOutside`와 같은 규칙으로 맞춥니다(쓰는 앱 요청). 맨 위 층 표지(`data-react-aria-top-layer` — 알림 영역 · 앱이 카드 위에 띄운 층) 안 누름과 가운데 · 오른쪽 버튼 누름은 바깥으로 세지 않아 카드가 열린 채 남습니다. 카드 안 Select 목록처럼 위에 연 겹침이 있으면 바깥 누름은 맨 위 겹침(목록)만 닫고 카드는 남습니다.
