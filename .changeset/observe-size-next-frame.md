---
"kriedombu-ui": patch
---

크기를 재는 부품이 크기 감시(ResizeObserver) 알림을 받은 그 자리가 아니라 다음 그림에서 다시 잽니다. 느린 리눅스 웹킷에서 창을 열 때 「ResizeObserver loop completed with undelivered notifications」 오류가 나던 것을 막습니다.

- 대상: `ButtonGroup`(쌓기) · `SummaryPanel` · `Disclosure`(좁은 폭 접기) · `LinkCard` · `TextLink` · `Truncate`(잘림 풍선) · `SplitPane` · `Rail` · 차트 폭 · 선택 칸 잘림 · `useWidth` · 쪽 변수(`--kui-header-h` · `--kui-float-h` · `--kui-top-h`) · `StickyBar` · 창 본문 스크롤 표시 · 서랍(폭이 넓어지면 닫힘)
- 크기가 바뀐 뒤 한 그림(약 16ms) 늦게 따라갑니다. 보이는 꼴과 API는 그대로입니다
