---
"kriedombu-ui": patch
---

`hook stop`이 띄우는 빌드에 환경을 넘길 수 있습니다 — package.json `"kriedombu-ui".render.env`(결정 159 · D10 F6).

- `next dev`가 떠 있지 않으면 훅은 `next build` → `next start`로 이 앱을 띄웁니다. `render.env`(이름 → 글)를 그 둘에 함께 넘깁니다. 예: `{ "NEXT_PUBLIC_REVIEW": "1" }`.
- 검토 · 시험 빌드에서만 로그인을 여는 앱은 이 자리에 그 환경을 적으면, 준비 모듈(`render.setup`)이 로그인한 뒤 화면을 잽니다. 전에는 일반 빌드라 로그인하지 못해 끝낼 때마다 「재지 못함」으로 막았습니다.
- 값이 글이 아니거나 이름이 환경 변수 꼴이 아니면 막습니다. 떠 있는 `next dev`는 그 서버 그대로 씁니다.

API는 더하기만 했습니다.
