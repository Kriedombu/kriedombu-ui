// 테스트가 측정하는 때 검사 — 브라우저 테스트(tests/**/*.mjs)이 움직이는 · 굴러가는 중의 값을 측정하는 패턴 넷을 막는다(결정 99 · 05 「불안정한 테스트 · 그림 고침」)
// 근거: Luo 외 2014 · Romano 외 2021(불안정한 테스트의 원인 1위는 비동기 기다림 — 고정 시간 지연보다 「조건이 될 때까지 기다리기」) ·
//   Playwright web-first assertion · expect.poll. 기다리는 공용 도구는 tests/lib.mjs의 t.box · t.still · t.frames · t.settledScroll · t.scrolledTo와
//   tests/overlay-lib.mjs의 settle · shown · openBy
// 패턴(거짓 경보가 적은 것만 — 같은 블록 안의 문장 차례를 TypeScript 구문 나무로 본다. 정규식이 아니다):
//   ① 다이얼로그 · 드로어 · 툴팁 · 메뉴 패널을 waitFor()(보임)만 기다린 뒤 여섯 문장 안의 boundingBox · t.rect 읽기 — 사이에 기다리는 도구가 없으면(들어오는 중의 위치)
//   ② 같은 요소의 scrollTop · scrollLeft 대입이나 .select() 뒤 세 문장 안의 scrollTop · scrollLeft 읽기 — 사이에 t.settledScroll이 없으면(브라우저가 다음 프레임에 굴림)
//   ③ waitForFunction에 약속을 돌려주는 판정(async · new Promise) — 약속 자체가 참으로 계산돼 false로 풀려도 다시 검사하지 않고 끝난다
//   ④ window.scrollTo 뒤 네 문장 안의 클릭(click · dblclick · tap — 페이지 안 함수의 el.click()은 빼고) — 사이에 t.scrolledTo가 없으면(헤더가 줄어드는 0.2초 동안 위치가 옮겨 감)
//   ⑤ (측정하는 때가 아니라 측정하는 값) 이름에 「--k」가 있는 테스트의 몸에 K가 없거나, 설명 글에 「--k」가 있는 t.eq · t.near에 수를 적음 — tests/lib.mjs K(토큰 원본)로
//   ⑥ tests/lib.mjs 밖에 「__react」 글(React 키로 하이드레이션을 판정) — 키는 렌더 단계에 붙어 커밋 · 효과 전(react-aria useIsSSR가 아직 true)이라
//      그 틈에 누르면 펼침이 모션 없이 열렸다(W2 D2 51 · 2026-12-01 주입 12/12). 하이드레이션 확인은 tests/lib.mjs hydratedPage · hydratedEl · untouched로만
//      (근거: React useSyncExternalStore getServerSnapshot — 하이드레이션 동안 서버 값 · react-aria useIsSSR 「hydration 뒤 false」)
//   ⑦ (측정하는 때가 아니라 멈춤) 브라우저를 띄우는 테스트 도구 — scripts/*.mjs · scripts/lib/*.mjs 가운데 `.launch(`를 호출하는 파일이
//      scripts/lib/line-timeout.mjs를 import하지 않거나 runUnit을 호출하지 않음. 안쪽 기다림(page.evaluate · rAF · context.close — 시간 제한 없음)이
//      풀리지 않으면 바깥에 시간 제한이 없어 명령 전체가 소리 없이 멈춘다(부하 30회 중 firefox 1번 · 2026-12-01 · Mozilla 1937118 · Playwright 30399).
//      근거: Playwright Test의 테스트마다 timeout — 단위(행 · 경로 · 페이지)마다 runUnit으로 시간 제한을 두고 넘으면 그 단위 이름으로 실패
//   ⑧ (측정하는 때가 아니라 끊는 위치) 안쪽 기다림의 상한을 공용 WAIT_MS(tests/lib.mjs)보다 작은 수로 적음 — tests/**와 LAUNCH_ROOTS의 테스트 도구에서
//      `timeout: 수` · `timeout = 수`(매개변수 기본값) · `setDefaultTimeout(수)`. 보통 0.15초인 기다림이 부하(load 27 · CPU 8)에서 5초를 넘겨
//      맞는 테스트가 실패가 됐다(date-field 「열린 달력 — axe 0」 settle 5000 · 2026-12-01). 상한은 끊는 위치일 뿐이라 WAIT_MS 하나로 쓰고
//      테스트 하나의 제한(runUnit)이 묶는다(근거: Playwright Test — 동작에는 상한이 없고 테스트 하나의 timeout이 묶음 · https://playwright.dev/docs/test-timeouts).
//      「없음」을 끝까지 기다리는 것은 이름 있는 상수(ABSENT_MS 등)로 — 수를 바로 적지 않는다. WAIT_MS 이상의 수는 막지 않는다
//   ⑨ (실제 시간 쉼 — 톱니) 앱 타이머(지연 · 디바운스 · 저장 흉내 · 토스트 수명)의 앞 · 뒤를 실제 시간으로 측정하던 패턴(tooltip 「200 앞」 ·
//      판정 quantity-field/동1 · banner/기1 2026-12-01)은 모두 실제 시간 쉼(t.wait · waitForTimeout · 판정 표의 쉼)이나 시계를 쥐지 않은
//      연타 · 두번에서 생긴다. 고친 길은 쥔 시계(t.openHeld · t.tick · 판정 표 시각 · 시계)와 쥔 막대(t.holdToasts · 막대쥠)다.
//      남은 쉼은 대부분 「없음」 확인 · 모션 기다림이라 한꺼번에 금지하지 않고 톱니(ratchet)로 묶는다 — 파일마다 쉼 수 · 판정 표의
//      「시계 없이 쉼 · 연타 · 두번을 쓰는 줄」 수가 scripts/lib/real-time-baseline.json보다 늘면 실패. 줄면 통과하고
//      `node scripts/check-test-waits.mjs --update`로 기준을 내린다(올리지는 않는다 — 올려야 하면 기준 파일을 직접 고쳐 검토에 드러나게).
//      근거: Playwright page.waitForTimeout 「Never wait for timeout in production. Tests that wait for time are inherently flaky.」
//      (https://playwright.dev/docs/api/class-page#page-wait-for-timeout) · Playwright Clock(https://playwright.dev/docs/clock)
//   ⑪ (①의 이웃) 포커스를 옮긴 뒤(.focus() · Tab 누름) 여섯 문장 안의 t.rect · boundingBox — 사이에 기다리는 도구가 없으면. 포커스가 건 스크롤을
//      웹킷 · 파이어폭스는 다음 프레임에 한다 — 바로 읽으면 굴리기 전 위치(filter 「포커스 링 2px」 webkit y 856 ≠ 466 · 부하 2026-12-02)
//   ⑩ (새 탭) 수정키(⌘ · Ctrl) · 가운데 클릭으로 새 탭을 여는 테스트 도구(그 글이 있거나 tests/parts · tests/judgement.mjs를 도는 것)는 모든 .launch(를
//      tests/lib.mjs launchOpts(엔진)로 — Playwright 1.62-1.65 headless shell 크로미움에서 새 탭이 이따금 안 열린다(빈 기계에서 checkbox ④ 4/6 ·
//      https://github.com/microsoft/playwright/issues/42142 · 우회 channel "chromium"). 1.66 이상으로 올리면 launchOpts의 그 줄을 제거한다
//   ⑬ (⑨의 이웃 — 흐르는 가짜 시계) tests/lib.mjs 밖의 page.clock.install 뒤 같은 함수에 pauseAt이 없음 — 심은 시계는 멈추기 전까지 실제 시간을 따라 흐른다(쥔 시계는 t.openHeld)
//   ⑭ (치기 — 미룬 포커스) tests/lib.mjs 밖의 직접 치기(.keyboard.type( · .pressSequentially() — 앱이 setTimeout 0 · rAF로 미룬 포커스 이동보다 먼저 치기
//      시작하면 치는 도중 포커스가 옮겨 글이 갈린다(stats-toolbar/시1 끝 칸 「1125.11.26」 2026-12-03). 치기는 t.type · typeInto(tests/lib.mjs focusSettled)로만
//   ⑮ (떠남 경고 — 닫기 경로) runBeforeUnload(page.close({ runBeforeUnload: true }))를 씀 — 리눅스 웹킷은 이 닫기 경로에서 beforeunload 경고 없이
//      닫는 때가 있다(맥 Docker 리눅스 웹킷 16번 중 5번 · 같은 테스트를 새로고침으로 16번 중 0번 · 리눅스 기계 photo-manager UC-92-14 120초 멈춤 2026-12-03).
//      떠남 경고는 새로고침 · 옮김(page.reload · goto)과 page.on("dialog")로 검사한다(61 · 59 테스트와 같은 길)
//   ⑯ (빠르게 두 번 — 위치) tests/lib.mjs 밖의 .dblclick( — Playwright dblclick은 첫 클릭의 위치에 두 번 누른다. 두 클릭 사이 실제 시간이 기계 빠르기를
//      따라 늘면(부하 걸린 리눅스 300-1,000ms) 첫 클릭이 건 모션(81 접기 버튼의 너비 전환)에 둘째 클릭이 옆 것에 닿는다(리눅스 기계 side-nav/동1 2026-12-03).
//      두 번 클릭은 t.dbl · pressTwice(tests/lib.mjs — 둘째 클릭은 요소의 지금 위치로)로만
//   ⑰ (하이드레이션 전 — 페이지 열기) 직접 .goto( — 테스트(tests)와 테스트 도구(LAUNCH_ROOTS)에서 페이지를 연 뒤 하이드레이션(data-kui-hydrated)을 기다리지 않고
//      누르거나 표시를 달면, 부하 걸린 기계에서 하이드레이션 전에 닿는다: 클릭이 헛돌고, 하이드레이션되며 다시 만들어진 요소(react-aria-components 표의 셀 —
//      263 링크 중 116)에서 표시가 사라진다(리눅스 기계 browser-items ④ data-table 2026-12-03 · 「load 뒤 300ms」를 붙은 때로 썼다).
//      goto 뒤 12줄 안에 하이드레이션 기다림(openReady · hydratedPage · hydratedEl · hydrated)이 있거나, 바로 위 3줄 안에 「하이드레이션 전」 주석(이유 —
//      자바스크립트 끔 · 서버 글만 읽음 · 목차 링크 주소만 등)이 있어야 한다. 페이지 열기는 openReady(tests/lib.mjs)로
//   ⑱ (붙은 표시만 — 드러냄 전) 붙기 기다림은 붙은 표시(data-kui-hydrated)에 더해 스트리밍 Suspense 경계가 모두 드러난 때까지다.
//      React 19 서버 스트림은 다 온 경계를 「$~」로 줄 세웠다가 300ms 뒤(setTimeout · rAF)에 넣어, 느린 기계에서는 하이드레이션 표시 뒤에 검토 바(88px)가
//      들어와 페이지를 연 직후 측정한 배치가 측정 도중 아래로 밀렸다(리눅스 기계 create-r 5-1 2026-12-04 · 주입 LATE_REVEAL로 옛 패턴 12번 중 9번 실패).
//      tests/lib.mjs hydratedPage가 revealedAndHydrated(「$?」 · 「$~」 경계 없음)를 기다려야 하고, 그 밖에서 하이드레이션 표시를 직접 기다리는 waitForFunction · until은 실패
//   ⑲ (너비 바꾸고 몇 ms 뒤 한 번 읽기) setViewportSize 뒤 고정 쉼(120ms) 다음 배치를 한 번 읽으면, 느린 기계에서 ResizeObserver(ResizeObserver)가 건
//      React 다시 그림이 그 뒤에 와 옛 크기를 읽는다(리눅스 기계 webkit screen-7 상태 warn 320 — 15번 중 6번 · 주입 LATE_RENDER로 옛 패턴 실패 2026-12-04).
//      tests/lib.mjs guardPage가 setViewportSize를 감싸 크기가 멈출 때까지(resizeSettled) 기다려야 하고, tools가 guardPage를 호출하고,
//      그 밖(테스트 · 테스트 도구)에서 t.page가 아닌 페이지의 직접 .setViewportSize(는 실패 — setViewport(page, 크기)로
//   ⑳ (헛 waitForURL) Playwright waitForURL은 지금 주소가 이미 맞으면 곧바로 돌아온다 — 클릭 · 보내기 뒤 처음 주소에 이미 맞는 식은
//      아무것도 검사하지 않고 옛 페이지를 읽는다(리눅스 기계 webkit list-query UC-101-13 — 처음 주소의 q=old에 /q=/가 맞음 2026-12-04 · 맥에서는 웹킷 · 크로미움 · 파이어폭스 모두 클릭이 이동 시작을 기다려 재현되지 않아 「아직 옮기지 않은 쪽」에서 기다림만 걸어 측정 — 감싸지 않은 옛 식은 곧바로 옛 q · page를 읽고, 감싼 쪽은 실패).
//      tests/lib.mjs guardPage가 waitForURL을 감싸 페이지를 연 뒤 옮기지 않았는데 이미 맞으면 실패를 내야 한다(래퍼가 빠지면 실패)
//      맞춤은 앞 단계 주소(페이지를 연 때 · 앞 waitForURL이 끝난 때 — page.__kuiStep)에 대고 한다: 이동 사건이 오는 때와 무관하게 늘 실패.
//      이동 수만 보던 옛 패턴은 사건이 늦은 엔진에서만 실패라 흔들렸다(firefox card UC-55-09 20회 중 9 · 2026-12-10)
//   ㉑ (네트워크 조용함으로 준비 판정) waitUntil "networkidle" · waitForLoadState("networkidle") — 테스트(tests)와 테스트 도구(LAUNCH_ROOTS · scripts/assembly-trial 포함)에서
//      바로 위 3줄 안에 「// networkidle: 이유」 주석이 없으면 실패. 페이지 안의 링크 미리 받기 · 열린 연결이 닫히지 않으면 영영 오지 않는다 —
//      컴포지션 비교 첫 실행(2026-12-04)에서 없는 주소로 가는 링크의 미리 받기가 닫히지 않아 렌더 측정 18회가 모두 60초를 넘겼고, 요약은 그것을 「위반 0」으로 셌다.
//      근거: Playwright page.goto 「'networkidle' - DISCOURAGED … rely on web assertions to assess readiness instead」(https://playwright.dev/docs/api/class-page#page-goto).
//      준비는 openReady(데모 앱) · 앱과 무관한 부분은 load → 글꼴 → 스트림 경계 드러남 → 페이지 조용함(assembly-trial/measure.mjs settledInPage)
//   ㉒ (옮기는 도중의 문서를 axe로 검사) axe는 tests/axe.mjs axeViolations 하나로만 — 그 밖(테스트 · 테스트 도구)에서 axe.run( · axe-core/axe.min.js를 쓰면 실패.
//      axeViolations는 검사 전에 appQuiet(앱 요청 · 옮김이 600ms 조용할 때까지)를 기다려야 하고, guardPage가 trackApp을 걸어야 한다(빠지면 실패).
//      자동 제출 뒤 새로고침(router.refresh)이 머리를 다시 그리는 동안 Next 스트리밍 메타데이터의 <title>이 잠깐 빠진다 — 그 틈에 검사한 axe가
//      document-title로 실패였다(check:a11y 2026-11-28 · 12-03 → 03d6054에서 그 테스트 도구만 고침 · 컴포넌트 테스트 frame-3a 상태 success 게이트 a296a2a — 입구가 넷이라 셋이 남았던 패턴).
//      근거: https://nextjs.org/docs/app/api-reference/functions/generate-metadata#streaming-metadata
//   ㉓ (iframe 안 — 바깥만 하이드레이션) tests/lib.mjs revealedAndHydrated가 같은 출처 앱 iframe(src="/…" — 셸 템플릿 데모 /frame-demo) 안 문서도
//      다 읽힘(readyState complete) · 하이드레이션 · 드러냄까지 보아야 한다. 바깥 load는 iframe의 load만 기다리고 그 안 하이드레이션은 기다리지 않아,
//      바깥만 보고 iframe 안을 한 번 읽으면 부하 걸린 리눅스 웹킷에서 상단 바 링크가 0개로 읽혔다(리눅스 기계 admin-frame 10회 중 2 · 2026-12-06).
//      근거: Playwright — iframe은 그 안 내용을 다시 검사하며 기다린다(locator 자동 기다림 · web-first assertion)
//   ㉔ (페이지 열기 직후 — ResizeObserver 전) tests/lib.mjs tools의 open과 openReady는 하이드레이션 후 resizeSettled까지 기다린다. 컴포넌트가 observeSize로 측정한 너비를
//      상태에 넣어 다시 그리는 값(SplitPane aria-valuemin · max 등)은 첫 측정 뒤 React 일감에서 나와, 하이드레이션 직후 한 번 읽으면 측정 전 기본값(0 · 100)을 읽는다
//      (split-pane UC-94-09 「범위」 맥 webkit 57건 중 1 · 주입 LATE_RENDER=200 옛 패턴 6/6 실패 2026-12-06).
//      그 기다림은 { moving: "skip" }(sizeSettledInPage가 제 몸에 도는 모션 — getAnimations · playState "running" — 이 있는 요소의 알림을 뺌)로 —
//      모션까지 세면 처음 그림을 늦춰 측정하는 테스트(meter 차오름 60초)가 열기에서 30초 상한에 걸렸다(리눅스 기계 firefox · webkit · 맥 chromium 2026-12-06)
//   ㉕ (그림 본 때끼리의 사이) tests/lib.mjs 밖 MutationObserver 콜백이 시각(performance.now · Date.now)을 그대로 줄에 쌓음(.push) —
//      사이의 두 끝이 모두 「바뀐 그림이 붙은 때」라, 앱이 같은 처리기에서 상태와 타이머를 함께 걸면(CopyButton setResult("done") · setTimeout 1500)
//      타이머는 첫 렌더보다 먼저 돈다. 부하로 첫 렌더가 늦으면 사이가 타이머보다 짧게 잡혔다(리눅스 기계 firefox copy-button 「사이 1479」 2026-12-06).
//      앱 타이머의 앞 · 뒤는 쥔 시계(t.openHeld · t.tick — ⑨)로. 시작을 사건(클릭 · 포인터)에서 찍고 콜백은 그 시작에서 뺀 값(performance.now() - t0)이나
//      끝 하나(??=)만 적는 패턴은 괜찮다. 근거: Playwright Clock(https://playwright.dev/docs/clock)
//   ㉖ (①의 이웃 — 들어오는 중의 색) 다이얼로그 · 드로어 · 툴팁 · 메뉴 패널을 보임만 기다린 뒤(waitFor() · waitForSelector(패널 고르개)) 여섯 문장 안의 axe · axeViolations —
//      사이에 기다리는 도구(settle · t.still · t.box …)나 쉼이 없으면. 들어오는 모션(투명도 · 63 툴팁 0.15초) 중에는 글과 바탕이 섞인 색으로 읽혀
//      color-contrast가 실패가 된다(admin-frame 「접힌 막대 사용자 버튼」 툴팁 #7a8072 / #f8faf7 3.87 — 부하 180회 중 1 · 2026-12-07 결정 161 G2).
//      근거: axe-core color-contrast는 그때 계산된 색(투명도 포함)을 검사한다 — 모션이 끝난 뒤 검사해야 한다(Deque axe-core rule-descriptions color-contrast)
//   ㉗ (처리 중에 다시 클릭 — 첫 일의 창을 쥐지 않음) 「두 번(n번) 눌러도 한 번」을 검사하는 테스트가 첫 클릭의 일(앱 타이머 · 서버 받기 · 모션)을
//      테스트 쪽에서 쥐지 않고 둘째 클릭이 실제 시간 안에 오기를 바라면, 부하(동시 4 · 클릭 사이 300-1,000ms — tests/lib.mjs pressTwice 머리말)에서 둘째 클릭이
//      첫 일이 끝난 뒤에 와 컴포넌트가 맞게 다시 한다(frame-5a UC-5A-05 「한 번: 2 ≠ 1」 · data-table UC-39-08 둘째 클릭이 닫힌 다이얼로그 아래에 닿아 포커스 30초 멈춤 2026-12-10 ·
//      주입 SLOWMO=1500 · DOUBLE_GAP=600 옛 패턴 실패). 테스트 케이스(「이름」: (t) => …)마다
//      (가) t.dbl( · pressTwice( — (나) 같은 과녁을 이어서(사이에는 쉼 · 기다림만) 두 번 이상 누르고(click · tap · Enter · Space · 되풀이 안의 클릭) 그 뒤 첫 t.eq가 1 · "1" —
//      둘 다 그 테스트에 쥔 표시(t.openHeld · clock.install · pauseAt · holdRsc · pressWhilePending · __kuiHold — 도움 함수 너머까지)가 없고, 그 문장(이나 감싼 문장)
//      바로 위에 「// 시계무관: 이유」(결과가 클릭 사이와 무관) · 「// 처리 중 보장: 이유」(타이머 없는 걸쇠) 주석이 없으면 실패. 페이지 안 한 번(evaluate)의 클릭은 세지 않는다.
//      (다) countRsc의 .n을 고정 쉼(t.wait · waitForTimeout) 뒤 세 문장 안에 읽음 — 받기가 끝난 때가 아니라 쉼이 끝난 때를 측정한다(rsc.settled · pressWhilePending).
//      근거: Playwright Clock(https://playwright.dev/docs/clock — pauseAt 뒤에는 runFor · fastForward 전에 타이머가 돌지 않음) ·
//      Playwright Route(https://playwright.dev/docs/api/class-route — 처리기가 기다린 뒤 route.continue()) · 판정 표 「시계무관: 이유」(tests/judgement.mjs)과 같은 표시
//   ㉘ (직접 시계 옮김 — 그림 앞 읽기) tests/lib.mjs 밖에서 .clock.runFor( · .clock.fastForward( · .clock.runAllTimers( · .clock.runToLast(를 호출하면 실패.
//      가짜 시계를 옮기면 타이머 콜백은 돌지만, 그 상태 바뀜을 React가 그리는 일감(MessageChannel)은 시계 밖이라 옮김이 돌아올 때 아직 그려지지 않았을 수 있다 —
//      옮긴 바로 뒤 한 번 읽으면 느린 엔진에서 앞 그림을 읽는다(리눅스 기계 Windows WebKit search-field 「0.3초 앞뒤」 +301에 「」 17/20 · 맥 LATE_RENDER=50 주입 옛 패턴 4/5 실패 2026-12-10).
//      옮김은 t.tick · clockRun(tests/lib.mjs — runFor 뒤 다시 그림 끝까지)으로만. 근거: Playwright Clock(https://playwright.dev/docs/clock)
//   ㉙ (⑲의 이웃 — 밀도 · 테마 바꾸고 바로 · 몇 ms 뒤 한 번 읽기) tests/lib.mjs 밖에서 data-density · data-kui-theme · data-radius를 직접 바꾸면 실패
//      (dataset.density · kuiTheme · radius 대입 · setAttribute("data-…")). 밀도를 바꾸면 ResizeObserver(observeSize)가 건 React 다시 그림이 뒤에 와
//      바꾼 직후 읽으면 옛 형태를 읽는다(0.8.0 게이트 check:common screen-fail 「올리면 크기가 바뀜」 — roomy에서 쌓인 버튼 그룹 · 부하 32회 중 12 ·
//      주입 LATE_RENDER=200 옛 패턴 5/5 실패 · 새 패턴 0/5 2026-12-12). 바꾸기는 setLook(page, look) — 크기 멈춤(resizeSettled) + 끝이 있는 모션 끝까지.
//      같은 evaluate 안에서 계산된 색 · 글자 크기만 읽는 곳은 바로 위 3줄 안에 「// 크기 안 읽음: 이유」
//   ㉛ (겹침이 닫힌 뒤 포커스를 한 번만 읽음) closed( · waitFor({ state: "detached" }) 뒤 다섯 줄 안의 t.eq(await t.focused(), …) — 포커스 되돌림은
//      닫힌 뒤 늦게 올 수 있어 부하에서 body를 읽었다(DateRangePicker REPEAT=10 · 2026-12-19). focusIs(t, 기대, 이름 — 자리 잡을 때까지 읽음)로
//   ㉜ (Avatar 첫 글자를 DOM 글로 읽음) avatar 선택자(또는 그것을 받은 이름)에 innerText · textContent · allTextContents · allInnerTexts — 첫 글자는
//      CSS 생성 글(::before)이라 ""를 읽는다(요청 A 이름 = 보이는 글 뒤 summary-panel · timeline 테스트가 세 엔진 모두 실패 — 2026-12-20 브라우저 게이트).
//      avatarInitials(locator)로 그려진 글을 읽는다
//   ㉚ (크기 단언이 위치까지 비교) t.eq(await t.rect(…) · t.box(…), 앞 값, "…크기 · 너비…") — 화면 기준 상자 전체(x · y 포함)를 비교하면 실패.
//      키보드 포커스 · hover가 건 스크롤은 부하에서 몇 프레임 뒤에 와 y만 바뀐다(filter 포커스 링 webkit 「항목 크기 그대로」 y 856 ≠ 466 —
//      2026-12-02 프레임 3 기다림으로 고쳤다고 적었으나 12-18 다시 남). 크기 · 너비는 t.size(너비 · 높이만)로 비교한다
// 같은 파일의 도움 함수(const 이름 = (…) => … · function 이름)는 몸을 보고 기다리는 도구 · 패턴의 시작 · 읽기로 본다(한 겹 넘게 따라감)
// 환경: WAITS_ROOTS(쉼표 — 위반 주입 테스트용. 기본 tests) · LAUNCH_ROOTS(⑦이 볼 폴더 — 쉼표 · 하위 폴더는 보지 않음. 기본 scripts,scripts/lib)
import {
  existsSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"

import ts from "typescript"
import { relPath } from "../bin/platform.mjs"

const ROOTS = (process.env.WAITS_ROOTS ?? "tests").split(",").filter(Boolean)
/** ⑧의 기준 — tests/lib.mjs의 WAIT_MS 기본값(환경 변수로 바꾼 값이 아니라 적힌 수) */
const WAIT_DEFAULT = (() => {
  const m =
    /export const WAIT_MS = Number\(process\.env\.WAIT_TIMEOUT_MS \?\? ([\d_]+)\)/.exec(
      readFileSync(
        path.resolve(import.meta.dirname, "../tests/lib.mjs"),
        "utf8"
      )
    )
  if (!m) {
    console.error("⑧ 기준을 못 읽음 — tests/lib.mjs에 WAIT_MS 정의가 없다")
    process.exit(1)
  }
  return Number(m[1].replace(/_/g, ""))
})()
/** ⑧ — 한 파일에서 상한을 작은 수로 적은 곳 */
const shortCaps = (sf, file) => {
  const out = []
  const num = (e) =>
    e &&
    ts.isNumericLiteral(e) &&
    Number(e.text.replace(/_/g, "")) < WAIT_DEFAULT
  const line = (n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1
  each(sf, (n) => {
    const named = (x) => x && ts.isIdentifier(x) && x.text === "timeout"
    if (
      (ts.isPropertyAssignment(n) && named(n.name) && num(n.initializer)) ||
      ((ts.isParameter(n) || ts.isBindingElement(n)) &&
        named(n.name) &&
        num(n.initializer)) ||
      (ts.isCallExpression(n) &&
        nameOf(n).prop === "setDefaultTimeout" &&
        num(n.arguments[0]))
    )
      out.push(
        `${file}:${line(n)} ⑧ 기다림 상한을 ${WAIT_DEFAULT}보다 작은 수로 적음(${n.getText(sf).replace(/\s+/g, " ").slice(0, 60)}) — 부하에서 맞는 기다림이 끊긴다(WAIT_MS · 「없음」은 이름 있는 상수로)`
      )
  })
  return out
}
/** ⑥의 단 하나 예외 — 하이드레이션 도구가 사는 곳 */
const LIB = path.resolve(import.meta.dirname, "../tests/lib.mjs")
const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f)
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".mjs") ? [p] : []
  })
