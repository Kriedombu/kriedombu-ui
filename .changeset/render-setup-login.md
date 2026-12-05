---
"kriedombu-ui": minor
---

렌더 검사가 로그인 뒤 화면을 잽니다(D10 F4).

- `kriedombu-ui render <주소…> --setup <모듈>` — 재기 전에 준비 모듈(앱 폴더 기준 경로)의 `export default async (page, { baseURL }) => …`를 한 번 부릅니다. 같은 브라우저 문맥이라 로그인 쿠키 · 저장소가 이어집니다.
- `hook stop`은 package.json `"kriedombu-ui".render.setup`을 같은 길로 넘깁니다.
- 준비 모듈이 없거나 실패하면 재지 못함으로 다룹니다(통과로 두지 않음).

render paths에서 로그인 뒤 화면을 빼 두었던 앱은 준비 모듈을 적고 paths에 되돌릴 수 있습니다.
