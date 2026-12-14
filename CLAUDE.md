## 워크플로 (이 지시문의 다른 줄보다 앞선다)
- 원문: ~/Documents/ddd/ddd-question-factory/guides/수주-워크플로.md, 같은 폴더 사이클-워크플로.md.
  시작하기 전에 둘 다 처음부터 끝까지 읽는다. 이 지시문과 요약은 원문을 대신하지 않는다.
- 데모든 실수주든 모든 단계를 원문 순서대로 한다. 단계, 재료, 사람이 고르는 일을
  빼거나 줄이거나 합치거나 순서를 바꾸지 않는다. 그러자고 권하지도 않는다.
- 시간, 마감, 데모라는 이유는 줄일 근거가 아니다. 일정이 넘치면 넘친다고만 알린다.
- 지시문과 원문이 어긋나면 시작할 때 두 줄을 나란히 보이고, 기본은 원문이다.
  예외는 내가 대화에서 그 항목을 짚어 직접 말한 것과 이월 장부에 적힌 내 결정만이다.
  하지 말라는 것(비밀 파일, 배포, push, 남의 레포 고치기 같은 금지)은 이 절로 풀리지 않는다.
- 첫 일: 원문의 단계를 줄 번호와 함께 그대로 옮긴 docs/액션플랜.md를 내고 확인받는다.
  웹 잎에는 docs/워크플로-게이트.md와 docs/디자인-게이트.md를 첫 커밋에 두고
  python3 ~/.claude/hooks/workflow-gate.py --install <레포> 를 한다(파일 꼴은 두 훅의 머리말).
- 단계를 시작할 때마다 그 단계의 원문을 다시 읽고, 에이전트 지시문에는 원문 줄을 그대로 넣는다.
- 사람에게 올릴 때는 원문 줄마다 「했다 / 못 했다」를 적는다.
- 이 절을 잎 CLAUDE.md 맨 위에 그대로 옮긴다.
- **이 레포 예외(2026-11-30 · 결정 102):** 사용자 「이 레포는 웹페이지 구현이 아닌 디자인 시스템 구축을 위한 프로젝트야. 이 프로젝트는 예외로 처리해.」 — 수주 워크플로(제품용)의 단계 · 검사를 그대로 따르지 않는다. 디자인 시스템에 맞는 단계 · 검사를 액션플랜으로 다시 내고 사용자 승인을 받은 것이 이 레포의 순서다. 그 전까지는 지금 순서를 유지한다. 비밀 파일 · 배포 · push · 남의 레포 고치기 금지는 그대로

# CLAUDE.md — kriedombu-ui

@AGENTS.md

