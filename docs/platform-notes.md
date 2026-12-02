# 플랫폼 후보 기록

**기준 보일러플레이트 버전**: `v0.6` · 커밋 `c381113` · 트리 `65a07b1` — `~/Documents/외주/fullstack-boilerplate-user-web` 에서 `git archive`(2026-11-26). 첫 커밋은 겹친 셋(`.gitignore` · `CLAUDE.md` · `docs/platform-notes.md`)을 뺀 파일이 태그와 바이트까지 같다 · 워크플로 판 `cfc726a`(팩토리 커밋 — 2026-11-25)

보일러플레이트를 개선할 만한 것을 그 자리에서 한 줄씩 남긴다. W8 역반영이 원료로 읽는다.

- 사본 검사 `scripts/check-copies.mjs` — HeroUI · react-aria · React가 두 벌 설치되면 문맥과 토스트 저장소가 갈린다. 앱의 게이트에 넣을 만하다(2026-11-26 · 64)
- `scripts/lib/server.mjs`가 `KUI_SOURCE=pack`이면 레포 밖 묶음 앱(`pnpm pkg:app` — `pnpm pack`을 설치한 견본)에서 서버를 띄운다 — 모든 브라우저 검사가 환경 변수 하나로 「설치한 묶음」을 잰다. 패키지를 내는 보일러플레이트라면 같은 스위치가 쓸모 있다(2026-11-27 · 첫 일 3절 7)
- pnpm `beforePacking`(`.pnpmfile.mjs`)으로 묶음 package.json만 줄이면 package.json 하나를 앱과 패키지가 함께 써도 `pnpm audit --prod`가 앱 의존성을 계속 잰다 — 잠금 파일에 `pnpmfileChecksum`이 생긴다(2026-11-27)
- react-aria 토스트 자리는 토스트가 뜰 때 생겨 F6 랜드마크에 등록되지 않는다 — HeroUI 3.2.6의 `Toast.Provider`를 쓰는 앱도 F6이 안 된다(2026-11-26 · 64에서 실측)
- 게이트 스크립트가 부품 파일을 바로 부른다 — `scripts/check-tokens.mjs` ← `components/kit/placeholder-tone.ts`, `scripts/flow/page-count.mjs` ← `components/kit/list-query.ts`. 잎이 그 부품을 바꾸거나 지우면 검사가 불러오기에서 깨진다. 이 레포는 page-count를 패키지 101 `pageCountOf`로 바꾸고, check-tokens 0절은 함수가 있을 때만 재고 없으면 까닭을 찍게 했다(2026-11-28 · 짝 걷기)
- 잔재 검사 5(프리셋 대장)는 프리셋을 쓰지 않는 잎에서 맞지 않는다 — 이 레포는 「견본 화면 대장」으로 바꿨다: 대장 줄(주소 · `steps`) ↔ 화면 파일(page.tsx) ↔ 시험 파일 ↔ 셸이 부르는 부품, 그리고 걷은 경로(`app/_base` · `app/presets.css` · `lib/presets`)가 다시 생기거나 불리면 빨강. 보일러플레이트도 「화면 대장」 꼴로 두면 프리셋을 걷은 잎이 검사를 버리지 않는다(2026-11-28)
- 서버 계약이 없는 잎(디자인 시스템 견본)은 HTTP 목(`app/api` Route Handler)을 걷고 견본 연결층(`_sample/server-api.ts` 조회 · `client-api.ts` 명령)이 예전 주소 꼴을 이름으로 삼아 `lib/mock` 처리기를 같은 실행에서 부르면 화면 코드를 거의 고치지 않고 걷힌다 — 목 틀 `lib/mock/run.ts`(강제 상태 · 한 시도 한 키 · 처리 중 늦춤), 서버 조회는 `connection()`으로 요청마다(빼면 일반 빌드가 미리 그리기로 굳어 `useSearchParams` 빌드 오류), 검토 막대 사용자는 쿠키 `kui-user`(검토 모드에서만 읽음), 「처음 상태로」는 다시 읽기. 검토 막대 높이가 바뀌면 화면1-10 「뒤로 같은 자리」 시험이 40 어긋난다(추정 — 스크롤 복원이 막대 높이에 걸림)(2026-11-28 · 결정 97)
- `check-tokens` 0절(보일러플레이트 「자리표시 색 고르게」 — 색 번호 함수 placeholder-tone.ts에 기댐)은 그 함수가 없는 잎에서 늘 건너뛴다 — 이 레포는 결정 96대로 89 자리표시를 견본 화면에서 그려 재는 검사(역할 변수 · 글 4.5 · 그림 3 · 페이지와 갈림 × 범위 × 모드, 건너뜀 없음)로 바꿨다. 보일러플레이트도 자리표시를 그린 화면을 재면 함수가 바뀌어도 검사가 남는다(2026-11-28)
- 시험의 「붙은 뒤」 신호를 앱 뿌리 표시로 바꿨다 — `main`의 React 키(`__react…`)는 하이드레이션 렌더 단계에 붙어 커밋 · 효과 전이고, react-aria `useIsSSR`(useSyncExternalStore 서버 값)가 아직 true라 그 틈(webkit 약 50ms)에 누르면 펼침이 움직임 없이 열렸다(주입 18/18). `app/providers.tsx` `HydratedMark`가 같은 꼴의 저장소가 false로 바뀐 그림의 효과에서 `html[data-kui-hydrated]`를 찍고 `tests/lib.mjs` `hydratedPage` · `hydratedEl` · `untouched`만 붙음을 판정한다(정적 검사 `check:test-waits` ⑥이 다른 시험 파일의 `__react` 글을 막음). 보일러플레이트 견본 앱 · 빈 앱(W4a)도 뿌리에 같은 표시가 있어야 그 시험 도구를 쓸 수 있다(2026-12-01)
- 78 페이지 안 바로가기에 세로(옆 칸 목차) 꼴 — `orientation="vertical"`이면 한 줄에 하나 · 지금 구역 `aria-current="location"`(제목 윗변이 `scroll-padding-top` 줄을 지난 마지막 · 쪽 끝이면 화면 안 해시 구역) · 꼴은 81 지금 위치와 같은 역할. 문서 쪽(소개 · 긴 설정 쪽)의 왼쪽 목차를 앱마다 손으로 만들지 않게(2026-12-01 D4-1 · `/guide`)
- 부품이 받은 `data-*`를 펼친 뒤에 제 `data-slot`을 적으면 부르는 쪽이 넘긴 이름이 조용히 사라진다(66 CommandResult → RetryButton) — 제 이름을 `domProps(받은 것, "이름")`의 둘째 인자로 주고 정적 검사 `check:slots`가 「받은 속성 펼침 뒤의 data-slot」을 막는다. 보일러플레이트의 `components/kit`도 같은 꼴이면 같은 검사가 쓸모 있다(2026-12-01 D8 후속)
- 붙은(sticky) 머리글이 내리면 얇아지는 꼴은 흐름 안 높이가 줄어 브라우저 스크롤 고정이 scrollY를 고친다(240 → 224). 부모에 `overflow-anchor: none`(Chrome 안내)은 부모가 셸이면 셸 전체 고정이 꺼져 뒤로 가기 자리를 잃는다(파이어폭스 300 → 22) — 얇아진 만큼 아래 바깥 여백을 같은 움직임으로 더해 흐름 안 높이를 그대로 두면 둘 다 맞는다(2026-12-01 D8 후속 · 80)
- 시험기에 `REPEAT=n`(고른 줄 n벌을 동시 수 그대로 한 명령 안에서) — 새 시험 · 고친 시험을 부하로 되풀이하는 규칙(사용자 규칙 5)을 시험기 하나로. 보일러플레이트의 흐름 시험기에도 같은 스위치가 쓸모 있다(2026-12-01 D8 후속)
- 날짜 · 시각 글을 런타임 ICU(`Intl.DateTimeFormat` · `toLocaleDateString` · `DateFormatter` · react-aria 구획의 literal)에 맡기면 서버(Node)와 브라우저의 ICU · CLDR 판이 다를 때 붙이기가 깨진다(CLDR 49 한국어 날짜 「2026/11/25」 · Homebrew Node는 시스템 ICU 79에 링크 — 공식 nodejs.org 바이너리는 ICU 78). 보이는 꼴을 시스템이 만들고(`literalText` · `timeText`) 린트 `no-restricted-syntax`가 막는다. 보일러플레이트 화면 코드에도 같은 린트가 쓸모 있다(2026-12-03 Node 26)
