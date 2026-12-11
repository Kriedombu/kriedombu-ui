---
"kriedombu-ui": patch
---

NVDA가 빈 자리를 「빈줄」로 읽던 것을 고쳤습니다(결정 189).

- `CommandResultSlot`은 초점을 옮길 때(`show(결과, { focus: true })`)만 `tabIndex={-1}`을 달고 초점이 떠나면 뗍니다. 앱이 이 자리에 직접 `focus()`를 부르던 곳은 `show`의 `focus`로 바꿔야 합니다.
- 탭이 모두 막힌 `Tabs`의 빈 판에는 초점이 서지 않습니다.
