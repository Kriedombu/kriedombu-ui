---
"kriedombu-ui": patch
---

서버와 브라우저의 ICU 판이 달라도 17 DateField · 26 TimeField · DateRange의 첫 그림이 깨지지 않습니다.

- 구획 사이 글을 런타임 ICU에 맡기지 않습니다 — 날짜는 점 하나(`2026.11.25`), 시각은 `오전 9:05`. CLDR 49(ICU 79 — Homebrew Node 26 등)가 한국어 숫자 날짜를 `2026/11/25`로 바꿔, 서버 HTML과 브라우저(CLDR 48)의 첫 그림이 갈려 React #418이 나던 결함을 고쳤습니다. 겉모양은 그대로입니다.
- `timeText`도 ICU 없이 같은 글(`오전 9:05`)을 만듭니다.