const files = ROOTS.filter(existsSync).flatMap((r) =>
  statSync(r).isDirectory() ? walk(r) : [r]
)

/** t.이름(…) — 기다리는 공용 도구 */
const T_GUARDS = new Set([
  "box",
  "still",
  "frames",
  "settledScroll",
  "scrolledTo",
])
/** 이름(…) — overlay-lib의 기다리는 도구(같은 파일에 같은 이름이 있으면 그 몸을 본다) */
const FREE_GUARDS = new Set(["settle", "shown", "openBy"])
/** ①의 waitFor 받는 쪽 — 다이얼로그 · 드로어 · 툴팁 · 메뉴 패널 · 오버레이 */
const OVERLAY =
  /dialog|dlg|drawer|sheet|tooltip|\bTIP\b|menu|\bMENU\b|popover|\bPOP\b|panel|\bPANEL\b/i
const CLICKS = new Set(["click", "dblclick", "tap"])

const nameOf = (call) => {
  const e = call.expression
  if (ts.isIdentifier(e)) return { free: e.text }
  if (ts.isPropertyAccessExpression(e))
    return { prop: e.name.text, on: e.expression }
  return {}
}
const each = (node, fn) => {
  const go = (n) => {
    fn(n)
    ts.forEachChild(n, go)
  }
  go(node)
}
const some = (node, pred) => {
  let hit = false
  each(node, (n) => {
    if (!hit && pred(n)) hit = true
  })
  return hit
}