이 레포는 웹과 어드민이 같이 쓰는 **디자인 시스템 패키지**다(이월 장부 C-040). 공고를 받은 잎이 아니다. 원격은 `Kriedombu/kriedombu-ui`(비공개 · 결정 105 · 2026-12-01). 버전은 Changesets → `pnpm release --push`(release 줄기 + `v<판>` 태그 · 결정 108) — 첫 버전 v0.1.0 · 지금 v0.9.1(2026-12-14 · 결정 201 — 0.9.0 뒤 남은 용어 결함 · 용어 변경 도구 낱말 경계 · release 951ac2b · master 19663f0 · 아직 쓰는 앱 없음) · 이전 버전 v0.9.0(2026-12-14 · 업계 표준 용어 — 예제 페이지 golden → examples · 매니페스트 키 · 값 · 화면 기본 문구 16키 · 용어 인용 구간 check:terms ⑧ — 결정 200 · release 14d9bf8 · master 8f4480a · user-web 브랜치 d16-kui-0.9.0이 씀(태그 전)) · 이전 버전 v0.8.0(2026-12-12 · 문서 세트 · 성능 · 복원력(오류 화면 · 패널 에러 바운더리 · 하이드레이션 전 제출 막음 · no-implicit-get) · photo.ratio 제거 — 결정 196–199 · release 3c4a583 · master 0d8fab1)을 user-web · admin-web이 씀 · 이전 버전 v0.7.0(2026-12-12 · 스크린 리더 NVDA · VoiceOver 고침 — 결정 174–194 · release 870d716 · master f5d4a39) · 이전 버전 v0.6.1(2026-12-09 · 결함 F17 — 어드민 D13 check:layout에서 짚인 리스트 셀 넘침 · release 939a54d · master 77e879a)을 admin-web v0.8(cb29583 · 2026-12-09 · D13)이 씀 · 이전 버전 v0.6.0(2026-12-08 · 결정 162 누락 기능 G15–G27 · 결함 F7 · F8 · F14–F16 — release e13c189 · master 483373c)을 user-web v0.11(f0dde40 · 2026-12-08 · D13)이 씀(F17 쓰는 곳은 어드민 리스트) · 이전 버전 v0.5.1(2026-12-08 · 결함 F9–F13 — 웹 D12 판정에서 짚인 것 · release a83cc53 · master 1390747) 을 user-web v0.10(1d33af4 · 2026-12-08 · D12)이 씀 · 이전 버전 v0.5.0(2026-12-07 · 결정 161 누락 기능 G 구현 · 린트 구멍 — 태그 커밋 release 12532bb · master 0528eb2)을 admin-web v0.7(e5a8615 · 2026-12-07 · D12)이 씀(F10–F12 쓰는 곳 0이라 0.5.1 옮김 없음) · 이전 버전 v0.4.1(2026-12-07 · 결정 158 · 159 훅 고침 — release 7f97f52 · master 793d9f0)을 user-web v0.9(3161ad3) · admin-web v0.6(811c1ef)이 씀(2026-12-07 태그 · D11) · 이전 버전 v0.4.0(2026-12-07 · 결정 146 · 147 · 154–156 · D10 F1 · F3–F5 — release 4fc2210 · master ef5837e) · 그 앞 v0.3.0(2026-12-05 · D10 — release 961ea65 · master a96d742)을 user-web v0.8 · admin-web v0.5가 씀(2026-12-06 태그) · 그 앞 v0.2.0(2026-12-02 · D9) · 0.1 줄은 유지 줄기 `v0.1.x` — v0.1.2(2026-12-03 · 날짜 세그먼트 글 ICU 독립)를 admin-web v0.4.2 · user-web v0.7.2가 썼다. 데모 앱은 웹 보일러플레이트 `v0.6`에서 파생했다(2026-11-26).

- 순서와 멈춤: `docs/액션플랜-디자인시스템.md`(2026-11-30 승인 · 결정 103 — 이전 버전 `docs/액션플랜.md`는 기록) · 게이트: `docs/디자인-게이트.md`(제품용 워크플로 게이트는 2026-11-30 사용자가 제거) · 결정: `docs/decisions.md` · 권고: `docs/권고-기록.md`
- 조사 원료: `../ddd/b2b-order/ddd-b2b-order-backend/docs/디자인시스템/`
- 읽기만 하는 곳: `../ddd/b2b-order/ddd-b2b-order-web` · `ddd-b2b-order-admin` · `../fullstack-boilerplate-user-web` · `fullstack-boilerplate-admin-web` · 팩토리 · 데모 레포들

## 원칙

1. **시스템이 정하고 화면이 따른다.** 화면이 고르는 것은 색 값 · 밀도 하나 · 배치 셋뿐이다. 잎은 컴포넌트 모양을 오버라이드하지 않는다
2. **지어내지 않고 레퍼런스에서 고른다.** 값 = Radix Themes · 쓰는 규칙 = Carbon · 동작 = WAI-ARIA APG · 접근성 = WCAG 2.2 AA · 토큰 형식 = DTCG 2025.10. 없을 때만 「근거 없음」으로 적고 여쭌다
3. 컴포넌트의 모양은 사용자가 하나씩 판정한다 — 「권고대로」 하나로 묶지 않는다. 삭제는 사용자가 짚은 것만

## 레포 규칙

- 장기 작업 전에 산출물 표(무엇 · 어디 · 형태 · 이번에 나오지 않는 것)를 내고 확인받는다
- 결정은 파일로 — `docs/decisions.md` · CLAUDE.md. 대화에서 정한 것도 그날 파일에 적는다
- 검토 요청은 맨 위에 프로젝트 경로 · 열 파일 · 실행 명령을 적는다
- 사용자가 지우거나 보관한 작업, 이전에 실패한 회차는 근거 · 예시로 쓰지 않는다
- 워크플로는 팩토리 `guides/수주-워크플로.md`를 따른다
- 새 화면 · 기능은 「브라우저 점검 목록」에서 해당 항목을 골라 흐름을 붙인다 — 컴포넌트 품질 항목(키보드 · 포커스 · 확대 · 다크 · 동작 줄이기 · 강제 색상 등)만. 앱 쪽 항목은 뺐다(결정 97)
- 구현 단위마다 커밋하고 이어서 진행한다 — 사람 손이 필요할 때만 멈춘다(2026-11-25 사용자 「2 가」 · 장부 C-011)
- 컴포넌트 코드는 이 폴더에서 연 새 세션이 쓴다. 설계까지는 ddd-b2b-order-backend의 총괄 세션이 한다(2026-11-25 사용자 「1 가」)
- 컴포넌트는 `components/`에 둔다(디자인 게이트가 보는 위치)
- 다음 프로젝트에 넘길 것은 `docs/decisions.md`에 `[이월]` 표시
- 게이트 판정은 `rtk proxy` 원시 종료 코드 · 새 검사는 위반 주입 → 실패 → 원복 → 통과
- 측정하지 못한 것은 「확인 못 함」, 추정은 「추정」. 비밀 파일은 열지 않는다

