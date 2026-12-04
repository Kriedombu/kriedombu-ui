---
"kriedombu-ui": minor
---

`kriedombu-ui hook stop`이 그린 쪽을 이 앱의 서버에서만 잽니다 — 떠 있는 이 앱의 `next dev`(`.next/dev/lock`)를 쓰고, 없으면 `next build` 뒤 빈 포트에 `next start`를 띄워 재고 끕니다. 빌드가 실패하면 끝내지 못합니다. `render.baseURL`은 더 쓰지 않습니다(그 주소에 떠 있는 서버가 이 앱인지 알 수 없음). 재지 못한 render는 한 번 막고, `stop_hook_active`면 막지 않습니다.