const bad = []
let blocks = 0
/** ㉗ 센 곳 — 빠르게 두 번 · 여러 번 클릭 + 한 번 · 그 가운데 쥐거나 이유 표시로 통과한 곳 */
const tally27 = { dbl: 0, repeat: 0, ok: 0 }
/** ⑨ 파일마다 실제 시간 쉼 수 — t.wait(…) · ….waitForTimeout(…) */
const sleeps = {}
for (const file of files) {
  const src = readFileSync(file, "utf8")
  const sf = ts.createSourceFile(
    file,
    src,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.JS
  )
  const line = (n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1
  // 같은 파일의 도움 함수 — 이름 → 몸
  const helpers = new Map()
  each(sf, (n) => {
    if (
      ts.isVariableDeclaration(n) &&
      ts.isIdentifier(n.name) &&
      n.initializer &&
      (ts.isArrowFunction(n.initializer) ||
        ts.isFunctionExpression(n.initializer))
    )
      helpers.set(n.name.text, n.initializer)
    if (ts.isFunctionDeclaration(n) && n.name) helpers.set(n.name.text, n)
  })
  /** 도움 함수를 따라가며 판정 — seen으로 되부름을 끊는다 */
  const through = (pred) => {
    const memo = new Map()
    const test = (node, seen = new Set()) =>
      some(node, (n) => {
        if (pred(n)) return true
        if (!ts.isCallExpression(n)) return false
        const { free } = nameOf(n)
        if (!free || !helpers.has(free) || seen.has(free)) return false
        if (!memo.has(free)) {
          seen.add(free)
          memo.set(free, test(helpers.get(free).body, seen))
        }
        return memo.get(free)
      })
    return test
  }
  const isGuardCall = (n) => {
    if (!ts.isCallExpression(n)) return false
    const { free, prop } = nameOf(n)
    if (prop && T_GUARDS.has(prop)) return true
    return Boolean(free && FREE_GUARDS.has(free) && !helpers.has(free))
  }
  const hasGuard = through(isGuardCall)
  /** 페이지 안 함수(evaluate · waitForFunction …) 안의 호출인가 */
  const inPage11 = (n) => {
    for (let q = n.parent; q; q = q.parent)
      if (
        ts.isFunctionLike(q) &&
        ts.isCallExpression(q.parent) &&
        /^(evaluate|evaluateAll|evaluateHandle|waitForFunction|addInitScript)$/.test(
          nameOf(q.parent).prop ?? ""
        )
      )
        return true
    return false
  }
  // ①에서는 패널이 사라지기를 기다린 것(waitFor 「detached」 · 「hidden」 · gone)도 끊음 — 읽는 것은 다음 패널이거나 패널 밖
  const isGoneWait = (n) => {
    if (!ts.isCallExpression(n)) return false
    const { free, prop } = nameOf(n)
    if (free === "gone" && !helpers.has("gone")) return true
    if (prop !== "waitFor") return false
    const arg = n.arguments[0]
    return Boolean(
      arg &&
      ts.isObjectLiteralExpression(arg) &&
      arg.properties.some(
        (p) =>
          ts.isPropertyAssignment(p) &&
          p.name.getText(sf) === "state" &&
          ts.isStringLiteral(p.initializer) &&
          /^(detached|hidden)$/.test(p.initializer.text)
      )
    )
  }
  const hasGuard1 = through((n) => isGuardCall(n) || isGoneWait(n))
  // ① 시작 — 다이얼로그 · 패널을 waitFor()(보임)만
  const isBareShow = (n) => {
    if (!ts.isCallExpression(n)) return false
    const { prop, on } = nameOf(n)
    if (prop !== "waitFor" || !on) return false
    const arg = n.arguments[0]
    if (arg) {
      if (!ts.isObjectLiteralExpression(arg)) return false
      const state = arg.properties.find(
        (p) => ts.isPropertyAssignment(p) && p.name.getText(sf) === "state"
      )
      if (
        state &&
        !(
          ts.isStringLiteral(state.initializer) &&
          state.initializer.text === "visible"
        )
      )
        return false
    }
    return OVERLAY.test(on.getText(sf))
  }
  // 도움 함수의 몸에 보임 기다림이 있고 기다리는 도구가 없으면 그 도움 함수 호출도 ①의 시작
  const showsBare = (node) =>
    some(node, (n) => {
      if (isBareShow(n)) return true
      if (!ts.isCallExpression(n)) return false
      const { free } = nameOf(n)
      if (!free || !helpers.has(free)) return false
      const body = helpers.get(free).body
      return some(body, isBareShow) && !hasGuard(body)
    })
  const reads1 = through((n) => {
    if (!ts.isCallExpression(n)) return false
    const { prop, on } = nameOf(n)
    return (
      prop === "boundingBox" ||
      (prop === "rect" && on && ts.isIdentifier(on) && on.text === "t")
    )
  })
  // ㉖ 시작 — ①의 보임 기다림 + waitForSelector(패널 고르개 · 보임)
  const isShowSelector26 = (n) => {
    if (!ts.isCallExpression(n)) return false
    if (nameOf(n).prop !== "waitForSelector") return false
    const [a, o] = n.arguments
    if (
      !a ||
      !(
        ts.isStringLiteral(a) ||
        ts.isNoSubstitutionTemplateLiteral(a) ||
        ts.isTemplateExpression(a)
      )
    )
      return false
    if (
      o &&
      ts.isObjectLiteralExpression(o) &&
      o.properties.some(
        (p) =>
          ts.isPropertyAssignment(p) &&
          p.name.getText(sf) === "state" &&
          !(
            ts.isStringLiteral(p.initializer) &&
            p.initializer.text === "visible"
          )
      )
    )
      return false
    return OVERLAY.test(a.getText(sf))
  }
  const shows26 = (node) => showsBare(node) || some(node, isShowSelector26)
  const axes26 = through(
    (n) =>
      ts.isCallExpression(n) &&
      /^(axe|axeViolations)$/.test(nameOf(n).free ?? "")
  )
  const hasGuard26 = through(
    (n) =>
      isGuardCall(n) ||
      isGoneWait(n) ||
      (ts.isCallExpression(n) &&
        /^(wait|waitForTimeout)$/.test(nameOf(n).prop ?? "")) ||
      // 페이지 안에서 모션이 끝나기를 기다림(getAnimations를 읽는 waitForFunction — 파일의 도움 함수 still 등)
      (ts.isCallExpression(n) &&
        nameOf(n).prop === "waitForFunction" &&
        /getAnimations/.test(n.getText(sf)))
  )
  // ⑪ 시작 — 페이지 밖에서 호출한 .focus() · keyboard.press("…Tab…")
  const focuses11 = through((n) => {
    if (!ts.isCallExpression(n) || inPage11(n)) return false
    const { prop } = nameOf(n)
    if (prop === "focus" && n.arguments.length === 0) return true
    const a = n.arguments[0]
    return (
      prop === "press" &&
      a &&
      (ts.isStringLiteral(a) ||
        ts.isNoSubstitutionTemplateLiteral(a) ||
        ts.isTemplateExpression(a)) &&
      /Tab/.test(a.getText(sf))
    )
  })
  // ② 시작 — scrollTop · scrollLeft 대입 · .select()
  const isScrollProp = (n) =>
    ts.isPropertyAccessExpression(n) &&
    (n.name.text === "scrollTop" || n.name.text === "scrollLeft")
  const isSet2 = (n) =>
    (ts.isBinaryExpression(n) &&
      n.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      isScrollProp(n.left)) ||
    (ts.isCallExpression(n) &&
      nameOf(n).prop === "select" &&
      n.arguments.length === 0)
  const isRead2 = (n) =>
    isScrollProp(n) &&
    !(
      ts.isBinaryExpression(n.parent) &&
      n.parent.left === n &&
      n.parent.operatorToken.kind === ts.SyntaxKind.EqualsToken
    )
  const sets2 = through(isSet2)
  const reads2 = through(isRead2)
  /** 그 문장에서 pred가 걸린 요소 — 페이지 안 함수를 전달한 X.evaluate의 X 글. 도움 함수 너머 · evaluate 밖이면 "?"(모름 — 같은 요소로 봄) */
  const receivers = (stmt, pred, deep) => {
    const out = new Set()
    each(stmt, (n) => {
      if (pred(n)) {
        let r = "?"
        for (let p = n.parent; p && p !== stmt; p = p.parent)
          if (ts.isFunctionLike(p) && ts.isCallExpression(p.parent)) {
            const { prop, on } = nameOf(p.parent)
            if (/^evaluate/.test(prop ?? "") && on) r = on.getText(sf)
            break
          }
        out.add(r)
      } else if (ts.isCallExpression(n)) {
        const { free } = nameOf(n)
        if (free && helpers.has(free) && deep(n)) out.add("?")
      }
    })
    return out
  }
  /** ②는 같은 요소일 때만 — 한 필드에 넣고 다른 필드를 읽는 것(옆 필드는 그대로)은 세지 않는다 */
  const sameEl2 = (s, x) => {
    const a = receivers(s, isSet2, sets2)
    const b = receivers(x, isRead2, reads2)
    return [...b].some((r) => r === "?" || a.has(r) || a.has("?"))
  }
  // ④ 시작 — window.scrollTo(…) · scrollTo(…)(페이지 안 함수) — t.scrolledTo는 아님
  const scrolls4 = through((n) => {
    if (!ts.isCallExpression(n)) return false
    const { free, prop, on } = nameOf(n)
    if (free === "scrollTo" && !helpers.has("scrollTo")) return true
    return (
      prop === "scrollTo" && on && ts.isIdentifier(on) && on.text === "window"
    )
  })
  // 페이지 안에서 도는 함수(evaluate · waitForFunction · addInitScript에 전달한 것) 안의 el.click()은 좌표로 누르지 않아 세지 않는다
  const inPage = (n) => {
    for (let p = n.parent; p; p = p.parent)
      if (
        ts.isFunctionLike(p) &&
        ts.isCallExpression(p.parent) &&
        /^(evaluate|evaluateAll|evaluateHandle|waitForFunction|addInitScript)$/.test(
          nameOf(p.parent).prop ?? ""
        )
      )
        return true
    return false
  }
  const clicks4 = (node) =>
    some(
      node,
      (n) =>
        ts.isCallExpression(n) && CLICKS.has(nameOf(n).prop ?? "") && !inPage(n)
    )

  // ③ — 판정이 약속을 돌려줌
  const promised = (fn) => {
    if (!fn) return false
    if (ts.isIdentifier(fn) && helpers.has(fn.text)) fn = helpers.get(fn.text)
    if (!(
      ts.isArrowFunction(fn) ||
      ts.isFunctionExpression(fn) ||
      ts.isFunctionDeclaration(fn)
    ))
      return false
    if (fn.modifiers?.some((m) => m.kind === ts.SyntaxKind.AsyncKeyword))
      return true
    const isNewPromise = (e) =>
      e &&
      ts.isNewExpression(e) &&
      ts.isIdentifier(e.expression) &&
      e.expression.text === "Promise"
    const strip = (e) => {
      while (e && ts.isParenthesizedExpression(e)) e = e.expression
      return e
    }
    if (!ts.isBlock(fn.body)) return isNewPromise(strip(fn.body))
    // 제 몸의 return만(안쪽 함수의 return은 아님)
    let hit = false
    const go = (n) => {
      if (hit || (n !== fn.body && ts.isFunctionLike(n))) return
      if (ts.isReturnStatement(n) && isNewPromise(strip(n.expression)))
        hit = true
      ts.forEachChild(n, go)
    }
    go(fn.body)
    return hit
  }
  each(sf, (n) => {
    if (
      ts.isCallExpression(n) &&
      nameOf(n).prop === "waitForFunction" &&
      promised(n.arguments[0])
    )
      bad.push(
        `${file}:${line(n)} ③ waitForFunction에 약속을 돌려주는 판정 — false로 풀려도 다시 검사하지 않고 끝난다(t.box · t.settledScroll 같은 공용 도구로)`
      )
  })

  // ⑤ 토큰 수 — --kui-k를 검사하는 테스트가 밀도마다의 값을 수로 적음(W2 판정 9로 촘촘 8 → 12가 되며 한꺼번에 어긋난 패턴).
  //   값은 tests/lib.mjs의 K(토큰 원본 components/tokens/source.mjs에서)로 — 근거: 디자인 토큰은 값의 단일 출처(Fowler 「Design Token-Based UI Architecture」)
  //   (a) 이름에 「--k」가 있는 테스트(「이름」: 함수)의 몸에 K가 없음 (b) 설명 글에 「--k」가 있는 t.eq · t.near에 수 · 「Npx」 글이 있음
  const isK = (n) =>
    (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) &&
    /--k\b/.test(n.text)
  const usesK = (body) => {
    let hit = false
    each(body, (x) => {
      if (ts.isIdentifier(x) && x.text === "K") hit = true
    })
    return hit
  }
  each(sf, (n) => {
    if (
      ts.isPropertyAssignment(n) &&
      isK(n.name) &&
      n.initializer &&
      ts.isFunctionLike(n.initializer) &&
      !usesK(n.initializer)
    )
      bad.push(
        `${file}:${line(n)} ⑤ 이름에 --k가 있는 테스트가 K(tests/lib.mjs — 토큰 원본)를 쓰지 않음 — 밀도마다의 값을 수로 적지 않는다`
      )
    if (
      ts.isCallExpression(n) &&
      ["eq", "near"].includes(nameOf(n).prop) &&
      n.arguments.some(isK) &&
      // 기대 값(둘째 인자)만 — near의 셋째(허용 차)는 수가 맞다
      [n.arguments[1]].some(
        (a) =>
          a &&
          (ts.isNumericLiteral(a) ||
            ((ts.isStringLiteral(a) || ts.isNoSubstitutionTemplateLiteral(a)) &&
              /^\d+(\.\d+)?px$/.test(a.text)))
      )
    )
      bad.push(
        `${file}:${line(n)} ⑤ --k를 재는 단언에 수를 적음 — K(tests/lib.mjs)로`
      )
  })

  // ⑥ 하이드레이션 판정 글 — tests/lib.mjs만
  if (path.resolve(file) !== LIB)
    each(sf, (n) => {
      if (
        (ts.isStringLiteral(n) ||
          ts.isNoSubstitutionTemplateLiteral(n) ||
          ts.isTemplateHead(n) ||
          ts.isTemplateMiddle(n) ||
          ts.isTemplateTail(n) ||
          ts.isRegularExpressionLiteral(n)) &&
        n.text.includes("__react")
      )
        bad.push(
          `${file}:${line(n)} ⑥ React 키(__react…)로 하이드레이션을 판정 — 렌더 단계 키라 커밋 · 효과 전(tests/lib.mjs hydratedPage · hydratedEl · untouched로)`
        )
    })

  // ⑧ 상한
  bad.push(...shortCaps(sf, file))

  // ⑨ 실제 시간 쉼 세기
  let n = 0
  each(sf, (x) => {
    if (!ts.isCallExpression(x)) return
    const { prop, on } = nameOf(x)
    if (prop === "waitForTimeout") n++
    else if (prop === "wait" && on && ts.isIdentifier(on) && on.text === "t")
      n++
  })
  if (n)
    sleeps[
      relPath(path.resolve(import.meta.dirname, ".."), path.resolve(file))
    ] = n

  // ① ② ④ — 같은 블록의 문장 차례
  each(sf, (n) => {
    // 함수 몸 · 반복 · 분기의 블록만(파일 맨 위는 정의의 차례라 보지 않는다)
    const list = ts.isBlock(n) ? n.statements : null
    if (!list) return
    blocks++
    const st = [...list]
    st.forEach((s, i) => {
      const after = (k, isRead, guarded) => {
        for (const x of st.slice(i + 1, i + 1 + k)) {
          if (guarded(x)) return null
          if (isRead(x)) return x
        }
        return null
      }
      if (showsBare(s) && !hasGuard(s)) {
        const x = after(6, reads1, hasGuard1)
        if (x)
          bad.push(
            `${file}:${line(x)} ① 다이얼로그 · 패널을 보임만 기다리고(${line(s)}줄) 위치를 읽음 — 들어오는 중의 값(t.box · settle로 다 들어온 뒤에)`
          )
      }
      // ㉖ 패널을 보임만 기다리고 axe — 들어오는 모션 중의 섞인 색으로 대비를 검사함
      if (shows26(s) && !hasGuard26(s)) {
        const x = after(6, axes26, hasGuard26)
        if (x)
          bad.push(
            `${file}:${line(x)} ㉖ 다이얼로그 · 패널 · 툴팁을 보임만 기다리고(${line(s)}줄) axe로 검사 — 들어오는 모션(투명도) 중의 섞인 색으로 대비를 측정(settle · t.still로 다 들어온 뒤에)`
          )
      }
      // ⑪ 포커스를 옮기고(.focus() · Tab) 바로 위치를 읽음 — 포커스가 건 스크롤을 웹킷 · 파이어폭스는 다음 프레임에 한다
      if (focuses11(s) && !hasGuard(s)) {
        const x = after(6, reads1, hasGuard)
        if (x)
          bad.push(
            `${file}:${line(x)} ⑪ 포커스를 옮기고(${line(s)}줄) 바로 위치를 읽음 — 포커스 스크롤이 다음 프레임에 옴(t.box(…, { frames: 3 })로 멈춘 뒤)`
          )
      }
      if (sets2(s) && !hasGuard(s)) {
        const x = after(3, (y) => reads2(y) && sameEl2(s, y), hasGuard)
        if (x)
          bad.push(
            `${file}:${line(x)} ② 스크롤을 넣고(${line(s)}줄) 바로 스크롤 값을 읽음 — 브라우저가 다음 프레임에 굴림(t.settledScroll로)`
          )
      }
      if (scrolls4(s) && !hasGuard(s)) {
        const x = after(4, clicks4, hasGuard)
        if (x)
          bad.push(
            `${file}:${line(x)} ④ window.scrollTo 뒤(${line(s)}줄) 바로 클릭 — 헤더가 줄어드는 동안 위치가 옮겨 감(t.scrolledTo로)`
          )
      }
    })
  })

  // ㉗ 처리 중에 다시 클릭 — 첫 일의 창을 테스트가 쥐지 않음(헤더 ㉗)
  if (path.resolve(file) !== LIB) {
    // 테스트 케이스 — 「이름」: (t) => … · Object.assign((t) => …, …) · openAxe((t) => …)
    const testFns = []
    each(sf, (n) => {
      if (!ts.isPropertyAssignment(n) || !n.initializer) return
      let fn = n.initializer
      if (ts.isCallExpression(fn)) fn = fn.arguments[0]
      if (
        fn &&
        (ts.isArrowFunction(fn) || ts.isFunctionExpression(fn)) &&
        fn.parameters[0] &&
        ts.isIdentifier(fn.parameters[0].name) &&
        fn.parameters[0].name.text === "t"
      )
        testFns.push(fn)
    })
    // 첫 일의 창을 쥔 표시 — 쥔 시계 · 붙잡은 받기 · 데모 손잡이(도움 함수 너머까지)
    const holds27 = through((n) => {
      if (ts.isCallExpression(n)) {
        const { free, prop, on } = nameOf(n)
        if (
          /^(openHeld|pauseAt|holdRsc|pressWhilePending)$/.test(
            free ?? prop ?? ""
          )
        )
          return true
        if (prop === "install" && on && /clock$/.test(on.getText(sf)))
          return true
      }
      return (
        (ts.isIdentifier(n) || ts.isStringLiteral(n)) &&
        /__kuiHold/.test(n.text)
      )
    })
    const MARK27 = /\/\/\s*(시계무관|처리 중 보장):\s*\S/
    /** 그 문장이나 감싼 문장(테스트 몸까지)의 바로 위 주석에 이유 표시가 있는가 */
    const marked27 = (node, body) => {
      for (let p = node; p && p !== body; p = p.parent) {
        if (!ts.isStatement(p)) continue
        const cs = ts.getLeadingCommentRanges(src, p.getFullStart()) ?? []
        if (cs.some((c) => MARK27.test(src.slice(c.pos, c.end)))) return true
      }
      return false
    }
    const isKey27 = (a) =>
      a &&
      (ts.isStringLiteral(a) || ts.isNoSubstitutionTemplateLiteral(a)) &&
      /^(Enter|Space| )$/.test(a.text)
    /** 문장 안의 클릭 — [과녁 글] (페이지 안 함수의 클릭 · 마우스 좌표 클릭은 빼고) */
    const presses27 = (stmt) => {
      const out = []
      // 안쪽 블록(분기 · 되풀이의 { }) · 안쪽 함수는 따로 본다 — 그 문장 자체의 클릭만
      const walk = (n, fn) => {
        fn(n)
        ts.forEachChild(n, (c) => {
          if (c !== stmt && (ts.isBlock(c) || ts.isFunctionLike(c))) return
          walk(c, fn)
        })
      }
      walk(stmt, (n) => {
        if (!ts.isCallExpression(n) || inPage(n)) return
        const { free, prop, on } = nameOf(n)
        if (
          free === "pressTwice" ||
          (prop === "dbl" && on?.getText(sf) === "t")
        )
          out.push({ dbl: true, target: n.arguments[0]?.getText(sf) ?? "?" })
        else if ((prop === "click" || prop === "tap") && on) {
          const who = on.getText(sf)
          if (!/\.mouse$/.test(who)) out.push({ target: who })
        } else if (prop === "press" && on && isKey27(n.arguments[0]))
          out.push({
            target: /\.keyboard$/.test(on.getText(sf)) ? "키" : on.getText(sf),
          })
      })
      return out
    }
    /** 클릭 사이에 끼어도 이어진 클릭으로 보는 문장 — 쉼 · 기다림(단언 · 포커스 옮김이 끼면 따로 누른 것) */
    const filler27 = (stmt) => {
      const e = ts.isExpressionStatement(stmt) ? stmt.expression : null
      const call =
        e && ts.isAwaitExpression(e) && ts.isCallExpression(e.expression)
          ? e.expression
          : null
      return Boolean(
        call &&
        /^(wait|waitForTimeout|waitForSelector|waitFor|waitForFunction)$/.test(
          nameOf(call).prop ?? ""
        )
      )
    }
    /** t.eq(…, 1 | "1", …) — 한 번 */
    const once27 = (stmt) =>
      some(stmt, (n) => {
        if (!ts.isCallExpression(n) || nameOf(n).prop !== "eq") return false
        const b = n.arguments[1]
        return Boolean(
          b &&
          ((ts.isNumericLiteral(b) && b.text === "1") ||
            (ts.isStringLiteral(b) && b.text === "1"))
        )
      })
    for (const fn of testFns) {
      const body = fn.body
      if (!ts.isBlock(body)) continue
      const held = holds27(body)
      each(body, (blk) => {
        if (!ts.isBlock(blk)) return
        // 이 블록이 다른 테스트의 몸이면 그 테스트가 본다
        if (blk !== body && testFns.includes(blk.parent)) return
        const st = [...blk.statements]
        /** 앞 이어진 클릭이 끝난 위치 — 그 안의 문장은 다시 세지 않는다 */
        let runEnd = -1
        st.forEach((s, i) => {
          const ps = presses27(s)
          if (!ps.length) return
          const where = `${file}:${line(s)}`
          const exempt = held || marked27(s, body)
          // (가) 빠르게 두 번(t.dbl · pressTwice)
          if (ps.some((p) => p.dbl)) {
            tally27.dbl++
            if (exempt) tally27.ok++
            else
              bad.push(
                `${where} ㉗ 빠르게 두 번(t.dbl · pressTwice)인데 첫 클릭의 일을 테스트가 쥐지 않음 — 두 번째 클릭이 첫 일(타이머 · 받기 · 모션) 안에 오는지가 부하에 달림(t.openHeld + t.tick · pressWhilePending · 페이지 안 한 번의 클릭 · 사이와 무관하면 바로 위에 「// 시계무관: 이유」)`
              )
            return
          }
          if (i <= runEnd) return
          // (나) 같은 과녁을 두 번 이상 누른 뒤 「한 번」을 단언 — 이 문장부터 이어진 클릭(사이에는 쉼 · 기다림만)
          const seen = new Map()
          // 되풀이 안의 클릭은 두 번으로 센다
          const isLoop = (x) =>
            ts.isForStatement(x) ||
            ts.isForOfStatement(x) ||
            ts.isForInStatement(x) ||
            ts.isWhileStatement(x) ||
            ts.isDoStatement(x)
          const add = (stmt) => {
            const k = isLoop(stmt) ? 2 : 1
            for (const p of presses27(stmt))
              seen.set(p.target, (seen.get(p.target) ?? 0) + k)
          }
          add(s)
          let last = i
          for (let k = i + 1; k < st.length && k <= last + 2; k++) {
            const pk = presses27(st[k])
            if (pk.some((p) => p.dbl)) break
            if (pk.length) {
              add(st[k])
              last = k
            } else if (!filler27(st[k])) break
          }
          runEnd = last
          if (![...seen.values()].some((v) => v >= 2)) return
          // 이어진 클릭 뒤 첫 t.eq(다음 클릭 전 · 열 문장 안)가 「한 번」을 단언하는가
          const isEq = (x) =>
            some(x, (n) => ts.isCallExpression(n) && nameOf(n).prop === "eq")
          const firstEq = st
            .slice(last + 1, last + 11)
            .find((x) => isEq(x) || presses27(x).length)
          if (!firstEq || !isEq(firstEq) || !once27(firstEq)) return
          tally27.repeat++
          if (exempt) tally27.ok++
          else
            bad.push(
              `${where} ㉗ 같은 과녁을 여러 번 누른 뒤 「한 번」을 단언하는데 첫 일의 창을 테스트가 쥐지 않음 — 다시 클릭이 처리 중에 오는지가 부하에 달림(t.openHeld + t.tick · holdRsc · pressWhilePending · __kuiHold · 페이지 안 한 번의 클릭 · 걸쇠면 바로 위에 「// 처리 중 보장: 이유」)`
            )
        })
      })
    }
    // (다) countRsc의 n을 고정 쉼 뒤 세 문장 안에 읽음 — 받기가 끝난 때가 아니라 쉼이 끝난 때를 측정한다(countRsc settled · pressWhilePending)
    const counters = new Set()
    each(sf, (n) => {
      if (
        ts.isVariableDeclaration(n) &&
        ts.isIdentifier(n.name) &&
        n.initializer &&
        ts.isCallExpression(n.initializer) &&
        nameOf(n.initializer).free === "countRsc"
      )
        counters.add(n.name.text)
    })
    const sleeps27 = (stmt) =>
      some(stmt, (n) => {
        if (!ts.isCallExpression(n)) return false
        const { prop, on } = nameOf(n)
        return (
          prop === "waitForTimeout" ||
          (prop === "wait" && on && ts.isIdentifier(on) && on.text === "t")
        )
      })
    const readsN27 = (stmt) =>
      some(
        stmt,
        (n) =>
          ts.isPropertyAccessExpression(n) &&
          n.name.text === "n" &&
          ts.isIdentifier(n.expression) &&
          counters.has(n.expression.text)
      )
    if (counters.size)
      each(sf, (blk) => {
        if (!ts.isBlock(blk)) return
        const st = [...blk.statements]
        st.forEach((s, i) => {
          if (!sleeps27(s)) return
          const x = st.slice(i + 1, i + 4).find(readsN27)
          if (x)
            bad.push(
              `${file}:${line(x)} ㉗ 고정 쉼(${line(s)}줄) 뒤 RSC 수(countRsc .n)를 한 번 읽음 — 받기가 끝난 때가 아니라 쉼이 끝난 때를 측정한다(rsc.settled(n) · pressWhilePending)`
            )
        })
      })
  }
}
// ⑦ 브라우저를 띄우는 테스트 도구는 시간 제한 단위(runUnit)를 쓴다
const LAUNCH_ROOTS = (
  process.env.LAUNCH_ROOTS ?? "scripts,scripts/lib,scripts/assembly-trial"
)
  .split(",")
  .filter(Boolean)
const HELPER = /(^|\/)line-timeout\.mjs$/
let launchers = 0
let capFiles = 0
for (const dir of LAUNCH_ROOTS.filter(existsSync)) {
  for (const f of readdirSync(dir).sort()) {
    const file = path.join(dir, f)
    if (!f.endsWith(".mjs") || !statSync(file).isFile()) continue
    const sf = ts.createSourceFile(
      file,
      readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.JS
    )
    bad.push(...shortCaps(sf, file))
    capFiles++
    let launch = null
    const launches = []
    let imports = false
    let runs = false
    each(sf, (n) => {
      // import … from "./lib/line-timeout.mjs" · await import("./lib/line-timeout.mjs")
      if (
        ts.isImportDeclaration(n) &&
        ts.isStringLiteral(n.moduleSpecifier) &&
        HELPER.test(n.moduleSpecifier.text)
      )
        imports = true
      if (!ts.isCallExpression(n)) return
      if (
        n.expression.kind === ts.SyntaxKind.ImportKeyword &&
        n.arguments[0] &&
        ts.isStringLiteral(n.arguments[0]) &&
        HELPER.test(n.arguments[0].text)
      )
        imports = true
      const { free, prop } = nameOf(n)
      if (prop === "launch" && !launch) launch = n
      if (prop === "launch") launches.push(n)
      if (free === "runUnit") runs = true
    })
    if (!launch) continue
    launchers++
    // ⑩ 수정키 · 가운데 클릭의 새 탭을 여는(그런 테스트를 도는) 테스트 도구는 launchOpts(엔진)로 띄운다
    // 코드 안의 것만 — 수정키 속성(modifiers) · 가운데 클릭(button: "middle") · tests/parts · tests/judgement.mjs를 호출하는 글(주석은 보지 않음)
    const opensTabs = some(
      sf,
      (n) =>
        (ts.isPropertyAssignment(n) &&
          (n.name.getText(sf) === "modifiers" ||
            (n.name.getText(sf) === "button" &&
              ts.isStringLiteral(n.initializer) &&
              n.initializer.text === "middle"))) ||
        (ts.isStringLiteral(n) &&
          /(^|\/)tests\/parts$|tests\/judgement\.mjs$/.test(n.text))
    )
    if (opensTabs)
      for (const l of launches) {
        // 크로미움만(파이어폭스 · 웹킷 launch는 결함 밖)
        if (/^(firefox|webkit)$/.test(l.expression.expression.getText(sf)))
          continue
        const a = l.arguments[0]
        const ok =
          a && ts.isCallExpression(a) && nameOf(a).free === "launchOpts"
        if (!ok)
          bad.push(
            `${file}:${sf.getLineAndCharacterOfPosition(l.getStart(sf)).line + 1} ⑩ 수정키 · 가운데 누름으로 새 탭을 여는 테스트 도구가 launchOpts(엔진) 없이 띄움 — headless shell 크로미움은 새 탭이 이따금 안 열린다(Playwright #42142 · tests/lib.mjs launchOpts)`
          )
      }
    if (!imports || !runs) {
      const at = sf.getLineAndCharacterOfPosition(launch.getStart(sf)).line + 1
      bad.push(
        `${file}:${at} ⑦ 브라우저를 띄우는데(.launch) 시간 제한 단위를 쓰지 않음(${imports ? "" : "scripts/lib/line-timeout.mjs를 부르지 않음 · "}${runs ? "" : "runUnit 부름 없음"}) — 안쪽 기다림이 멈추면 명령 전체가 소리 없이 멈춘다(단위마다 runUnit으로)`.replace(
          " · )",
          ")"
        )
      )
    }
  }
}

// ⑫ 들어옴 모션(차트 useEnter — 보이면 IntersectionObserver가 늦게 거는 transform 모션)을 검사하는 테스트는 t.entered로 — 차트 그림(.kui-chart-)을
//    잡는 테스트 파일(.kui-chart-slice · bar · spin · grow · data-slot bars · area-chart)에서 scrollIntoViewIfNeeded를 바로 호출하지 않고, 위치 읽기 · 포인터(boundingBox · t.rect · t.box · mouse.move)가 있으면 t.entered가 있다.
//    스크롤 직후 「도는 모션 없음」은 알림 전이라 참이 되고, 그다음 읽기가 들어오는 중의 조각을 읽었다(chart-area-donut UC-98-05 firefox
//    부하 · LATE_IO 60에서 4번에 2번 실패 2026-12-02). 근거: IntersectionObserver 알림은 그림 갱신 단계에서 측정하고 일감으로 늦게 온다
//    (W3C IntersectionObserver 「queue an intersection observer task」 · https://bugzilla.mozilla.org/show_bug.cgi?id=1608931)
let enterFiles = 0
for (const file of files) {
  const src = readFileSync(file, "utf8")
  // useEnter가 걸린 그림(Bars · AreaChart · DonutChart — components/chart)의 위치 · 조각을 잡는 파일만(RadarChart는 들어옴 모션 없음)
  if (
    !/kui-chart-(slice|bar|spin|grow)\b|data-slot=\\?"(bars|area-chart)/.test(
      src
    )
  )
    continue
  enterFiles++
  const rel = relPath(process.cwd(), file)
  const ls = src.split("\n")
  const content =
    /kui-chart-(slice|bar|spin|grow)\b|data-slot=\\?"(bars|area-chart)|svg\(/
  let reads = 0
  ls.forEach((l, i) => {
    if (/^\s*(\/\/|\*)/.test(l)) return
    if (/\.scrollIntoViewIfNeeded\(/.test(l))
      bad.push(
        `${rel}:${i + 1} ⑫ 차트 테스트가 scrollIntoViewIfNeeded를 바로 부름 — 들어옴 모션(IntersectionObserver)이 아직 시작 전이다(t.entered로)`
      )
    // 차트 그림(조각 · 막대 · 그림 레이어 · svg)의 위치 읽기 · 포인터 — 그 줄이나 앞 세 줄에 그림 고르개
    if (
      /boundingBox\(|t\.rect\(|t\.box\(|mouse\.move\(/.test(l) &&
      ls.slice(Math.max(0, i - 3), i + 1).some((x) => content.test(x))
    )
      reads++
  })
  if (reads && !/t\.entered\(/.test(src))
    bad.push(
      `${rel} ⑫ 차트 그림의 위치 · 포인터를 ${reads}곳에서 읽는데 t.entered가 없음 — 들어옴 모션이 끝난 뒤 측정해야 한다(tests/lib.mjs t.entered)`
    )
}

// ⑬ 심기만 한 시계 — tests/lib.mjs 밖에서 page.clock.install(…)을 호출한 함수에 그 뒤의 page.clock.pauseAt(…)이 없으면 실패.
//    심은 시계는 멈추기 전까지 실제 시간을 따라 흘러 타이머가 제때 돈다 — 「데모의 0.3초를 테스트가 옮긴다」고 적은 테스트도
//    부하에서 클릭 사이에 0.3초가 지나 앞 되돌림이 돌았다(switch UC-34-04 「빠르게 두 번」 firefox 부하 1번 · SLOWMO 400 주입 옛 패턴 15/15 실패
//    2026-12-02). 쥔 시계는 t.openHeld(열고 pauseAt) — 시각을 정해야 하면 install 뒤 같은 함수에서 pauseAt.
//    근거: Playwright Clock 「pauseAt — Once this method is called, no timers are fired unless runFor, fastForward, pauseAt or resume is called」 ·
//    「resume — time resumes flowing, timers are fired as usual」(https://playwright.dev/docs/api/class-clock · https://playwright.dev/docs/clock)
let installs = 0
for (const file of files) {
  if (path.resolve(file) === LIB) continue
  const src = readFileSync(file, "utf8")
  if (!/clock\.install\(/.test(src)) continue
  const sf = ts.createSourceFile(
    file,
    src,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.JS
  )
  const clockCall = (n, name) =>
    ts.isCallExpression(n) &&
    ts.isPropertyAccessExpression(n.expression) &&
    n.expression.name.text === name &&
    ts.isPropertyAccessExpression(n.expression.expression) &&
    n.expression.expression.name.text === "clock"
  each(sf, (n) => {
    if (!clockCall(n, "install")) return
    installs++
    let fn = n.parent
    while (fn && !ts.isFunctionLike(fn)) fn = fn.parent
    const after = some(
      fn ?? sf,
      (x) => clockCall(x, "pauseAt") && x.getStart(sf) > n.getStart(sf)
    )
    if (!after)
      bad.push(
        `${relPath(process.cwd(), file)}:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1} ⑬ page.clock.install 뒤 같은 함수에 pauseAt이 없음 — 심기만 한 시계는 실제 시간을 따라 흘러 앱 타이머가 부하에서 테스트 동작 사이에 돈다(t.openHeld로)`
      )
  })
}

// ㉘ 직접 시계 옮김 — tests/lib.mjs 밖의 .clock.runFor( · fastForward( · runAllTimers( · runToLast((헤더 ㉘)
let rawClockRuns = 0
for (const file of files) {
  if (path.resolve(file) === LIB) continue
  const lines = readFileSync(file, "utf8").split("\n")
  lines.forEach((l, i) => {
    if (!/\.clock\.(runFor|fastForward|runAllTimers|runToLast)\(/.test(l))
      return
    rawClockRuns++
    bad.push(
      `${relPath(process.cwd(), file)}:${i + 1} ㉘ 직접 시계 옮김 — 옮긴 타이머가 건 다시 그림(MessageChannel)은 시계 밖이라 바로 뒤 읽기가 앞 그림을 읽는다(t.tick · clockRun으로)`
    )
  })
}

// ⑭ 직접 치기 — tests/lib.mjs 밖에서 .keyboard.type( · .pressSequentially(를 호출하면 실패. 치기는 t.type · typeInto로만 —
//    둘은 치기 전에 focusSettled(브라우저 안에서 setTimeout 0 → rAF → rAF)를 기다려, 앱이 미룬 포커스 이동(focusFirstError · refocus ·
//    Alert · segment-field)이 치는 도중에 끼어들지 않게 한다. 키는 그때 포커스 있는 요소로 간다 — 치기 전에 포커스가 자리 잡아야 한다
//    (Playwright 입력 안내 · toBeFocused). 옛 패턴: 판정 표 stats-toolbar/시1 부하 1번 · 포커스 0-120ms 늦춤 주입 20번에 2번 실패(2026-12-03)
for (const file of files) {
  const src = readFileSync(file, "utf8")
  const rel = relPath(process.cwd(), file)
  const own = path.resolve(file) === LIB
  src.split("\n").forEach((l, i) => {
    if (/^\s*(\/\/|\*)/.test(l)) return
    if (!/\.keyboard\.type\(|\.pressSequentially\(/.test(l)) return
    if (own) return
    bad.push(
      `${rel}:${i + 1} ⑭ 직접 치기(keyboard.type · pressSequentially) — 앱이 미룬 포커스 이동보다 먼저 칠 수 있다(t.type · typeInto — tests/lib.mjs focusSettled)`
    )
  })
}
// ⑮ 닫기 경로의 떠남 경고 — runBeforeUnload를 쓰면 실패(헤더 ⑮)
for (const file of files) {
  const rel = relPath(process.cwd(), file)
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((l, i) => {
      if (/^\s*(\/\/|\*)/.test(l)) return
      if (!/runBeforeUnload/.test(l)) return
      bad.push(
        `${rel}:${i + 1} ⑮ runBeforeUnload — 리눅스 웹킷은 이 닫기 경로에서 경고 없이 닫는 때가 있다(떠남 경고는 page.reload · goto와 page.on("dialog")로)`
      )
    })
}
// ⑯ 직접 두 번 클릭 — tests/lib.mjs 밖의 .dblclick(를 쓰면 실패(헤더 ⑯)
for (const file of files) {
  if (path.resolve(file) === LIB) continue
  const rel = relPath(process.cwd(), file)
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((l, i) => {
      if (/^\s*(\/\/|\*)/.test(l) || !/\.dblclick\(/.test(l)) return
      bad.push(
        `${rel}:${i + 1} ⑯ 직접 dblclick — 첫 클릭의 위치에 두 번 눌러, 그 사이 모션이 끝나면 옆 것을 누른다(t.dbl · pressTwice — 두 번째 클릭은 요소의 지금 위치로)`
      )
    })
}
// ⑰ 직접 페이지 열기 — goto 뒤 하이드레이션 기다림 · 「하이드레이션 전」 주석 없으면 실패(헤더 ⑰)
const HYD_WAIT = /\b(openReady|hydratedPage|hydratedEl|hydrated)\(/
const gotoFiles = [
  ...files,
  ...LAUNCH_ROOTS.filter(existsSync).flatMap((dir) =>
    readdirSync(dir)
      .sort()
      .map((f) => path.join(dir, f))
      .filter(
        (f) =>
          f.endsWith(".mjs") &&
          statSync(f).isFile() &&
          path.resolve(f) !== path.resolve(import.meta.filename)
      )
  ),
]
let gotoReady = 0
let gotoBefore = 0
for (const file of gotoFiles) {
  if (path.resolve(file) === LIB) continue
  const rel = relPath(process.cwd(), file)
  const lines = readFileSync(file, "utf8").split("\n")
  lines.forEach((l, i) => {
    if (/^\s*(\/\/|\*)/.test(l) || !/\.goto\(/.test(l)) return
    if (
      lines
        .slice(Math.max(0, i - 3), i + 1)
        .some((x) => /\/\/\s*하이드레이션 전( 읽기)?:/.test(x))
    )
      return void gotoBefore++
    if (lines.slice(i + 1, i + 13).some((x) => HYD_WAIT.test(x)))
      return void gotoReady++
    bad.push(
      `${rel}:${i + 1} ⑰ 직접 goto — 하이드레이션을 기다리지 않고 이어 간다(openReady로 열거나 · 하이드레이션 전이 뜻이면 바로 위에 「// 하이드레이션 전: 이유」)`
    )
  })
}
// ⑱ 하이드레이션 기다림이 드러냄까지 — 도우미의 몸 · 직접 하이드레이션 표시 기다림(헤더 ⑱)
{
  const lib = readFileSync(LIB, "utf8")
  const hp =
    lib.match(/export const hydratedPage = [^\n]*\n[^\n]*\n/)?.[0] ?? ""
  const rh =
    lib.match(/export function revealedAndHydrated\(\) \{[\s\S]*?\n\}/)?.[0] ??
    ""
  if (!/waitForFunction\(revealedAndHydrated\b/.test(hp))
    bad.push(
      `${relPath(process.cwd(), LIB)} ⑱ hydratedPage가 revealedAndHydrated를 기다리지 않는다 — 붙은 표시만 보면 스트리밍 경계의 드러냄 전에 잰다`
    )
  if (
    !rh.includes('"$?"') ||
    !rh.includes('"$~"') ||
    !rh.includes("data-kui-hydrated")
  )
    bad.push(
      `${relPath(process.cwd(), LIB)} ⑱ revealedAndHydrated가 붙은 표시 · 「$?」 · 「$~」 경계를 모두 보지 않는다`
    )
  // ㉔ 페이지 열기(tools open · openReady)는 하이드레이션 후 크기 멈춤까지(헤더 ㉔)
  const openBody =
    lib.match(/const open = async \(query = \{\}\) => \{[\s\S]*?\n  \}/)?.[0] ??
    ""
  const readyBody =
    lib.match(/export async function openReady\([\s\S]*?\n\}/)?.[0] ?? ""
  for (const [name, body] of [
    ["tools open", openBody],
    ["openReady", readyBody],
  ])
    if (
      !/hydratedPage\(page[\s\S]*resizeSettled\(page|await wait[\s\S]*resizeSettled\(page/.test(
        body.replace(/\/\/.*$/gm, "")
      )
    )
      bad.push(
        `${relPath(process.cwd(), LIB)} ㉔ ${name}가 붙은 뒤 resizeSettled를 기다리지 않는다 — ResizeObserver가 잰 값(첫 잼의 다시 그림)을 재기 전 기본값으로 읽는다`
      )
    else if (
      !/resizeSettled\(page[^)]*\{ moving: "skip" \}\)/.test(
        body.replace(/\/\/.*$/gm, "")
      )
    )
      bad.push(
        `${relPath(process.cwd(), LIB)} ㉔ ${name}의 resizeSettled가 { moving: "skip" } 없이 모션까지 센다 — 처음 그림을 늦춰 재는 테스트(meter 차오름)가 열기에서 막힌다`
      )
  const settledBody =
    lib.match(/export function sizeSettledInPage\([\s\S]*?\n\}/)?.[0] ?? ""
  if (
    !/o\.moving !== "skip"/.test(settledBody) ||
    !/getAnimations\(\)/.test(settledBody) ||
    !/playState === "running"/.test(settledBody)
  )
    bad.push(
      `${relPath(process.cwd(), LIB)} ㉔ sizeSettledInPage가 moving "skip"에서 움직이는 요소(getAnimations · playState running)를 빼지 않는다`
    )
  // ㉓ 같은 출처 iframe 안쪽도 — 바깥만 보면 iframe 안 하이드레이션 전에 읽는다(헤더 ㉓)
  if (
    !rh.includes('iframe[src^="/"]') ||
    !rh.includes("contentDocument") ||
    !rh.includes('readyState !== "complete"')
  )
    bad.push(
      `${relPath(process.cwd(), LIB)} ㉓ revealedAndHydrated가 같은 출처 iframe(src="/…") 안 문서의 읽힘 · 붙음 · 드러냄을 보지 않는다 — 바깥 load 뒤에도 iframe 안은 아직 붙는 중이다`
    )
}
let rawMarkWaits = 0
for (const file of gotoFiles) {
  if (path.resolve(file) === LIB) continue
  const rel = relPath(process.cwd(), file)
  const lines = readFileSync(file, "utf8").split("\n")
  lines.forEach((l, i) => {
    if (/^\s*(\/\/|\*)/.test(l) || !/\b(waitForFunction|until)\(/.test(l))
      return
    if (!lines.slice(i, i + 4).some((x) => x.includes("data-kui-hydrated")))
      return
    rawMarkWaits++
    bad.push(
      `${rel}:${i + 1} ⑱ 하이드레이션 표시를 직접 기다림 — 스트리밍 경계 드러냄 전에 이어 간다(hydratedPage · openReady로)`
    )
  })
}
// ㉑ 네트워크 조용함으로 준비 판정 — 「// networkidle: 이유」 없으면 실패(헤더 ㉑)
let idleWaits = 0
for (const file of gotoFiles) {
  const rel = relPath(process.cwd(), file)
  const lines = readFileSync(file, "utf8").split("\n")
  lines.forEach((l, i) => {
    if (/^\s*(\/\/|\*)/.test(l) || !/["'`]networkidle["'`]/.test(l)) return
    if (
      lines
        .slice(Math.max(0, i - 3), i)
        .some((x) => /\/\/\s*networkidle:/.test(x))
    )
      return void idleWaits++
    bad.push(
      `${rel}:${i + 1} ㉑ networkidle로 준비 판정 — 닫히지 않는 미리 받기 · 연결이 있으면 영영 오지 않는다(openReady · 경계 드러남 · 페이지 조용함으로 기다리거나, 뜻이면 바로 위에 「// networkidle: 이유」)`
    )
  })
}
// ㉒ axe의 하나뿐인 입구 — tests/axe.mjs axeViolations(검사 전 appQuiet) · guardPage가 trackApp(헤더 ㉒)
const AXE_ENTRY = path.resolve(
  import.meta.dirname,
  process.env.AXE_ENTRY ?? "../tests/axe.mjs"
)
let axeCallers = 0
for (const file of gotoFiles) {
  if (path.resolve(file) === AXE_ENTRY) continue
  const rel = relPath(process.cwd(), file)
  const src = readFileSync(file, "utf8")
  if (/\baxeViolations\(|\baxe\(|\bopenAxe\(/.test(src)) axeCallers++
  // 줄을 나눈 형태(window.axe↵.run()도 — 주석 줄을 지운 글 전체에서
  const code = src
    .split("\n")
    .map((l) => (/^\s*(\/\/|\*)/.test(l) ? "" : l))
    .join("\n")
  for (const m of code.matchAll(
    /\baxe\s*\.\s*run\s*\(|axe-core\/axe(\.min)?\.js/g
  ))
    bad.push(
      `${rel}:${code.slice(0, m.index).split("\n").length} ㉒ axe를 직접 호출 — 옮기는 도중(새로고침으로 <title>이 빈 때)의 문서를 검사한다(tests/axe.mjs axeViolations · axe로)`
    )
}
{
  const entry = existsSync(AXE_ENTRY) ? readFileSync(AXE_ENTRY, "utf8") : ""
  const fn =
    entry.match(
      /export async function axeViolations\([^)]*\) \{[\s\S]*?\n\}/
    )?.[0] ?? ""
  const quietAt = fn.indexOf("await appQuiet(page)")
  const runAt = fn.search(/\baxe\s*\.\s*run\s*\(/)
  if (quietAt < 0 || runAt < 0 || quietAt > runAt)
    bad.push(
      `${relPath(process.cwd(), AXE_ENTRY)} ㉒ axeViolations가 재기 전에 appQuiet(page)를 기다리지 않는다`
    )
  const gp =
    readFileSync(LIB, "utf8").match(
      /export function guardPage\(page\) \{[\s\S]*?\n\}/
    )?.[0] ?? ""
  if (!/\btrackApp\(page\)/.test(gp))
    bad.push(
      `${relPath(process.cwd(), LIB)} ㉒ guardPage가 trackApp을 걸지 않는다 — 페이지를 연 뒤의 새로고침을 appQuiet가 모른다`
    )
}
// ⑲ · ⑳ 테스트 페이지 래퍼 — 너비 바꾼 뒤 크기 멈춤 · 헛 waitForURL(헤더 ⑲ · ⑳)
{
  const lib = readFileSync(LIB, "utf8")
  const rel = relPath(process.cwd(), LIB)
  const gp =
    lib.match(/export function guardPage\(page\) \{[\s\S]*?\n\}/)?.[0] ?? ""
  const sv =
    lib.match(
      /export async function setViewport\(page, size\) \{[\s\S]*?\n\}/
    )?.[0] ?? ""
  const callsGuard = lib
    .replace(gp, "")
    .split("\n")
    .some((l) => !/^\s*(\/\/|\*)/.test(l) && /\bguardPage\(page\)/.test(l))
  if (
    !/page\.setViewportSize = async[\s\S]*?await resizeSettled\(page\)/.test(
      gp
    ) ||
    !/await resizeSettled\(page\)/.test(sv)
  )
    bad.push(
      `${rel} ⑲ guardPage · setViewport가 너비를 바꾼 뒤 크기가 멈출 때까지(resizeSettled) 기다리지 않는다`
    )
  if (
    !/page\.waitForURL = async[\s\S]*?urlMatches\(url, page\.__kuiStep\)[\s\S]*?throw new Fail[\s\S]*?page\.__kuiStep = page\.url\(\)/.test(
      gp
    )
  )
    bad.push(
      `${rel} ⑳ guardPage가 waitForURL을 감싸지 않는다 — 앞 단계 주소(페이지를 연 때 · 앞 기다림이 끝난 때)에 이미 맞는 기다림이 빈 채로 지나간다`
    )
  if (!callsGuard)
    bad.push(`${rel} ⑲ · ⑳ tools가 테스트 페이지를 guardPage로 감싸지 않는다`)
}
let rawResizes = 0
for (const file of gotoFiles) {
  if (path.resolve(file) === LIB) continue
  const rel = relPath(process.cwd(), file)
  const lines = readFileSync(file, "utf8").split("\n")
  lines.forEach((l, i) => {
    if (/^\s*(\/\/|\*)/.test(l)) return
    for (const m of l.matchAll(/([\w.]*)\.setViewportSize\(/g)) {
      if (m[1] === "t.page") continue
      rawResizes++
      bad.push(
        `${rel}:${i + 1} ⑲ 직접 setViewportSize — 너비를 바꾼 뒤 크기가 멈추기 전에 읽는다(setViewport(page, 크기) · 테스트는 t.page)`
      )
    }
  })
}
// ㉙ 밀도 · 테마 날로 바꾸기 — setLook으로(헤더 ㉙)
{
  const lib = readFileSync(LIB, "utf8")
  const sl =
    lib.match(
      /export async function setLook\(page, look[^)]*\) \{[\s\S]*?\n\}/
    )?.[0] ?? ""
  if (
    !/await resizeSettled\(page\)/.test(sl) ||
    !/getAnimations\(\)[\s\S]*?\.finished/.test(sl)
  )
    bad.push(
      `${relPath(process.cwd(), LIB)} ㉙ setLook이 바꾼 뒤 크기 멈춤(resizeSettled) · 끝이 있는 모션 끝까지 기다리지 않는다`
    )
}
let rawLooks = 0
let lookReasons = 0
const LOOK_SET =
  /\.dataset\.(density|kuiTheme|radius)\s*=(?!=)|setAttribute\(\s*["'`]data-(density|kui-theme|radius)["'`]/
for (const file of gotoFiles) {
  if (path.resolve(file) === LIB) continue
  const rel = relPath(process.cwd(), file)
  const lines = readFileSync(file, "utf8").split("\n")
  lines.forEach((l, i) => {
    if (/^\s*(\/\/|\*)/.test(l) || !LOOK_SET.test(l)) return
    if (
      lines
        .slice(Math.max(0, i - 3), i)
        .some((x) => /\/\/\s*크기 안 읽음:\s*\S/.test(x))
    ) {
      lookReasons++
      return
    }
    rawLooks++
    bad.push(
      `${rel}:${i + 1} ㉙ 밀도 · 테마를 직접 바꿈 — ResizeObserver가 건 다시 그림 전에 읽는다(setLook(page, look) · 크기를 읽지 않으면 바로 위에 「// 크기 안 읽음: 이유」)`
    )
  })
}
const dblCalls = files.reduce(
  (n, f) =>
    n +
    (readFileSync(f, "utf8").match(/\bt\.dbl\(|\bpressTwice\(/g)?.length ?? 0),
  0
)
const typeCalls = files.reduce(
  (n, f) =>
    n +
    (readFileSync(f, "utf8").match(/\bt\.type\(|\btypeInto\(/g)?.length ?? 0),
  0
)

// ㉕ 그림 본 때끼리의 사이 — MutationObserver 콜백이 시각을 그대로 줄에 쌓음(헤더 ㉕)
const observedTimes = []
for (const f of files) {
  if (path.resolve(f) === LIB) continue
  const src = readFileSync(f, "utf8")
  for (const m of src.matchAll(/new MutationObserver\(/g)) {
    let i = m.index + m[0].length
    for (let depth = 1; i < src.length && depth > 0; i++)
      depth += src[i] === "(" ? 1 : src[i] === ")" ? -1 : 0
    const cb = src.slice(m.index, i).replace(/\/\/.*$/gm, "")
    if (/\.push\(/.test(cb) && /(performance|Date)\.now\(\)(?!\s*-)/.test(cb))
      observedTimes.push(
        `${relPath(process.cwd(), f)}:${src.slice(0, m.index).split("\n").length}`
      )
  }
}
for (const at of observedTimes)
  bad.push(
    `${at} ㉕ MutationObserver 콜백이 그림을 본 시각을 그대로 줄에 쌓는다 — 그 사이는 앱 타이머보다 짧게 잡힐 수 있다(타이머는 첫 렌더보다 먼저 돎). 앱 타이머는 쥔 시계(t.openHeld · t.tick)로`
  )

// ⑨ 톱니 — 파일마다 쉼 수 · 판정 표의 시계 없는 쉼 · 연타 · 두번 줄 수가 기준보다 늘지 않음
const BASELINE = path.resolve(
  import.meta.dirname,
  process.env.REAL_TIME_BASELINE ?? "lib/real-time-baseline.json"
)
const TABLE = path.resolve(import.meta.dirname, "../docs/판정-표.json")
const tableRows = JSON.parse(readFileSync(TABLE, "utf8"))
  .줄.filter((r) => {
    const h = r.테스트?.하기 ?? []
    const real = h.some((x) => "쉼" in x || "연타" in x || "두번" in x)
    const held = Boolean(r.테스트?.시각) || h.some((x) => "막대쥠" in x)
    return r.테스트 && real && !held
  })
  .map((r) => r.id)
const base = existsSync(BASELINE)
  ? JSON.parse(readFileSync(BASELINE, "utf8"))
  : { 파일: {}, 판정표: [] }
let lowered = 0
if (ROOTS.join() === "tests") {
  for (const [f, n] of Object.entries(sleeps).sort()) {
    const was = base.파일[f] ?? 0
    if (n > was)
      bad.push(
        `${f} ⑨ 실제 시간 쉼이 늘었음(${was} → ${n}) — 앱 타이머는 쥔 시계(t.openHeld · t.tick) · 토스트 수명은 t.holdToasts · 그 밖은 조건 기다림(t.box · t.still · settle · waitFor)으로`
      )
    else if (n < was) lowered++
  }
  for (const f of Object.keys(base.파일)) if (!(f in sleeps)) lowered++
  const known = new Set(base.판정표)
  for (const id of tableRows)
    if (!known.has(id))
      bad.push(
        `docs/판정-표.json ${id} ⑨ 시계를 쥐지 않고 쉼 · 연타 · 두번을 씀 — 앱 타이머가 걸리면 시각 · 시계(쥔 시계)나 막대쥠으로`
      )
  if (base.판정표.some((id) => !tableRows.includes(id))) lowered++
  if (process.argv.includes("--update")) {
    const next = {
      파일: Object.fromEntries(
        Object.entries(sleeps)
          .sort()
          .map(([f, n]) => [f, Math.min(n, base.파일[f] ?? n)])
      ),
      판정표: tableRows.filter((id) => known.has(id) || !existsSync(BASELINE)),
    }
    writeFileSync(BASELINE, `${JSON.stringify(next, null, 2)}\n`)
    console.log(`⑨ 기준을 내림 — ${relPath(process.cwd(), BASELINE)}`)
  }
}

// ㉚ 크기 단언은 t.size로 — 위치(x · y)를 비교하지 않는다(헤더 ㉚)
let sizeAsserts = 0
for (const file of files) {
  const rel = relPath(process.cwd(), file)
  const code = readFileSync(file, "utf8")
    .split("\n")
    .map((l) => (/^\s*(\/\/|\*)/.test(l) ? "" : l))
    .join("\n")
  for (const m of code.matchAll(
    /\bt\.eq\(\s*await\s+t\.(rect|box|size)\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)\s*,\s*[\w.$]+(?:\([^()]*\))?\s*,\s*([`"'])((?:(?!\2)[^\n])*)\2/g
  )) {
    if (!/크기|너비/.test(m[3])) continue
    if (m[1] === "size") {
      sizeAsserts++
      continue
    }
    bad.push(
      `${rel}:${code.slice(0, m.index).split("\n").length} ㉚ 「${m[3]}」 — 크기 단언이 t.${m[1]} 상자 전체(x · y 포함)를 비교한다 — 포커스 · hover가 건 스크롤이 늦게 와 위치만 바뀐다(t.size로 너비 · 높이만)`
    )
  }
}

// ㉛ 겹침이 닫힌 뒤 포커스는 focusIs로(헤더 ㉛)
let focusAfterClose = 0
for (const file of files) {
  const rel = relPath(process.cwd(), file)
  const lines = readFileSync(file, "utf8")
    .split("\n")
    .map((l) => (/^\s*(\/\/|\*)/.test(l) ? "" : l))
  lines.forEach((l, i) => {
    const near = lines.slice(Math.max(0, i - 5), i).join("\n")
    if (!/\bclosed\(|state:\s*"detached"/.test(near)) return
    if (/\bfocus(Is|IsHeld|Settles)\(/.test(l)) focusAfterClose++
    if (/\bt\.eq\(\s*await\s+t\.focused\(\)/.test(l))
      bad.push(
        `${rel}:${i + 1} ㉛ 겹침이 닫힌 뒤 포커스를 한 번만 읽는다 — 포커스 되돌림(react-aria FocusScope)은 닫힌 뒤 늦게 올 수 있다(부하에서 body를 읽음). focusIs(t, 기대, 이름)로`
      )
  })
}

// ㉜ Avatar 첫 글자는 avatarInitials로(헤더 ㉜)
let avatarReads = 0
for (const file of files) {
  const rel = relPath(process.cwd(), file)
  const lines = readFileSync(file, "utf8")
    .split("\n")
    .map((l) => (/^\s*(\/\/|\*)/.test(l) ? "" : l))
  // avatar 선택자를 받은 이름(const FACE = '…[data-slot="avatar"]' · const face = ….locator('…avatar…'))
  const names = new Set()
  for (const l of lines) {
    const m = l.match(/\b(?:const|let)\s+(\w+)\s*=.*avatar/i)
    if (m) names.add(m[1])
  }
  const who = [
    "[\"'`][^\"'`]*avatar[^\"'`]*[\"'`]",
    ...[...names].map((n) => `\\b${n}\\b`),
  ].join("|")
  const read = new RegExp(
    `(?:${who})[^\\n;]*?\\.(innerText|textContent|allTextContents|allInnerTexts)\\(`
  )
  lines.forEach((l, i) => {
    if (/\bavatarInitials\(/.test(l)) avatarReads++
    const m = l.match(read)
    if (m)
      bad.push(
        `${rel}:${i + 1} ㉜ Avatar 첫 글자를 DOM 글(${m[1]})로 읽는다 — 첫 글자는 CSS 생성 글(::before)이라 ""가 나온다. avatarInitials(locator)로`
      )
  })
}

if (bad.length) {
  console.error(`테스트가 재는 때 검사 실패 ${bad.length}건`)
  for (const b of bad) console.error(`- ${b}`)
  process.exit(1)
}
console.log(
  `테스트가 측정하는 때 검사 통과 — ${ROOTS.join(" · ")} 파일 ${files.length} · 블록 ${blocks} · 패턴 여섯(① 보임만 뒤 위치 ② 스크롤 넣고 읽기 ③ 약속 판정 ④ scrollTo 뒤 클릭 ⑤ --k 수 ⑥ React 키로 하이드레이션) · ⑦ 브라우저를 띄우는 테스트 도구 ${launchers}(${LAUNCH_ROOTS.join(" · ")}) 모두 runUnit · ⑧ 기다림 상한 ${WAIT_DEFAULT} 밑의 수 0(테스트 ${files.length} + 테스트 도구 폴더 ${capFiles}) · ⑫ 차트 들어옴 t.entered(파일 ${enterFiles}) · ⑬ 시계 심기 ${installs}곳 모두 pauseAt · ⑭ 치기 ${typeCalls}곳 모두 t.type · typeInto · ⑮ runBeforeUnload 0 · ⑯ 두 번 클릭 ${dblCalls}곳 모두 t.dbl · pressTwice · ⑰ 직접 goto ${gotoReady + gotoBefore}곳(하이드레이션 기다림 ${gotoReady} · 「하이드레이션 전」 ${gotoBefore}) · ⑱ 하이드레이션 기다림은 드러냄까지 · 직접 하이드레이션 표시 기다림 ${rawMarkWaits} · ⑲ 너비 바꾼 뒤 크기 멈춤(guardPage · setViewport) · 날 setViewportSize ${rawResizes} · ⑳ 헛 waitForURL 래퍼 · ㉑ networkidle ${idleWaits}곳 모두 이유 주석 · ㉒ axe 입구 하나(부르는 파일 ${axeCallers} · 재기 전 조용함) · ㉓ iframe 안 붙기 · ㉔ 쪽 열기 뒤 크기 멈춤(모션 뺌) · ㉕ 그림 본 때끼리의 사이 0 · ㉗ 처리 중에 다시 누름 ${tally27.dbl + tally27.repeat}곳(빠르게 두 번 ${tally27.dbl} · 여러 번 + 한 번 ${tally27.repeat}) 모두 쥠 · 이유 표시(${tally27.ok}) · 고정 쉼 뒤 RSC 수 0 · ㉘ 날 시계 옮김 ${rawClockRuns}(t.tick · clockRun만) · ㉚ 크기 단언 ${sizeAsserts}곳 모두 t.size · ㉛ 닫힌 뒤 포커스 ${focusAfterClose}곳 모두 focusIs · ㉜ Avatar 첫 글자 ${avatarReads}곳 모두 avatarInitials · ㉙ 날 밀도 · 테마 바꾸기 ${rawLooks}(setLook · 「크기 안 읽음」 ${lookReasons}) · ⑨ 실제 시간 쉼 ${Object.values(sleeps).reduce((a, b) => a + b, 0)}(파일 ${Object.keys(sleeps).length}) · 시계 없는 판정 줄 ${tableRows.length} — 기준보다 늘지 않음${lowered ? ` · 줄어든 곳 ${lowered} — --update로 기준을 내린다` : ""}`
)