## 스택과 관례

- Next 16.5.0 App Router · React 19.2.8 · HeroUI 3.2.6(Provider 없음) · react-aria 3.52.1 · react-aria-components 1.21.1 · Tailwind 4.3.3 · pnpm 11.24.0 · Node 26.13.1(2026-12-03 — 24 → 26 LTS · 26 줄 마지막 보안 버전). 피어는 이 버전으로 테스트한다(첫 일 여쭐 것 3)
- 데모 앱은 패키지를 `kriedombu-ui`로 import한다(`@/components/…`로 안쪽 파일을 import하지 않는다 — 린트). `components/`는 패키지만. 보일러플레이트에서 온 컴포넌트(`app/_base/` 54 · `app/presets.css` · `lib/presets`)는 짝을 확인하며 모두 제거했다(2026-11-28 — `docs/보일러플레이트-짝.md`). 다시 생기거나 import되면 잔재 검사 5가 실패
- 데모 데이터는 정적 값(`lib/mock`)으로만 — HTTP 목 API · 목 리셋 · 테스트 로그인은 뺐다(결정 97). Server Actions · Next 데이터 캐시를 쓰지 않는다. 상태 강제(`?state=`)는 개발 서버와 `pnpm build:review`에서만
- 보일러플레이트는 역반영으로만 바뀐다. 이 레포에서 만들거나 고친 플랫폼성 코드는 그 자리에서 `docs/platform-notes.md`에 한 줄
- UI 문구는 `components/copy/ko.ts` 한 곳(패키지)과 데모 앱의 문구 파일. 합니다체 · 물결 없음

## 파생 기록

