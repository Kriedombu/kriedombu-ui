# 플랫폼 후보 기록

**기준 보일러플레이트 버전**: `v0.6` · 커밋 `c381113` · 트리 `65a07b1` — `~/Documents/외주/fullstack-boilerplate-user-web` 에서 `git archive`(2026-11-26). 첫 커밋은 겹친 셋(`.gitignore` · `CLAUDE.md` · `docs/platform-notes.md`)을 뺀 파일이 태그와 바이트까지 같다 · 워크플로 판 `cfc726a`(팩토리 커밋 — 2026-11-25)

보일러플레이트를 개선할 만한 것을 그 자리에서 한 줄씩 남긴다. W8 역반영이 원료로 읽는다.

- 사본 검사 `scripts/check-copies.mjs` — HeroUI · react-aria · React가 두 벌 설치되면 문맥과 토스트 저장소가 갈린다. 앱의 게이트에 넣을 만하다(2026-11-26 · 64)
- `scripts/lib/server.mjs`가 `KUI_SOURCE=pack`이면 레포 밖 묶음 앱(`pnpm pkg:app` — `pnpm pack`을 설치한 견본)에서 서버를 띄운다 — 모든 브라우저 검사가 환경 변수 하나로 「설치한 묶음」을 잰다. 패키지를 내는 보일러플레이트라면 같은 스위치가 쓸모 있다(2026-11-27 · 첫 일 3절 7)
- pnpm `beforePacking`(`.pnpmfile.mjs`)으로 묶음 package.json만 줄이면 package.json 하나를 앱과 패키지가 함께 써도 `pnpm audit --prod`가 앱 의존성을 계속 잰다 — 잠금 파일에 `pnpmfileChecksum`이 생긴다(2026-11-27)
- react-aria 토스트 자리는 토스트가 뜰 때 생겨 F6 랜드마크에 등록되지 않는다 — HeroUI 3.2.6의 `Toast.Provider`를 쓰는 앱도 F6이 안 된다(2026-11-26 · 64에서 실측)
- 게이트 스크립트가 부품 파일을 바로 부른다 — `scripts/check-tokens.mjs` ← `components/kit/placeholder-tone.ts`, `scripts/flow/page-count.mjs` ← `components/kit/list-query.ts`. 잎이 그 부품을 바꾸거나 지우면 검사가 불러오기에서 깨진다. 이 레포는 page-count를 패키지 101 `pageCountOf`로 바꾸고, check-tokens 0절은 함수가 있을 때만 재고 없으면 까닭을 찍게 했다(2026-11-28 · 짝 걷기)
- 잔재 검사 5(프리셋 대장)는 프리셋을 쓰지 않는 잎에서 맞지 않는다 — 이 레포는 「견본 화면 대장」으로 바꿨다: 대장 줄(주소 · `steps`) ↔ 화면 파일(page.tsx) ↔ 시험 파일 ↔ 셸이 부르는 부품, 그리고 걷은 경로(`app/_base` · `app/presets.css` · `lib/presets`)가 다시 생기거나 불리면 빨강. 보일러플레이트도 「화면 대장」 꼴로 두면 프리셋을 걷은 잎이 검사를 버리지 않는다(2026-11-28)
