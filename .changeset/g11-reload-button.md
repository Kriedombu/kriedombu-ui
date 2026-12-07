---
"kriedombu-ui": minor
---

화면 새로고침 단추를 더했습니다(결정 161 · 빈틈 G11).

- `ReloadButton` — 누르면 지금 주소(질의 · 조각 그대로)의 문서를 다시 엽니다(`window.location.reload()` — JS 묶음 · 클라이언트 상태도 새로). 동작이라 `button`이고 글 「화면 새로고침」(`copy.command.refresh`) · 테두리 꼴 · 하는 일은 고정, 크기만 `size`(`md` · `sm`)로 고릅니다. 지금 주소 링크(`<a href>` · `TextLink`)로 새로고침을 그리지 마십시오(Carbon Link 「Do not use links for actions」 · WAI-ARIA APG Button).
- `CommandResult`에 `reload: true` — 다시 해도 소용없는 실패(모르는 거절 · 예상 밖 응답)에 결과 창이 다시 시도와 같은 자리 · 같은 크기(`sm`)로 「화면 새로고침」을 그립니다(자리 이름 `command-reload`). `retry`와 함께 둘 수 없습니다 — 형이 막습니다.
- 앱이 `action`에 넣던 손수 만든 새로고침 링크 · 단추는 `reload: true`로 바꾸면 됩니다. `usePathname()`으로 만든 주소는 질의를 버려 다른 주소로 가므로 쓰지 마십시오.