| # | 체크리스트 항목 | 이 레포 |
| --- | --- | --- |
| 1 | 파생 | `git archive v0.6`(2026-11-26) — 186파일 가운데 겹친 셋 말고 183이 바이트까지 같음 |
| 2 | 기준 태그 · 이월 | `docs/platform-notes.md` 머리 · `docs/이월.md`(24건 · 06:12 확인) |
| 3 | 참고용 원격 | 하지 않음 — 원격은 `Kriedombu/kriedombu-ui`(비공개 · D7 · 결정 105) |
| 4 | 이름 | `kriedombu-ui` |
| 5 | 프리셋 | 제거(2026-11-28) — 셸은 패키지 템플릿 `SiteFrame` · `AdminFrame` · `PlainFrame`(D10 ④ — `app/(sample)/_sample/web-shell.tsx` · `admin-shell.tsx` · `screens/(bare)/layout.tsx`) · 화면은 페이지 템플릿 일곱. 잔재 검사 5는 샘플 화면 레지스트리(`app/(sample)/_sample/registry.ts`) 검사로 바꿔 남김 |
| 6 | 템플릿 전용 지우기 | `scripts/lib/template-only.mjs` 두 목록 그대로 지움 |
| 7 | 계약 바꾸기 | 컴포넌트 공개 API · 토큰 이름(`contract/openapi.yaml`) — W1. 데모 목 API 계약은 뺐다(결정 97) |
| 8 | 이 파일 잎 버전 | 이 섹션과 「스택과 관례」 |
| 9 | 리서치 · 첫 화면 · 파비콘 | 리서치는 시안 판정 승인으로 닫힘 · 첫 화면은 컴포넌트 목록(`/` — Atomic Design 단계별 · 행마다 W2 판정 · 단계는 레지스트리 행의 `layer` · 판정은 `docs/W2-컴포넌트판정.json`) · `app/icon.svg` |
| 10 | `pnpm gate` | 컴포넌트 중심으로 다시 씀(D1 · 2026-11-30) — 대상은 샘플 화면 레지스트리(`app/(sample)/_sample/registry.ts`) · 컴포넌트 목록(`app/(kui)/parts/_registry`) · 상태(`states.ts`)에서 만든 경로(`scripts/lib/paths.mjs`). 46단계: 정적 30(gate:fast · residue · terms · rules-doc · layers · usage · manifest · part-tables · checklist · test-waits · audit · derive · contract · contract-kui · fixtures · tokens-src · theme · copies · classes · token-values · has · screen-height · short-classes · overrides · kit · exports · slots · outer-margin · native-width · pkg) → 검토 빌드 → 패키지 앱(`pkg:app` — 위치는 worktree 경로마다 다름 · `KUI_PACK_DIR`) → 예제 페이지 독립 실행 앱(`check:examples-app`) → judgement(사본 ↔ 패키지) → 브라우저 10(layout · a11y · parts · common · browser-items · visual · weights · card-width · accent-area · render-kit) → 일반 빌드 → tokens. D1에서 flow · capture · same-destination · sentry · headers · server · review-off · review-pack을 뺐고(35단계) D2에서 `check:layers`(단계 · W2 컴포넌트 판정 파일)를 더함. D4에서 `check:usage`(컴포넌트마다 사용법 · 가이드 `/guide` · 패키지 README — 계약 대조)를 더함(D5에서 코드 예를 레포 밖 임시 폴더에서 tsc로 컴파일 · 코드 예가 import하는 바깥 패키지 ↔ 설치 줄 대조를 더하고 원본 파일 정규식 대조는 제거) · 컴포넌트 테스트는 캔버스 보기(요청 헤더 `x-kui-view: canvas` — 사용법 블록 없음)에서 돈다. D6에서 `check:exports`("use client" 컴포넌트의 점 붙은 하위 컴포넌트마다 이름 내보내기)를 더함. D8 후속에서 `check:slots`(받은 속성 펼침 뒤의 data-slot — 제 이름은 `domProps(받은 것, "이름")`)를 더하고 `check:usage` ⑪(JSDoc `@root` 루트 컴포넌트가 docs/getting-started.md 5절 · 가이드 root에)과 `check:parts`의 `REPEAT=n`(고른 테스트 n회 — 부하 되풀이)을 더함. D1 끝 전체 실행 1회(2026-12-01)에서 `check:part-tables`(컴포넌트 페이지마다 판정 표 종류 넷 · 그림 기준 조각 — 브라우저 단계에서야 걸리던 것을 정적으로)를 더함. D3에서 `check:visual`의 기준을 바꿈 — 승인 데모(`컴포넌트-데모.html` · 제거) 대조 · 짝 표 · 판정된 차이 목록 대신 마지막으로 승인한 컴포넌트 페이지(`/parts/<slug>` 캔버스 보기) 요소 스크린샷(섹션 · 섹션 밖 덩어리)이 기준: sha256 목록 `research/기준-이미지/기준.sha256.json`만 커밋 · PNG는 레포 밖 캐시 · 16조합(촘촘 × 테마 4 × 너비 2 × radius 2) · 다르면 임계값(RATIO 0.002 · PIXEL 0.1 · SIZE 0)을 넘을 때 실패 + 차이 그림 → 사람이 본 뒤 `pnpm visual:approve <회차 폴더…>` · 캐시가 비면 `pnpm visual:restore` · 전체 실행 1회 약 1,130초(4페이지 · 옛 약 9,000초 — 05 「D3 스크린샷 비교 기준 바꿈」). 샘플 화면(템플릿 · 페이지)은 배치 + 접근성 + 화면 테스트. 긴 단계는 샤드 환경 변수(`LAYOUT_PART` · `A11Y_PART` · `PART` · `TPART` · `BROWSER_PART` · `VISUAL_PART` · `COMBOS`)로 나눠 돌 수 있고 gate는 한 번에 돈다. D10 ②에서 `check:kit`(컴포지션 린트 · bin check · 훅 · 측정기 테스트 · lint-data --check)와 `check:render-kit`(렌더 검사 도우미 — 고정 페이지 · bin render · 샘플 화면 14)을 더함. D10 ③에서 `check:outer-margin`(컴포넌트 루트 클래스의 0 아닌 margin — 부모 컴포넌트 컨텍스트 · 번짐 · 이유 붙은 `kui-allow outer-margin` 말고 실패)을 더함. D10 ④에서 단계 수는 그대로(43) — `check:layers` ④(템플릿 단계는 「템플릿」 그룹만 · 「템플릿」은 템플릿)과 ⑥(components/templates가 내보낸 템플릿 = 「템플릿」 행 이름) · ⑦(템플릿 컨테이너 이름에 `kui` 없음 — 안쪽 `@container kui`를 가로채지 않게), `check:usage` ⑫(템플릿 선택 안내 = 내보낸 템플릿 · 예제 페이지는 레지스트리 경로 · docs/templates.md 표 같은 값(결정 196 — 앞은 README 표 같은 글) · 린트 안내가 페이지 템플릿을 가리킴), 컴포지션 린트 `no-page-skeleton`(lint · kit — 템플릿 밖 main · 셸 · 헤더 · 사이드 내비게이션 · Container · PageHead), 템플릿 슬롯 형 테스트 `tests/types/templates.tsx`(`@ts-expect-error` — typecheck)을 더하고 `check:residue` 셸 검사를 SiteFrame · AdminFrame · PlainFrame으로 바꿈. D10 ⑤에서 `check:manifest`(컴포넌트 매니페스트 `components/manifest` — 계약 · 레지스트리 · 사용법 · 컴포지션 필드에서 다시 만든 것 = 커밋한 것 · 계약 컴포넌트마다 하나 · 컴포지션 필드 이름 · 코드 예 셋이 컴파일 · 컴포지션 린트 통과 · 예제 페이지 레지스트리 ↔ 파일 ↔ 샘플 화면 레지스트리 ↔ 경로 지도 · 앱 AGENTS.md 샘플 경로)를 더함(44단계) — `check:pkg` ⑩(패키지 파일에 매니페스트 · 예제 페이지 · AGENTS.md)과 `check:residue` 5(화면 파일 위치에 `app/examples`) · `check:usage` ⑬(사용법 추가 코드 예)도. D10 ⑥에서 `check:examples-app`(예제 페이지 10을 패키지 앱 옆 독립 실행 앱 — docs/getting-started.md 2 · 4 · 5절 그대로(결정 196 — 앞은 README 절) · 데모 레이아웃 없음 — 에 넣고 next build 0 · 패키지 원본의 useSearchParams는 제 Suspense 경계 · 훅은 JSDoc 안내)를 더함(45단계) — `check:usage` ⑭(문서 코드 예를 앱 린트 형식 eslint-config-next + kuiLint로 · 매니페스트 후보도 같은 거름)과 ⑮(useSearchParams 코드 예는 Suspense 경계를 보임)도. HTTP 목 API · 앱 흐름을 검사하던 항목은 결정 97로 뺌. 새 gate 전체 실행 1회 0(2026-12-01 D1 끝 · 한 호출 한 샤드 · 브라우저 동시 2 · 합 약 10,150초). 스팀덱 맞추기(2026-12-04 · 결정 134)에서 `check:native-width`(너비를 묶지 않은 네이티브 input · textarea · select)를 `check:outer-margin` 뒤에 더함(46단계) · `check:test-waits` ⑮–⑳ · 직접 쓴 ResizeObserver 린트(`observeSize`만). 리눅스 테스트는 스팀덱이 샤드를 나눠 동시에 검사(결정 126 · 133). D10 ⑥ 둘째 묶음(결정 137)에서 `check:examples-app`의 빌드를 패키지 bin `hook stop`(이 앱을 스스로 빌드 · 빈 포트에 띄워 render)으로 바꿈 · `check:kit`에 hook stop 테스트 둘 · `check:test-waits` ㉑(networkidle은 이유 주석이 있을 때만 · 결정 135). 결정 140(2026-12-05)에서 gate의 `gate:fast` 한 줄을 그 안의 단계로 펼침(48단계 · 정적 32) — `gate:fast`(커밋 전) = 정적 32 − `check:part-tables`(사람 승인 대기) · `scripts/gate-run.test.mjs`가 대조. 결정 142(2026-12-05)에서 `check:test-waits` ㉒(axe는 `tests/axe.mjs` axeViolations 하나 — 검사 전 앱 요청 · 옮김 조용함 `appQuiet`)를 더함. 결정 161 전체 실행 1회(2026-12-07)에서 `check:weights-css`(굵은 글 검사 ① CSS만 — WEIGHTS_STATIC=1)를 정적 단계 `check:native-width` 뒤에 더함(49단계 · 정적 33 — 브라우저 단계에만 있던 정적 검사가 커밋 전에 돌지 않아 G1 푸터 열 제목이 전체 실행 1회 뒤에야 걸림). 단계별 원시 종료 코드는 `docs/게이트-기록.md` |
