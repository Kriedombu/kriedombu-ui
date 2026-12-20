// 렌더 검사 도우미 테스트(D10 ② — kriedombu-ui/testing checkRender · bin `render`)
//  가. 고정 페이지(서버 없이 — 페이지 가로채기로 HTML · 글꼴을 줌): 깨끗한 페이지 0 · 위반 하나를 넣으면 그 종류만(서피스 안 서피스 kui · 직접 만든 카드 /
//      radius 둘 / 주요 액션 셋 · 다이얼로그 따로 / 글꼴 못 불러옴 · body 첫 글꼴이 다름) · 서피스가 아닌 것(aside-panel · error-state page ·
//      empty-state line · 필 · 서피스 아닌 컴포넌트 안쪽 · 숨은 요소)은 세지 않음 · 위치 규칙(D10 ⑤ 컴포지션 필드 allowedIn · mustNotContain — 셸 밖 페이지 템플릿 ·
//      PlainFrame 밖 FocusPage · 템플릿 안 템플릿은 위반, 셸 안 페이지 템플릿은 통과) · 상품 사진 비율 하나(⑧ — 두 비율이면 위반 · 가로 variant · 숨은 카드는 세지 않음) ·
//      크기 0인 그림(⑨ — 세로 flex 안 mx-auto 래퍼는 위반 · 너비 있는 래퍼 · 숨은 템플릿은 통과) · 잘린 글(⑩ — 모자란 컨테이너의 걸친 줄 · 낮은 템플릿 밖 표지 글은 위반,
//      말줄임 · 꼭 맞는 줄 제한 · 스크롤 컨테이너 · 화면 읽기 전용 · 모두 가려진 줄 · 담는 블록이 바깥인 absolute · 좁은 줄 높이는 통과) ·
//      transform(누락 기능 F14 — 기운 표지 안 줄 제한 글은 통과 · 기운 상자 안 넘친 글 · 상자 안에서 밀려난 줄은 위반 · translate 밴드의 주요 액션은 밴드에 대어 계산 ·
//      기운 0 너비 이미지 영역은 위반) · 크기 0인 컨테이너(누락 기능 F15 — self-start · w-fit 래퍼 안 패널은 위반, 늘인 래퍼 · 숨은 패널 · 빈 컨테이너 · 높이 있는 size 봉쇄는 통과)
//  나. bin render — 작은 HTTP 서버의 깨끗한 페이지 0 · 걸린 페이지 1 · 닿지 않는 주소 1
//  다. 샘플 화면(데모 레지스트리 app/(sample)/_sample/registry.ts의 모든 화면) — 빌드한 앱(pnpm build:review 뒤 · next start)에서 위반 0.
//      kui가 그린 페이지에서 오탐이 없는가를 본다(RENDER_REAL=0이면 건너뜀 · KUI_BASE면 그 서버)
// 환경: REPEAT=n(가.를 n벌 동시에 — 부하) · RENDER_REAL=0 · KUI_BASE · LINE_TIMEOUT_MS
import { readFileSync } from "node:fs"
import http from "node:http"
import path from "node:path"
import { spawn } from "node:child_process"

import { chromium } from "playwright"

import { NESTING_ALLOWED } from "../components/lint/assembly.ts"
import { checkRender } from "../components/testing/index.ts"
import { failLine, runUnit, unitLimit } from "./lib/line-timeout.mjs"
import { screens } from "./lib/paths.mjs"
import { startServer } from "./lib/server.mjs"
import { openReady } from "../tests/lib.mjs"

const ROOT = path.resolve(import.meta.dirname, "..")
const LIMIT = unitLimit(60_000)
const REPEAT = Number(process.env.REPEAT ?? 1)
const FONT = readFileSync(
  path.join(
    ROOT,
    "node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2"
  )
)
const fails = []

// ── 가. 고정 페이지 ──
const css = (font = "/font.woff2") => `
@font-face { font-family: "Pretendard Variable"; src: url(${font}) format("woff2"); font-weight: 45 920; }
body { font-family: "Pretendard Variable", sans-serif; margin: 0; }
.s { border: 1px solid #ccc; border-radius: 8px; padding: 16px; margin: 8px; }
.s12 { border-radius: 12px; }
.hand { border: 1px solid #ddd; border-radius: 8px; padding: 8px; }
.pill { border: 1px solid #ddd; border-radius: 999px; padding: 2px 8px; }
.field { border: 1px solid #ddd; border-radius: 4px; padding: 6px; }
`
const doc = (body, style = css()) =>
  `<!doctype html><html lang="ko"><head><style>${style}</style></head><body>${body}</body></html>`
const PANEL = (inner = "", extra = "", style = "") =>
  `<section data-slot="panel" class="s ${extra}"${style ? ` style="${style}"` : ""}><h2>판</h2>${inner}</section>`
/** 이미지 영역(Photo 루트 형태 — data-slot · data-photo · 비율만 있고 너비는 감싸는 쪽) */
const PHOTO = (style = "") =>
  `<div data-slot="photo" data-photo="none" role="img" aria-label="표지" style="display:block;width:100%;aspect-ratio:2/3;${style}"></div>`
/** 패널 루트의 크기 봉쇄(card.css .kui-panel — container: kui / inline-size) */
const CQ = "container:kui/inline-size"
/** 표지 이미지 영역(Photo 자리 표시자 형태 — 이미지 영역 잘라 냄 · .kui-cover size 봉쇄 · .kui-cover-in 잘라 냄 · 네 줄 제한 제목 · 말줄임 보조 글). tilt는 래퍼의 기울기 */
const COVER = (tilt) =>
  `<div style="grid-column:1;grid-row:1;width:128px;${tilt}"><div data-slot="photo" role="img" aria-label="표지" style="position:relative;display:block;width:100%;aspect-ratio:2/3;overflow:hidden;background:#ddd"><span style="position:absolute;inset:0;container:kui-cover/size"><span style="box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;gap:4cqmin;height:100%;padding:9cqmin;overflow:hidden"><span class="kui-cover-title" style="display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden;font-size:10cqmin;line-height:1.3;overflow-wrap:anywhere">${"가나다라 마바사아 자차카타파하 ".repeat(6)}</span><span style="display:block;min-height:1lh;overflow:hidden;font-size:7cqmin;line-height:1.3;white-space:nowrap;text-overflow:ellipsis">보조 글</span></span></span></div></div>`
/** 여러 줄로 꺾이는 글 */
const LONG =
  "가나다라 마바사아 자차카타파하 가나다라 마바사아 자차카타파하 가나다라 마바사아 자차카타파하 가나다라 마바사아"
const BTN = (n, v = "primary") =>
  Array.from(
    { length: n },
    (_, i) => `<button data-variant="${v}">버튼${i}</button>`
  ).join("")

/** 상품 카드(ProductCard 형태 — 루트 data-slot · variant · 이미지 영역 비율) */
const PRODUCT = (ratio, orientation = "vertical") =>
  `<article data-slot="product-card" data-orientation="${orientation}" data-ratio="${ratio}"><a href="/p">상품</a></article>`

/** 글 앞 아이콘 슬롯이 있는 kui 버튼(Button startIcon 형태 — 첫 자식 .kui-button-icon) */
const ICON_BTN = (label, v = "outline") =>
  `<button class="kui-button" data-variant="${v}"><span class="kui-button-icon">+</span><span>${label}</span></button>`

// [이름, HTML, 기대(종류 → 위반 글 형식 · 없으면 0)]
const CASES = [
  ["깨끗한 페이지", doc(PANEL(BTN(1)) + PANEL(BTN(1, "secondary"))), []],
  [
    "kui 서피스 안 kui 서피스",
    doc(PANEL(PANEL())),
    [/서피스 안 서피스 1 — panel › panel/],
  ],
  [
    "kui 서피스 안 직접 만든 카드",
    doc(PANEL(`<div class="hand">손</div>`)),
    [/서피스 안 서피스 1 — panel › 손\(div\)/],
  ],
  [
    "직접 만든 카드 안 kui 서피스",
    doc(`<div class="hand">${PANEL()}</div>`),
    [/서피스 안 서피스 1 — 손\(div\) › panel/],
  ],
  [
    "서피스가 아닌 것 — aside-panel · error-state page · empty-state line · 필 · 입력 · 서피스 아닌 컴포넌트 안쪽 · 숨은 서피스",
    doc(
      `<aside data-slot="aside-panel" class="s">${PANEL()}</aside>` +
        `<section data-slot="error-state" data-variant="page" class="s">${PANEL()}</section>` +
        PANEL(
          `<div data-slot="empty-state" data-variant="line" class="s">없음</div><span class="pill">칩</span><input class="field"><div data-slot="field"><div class="field">칸</div></div><div style="display:none">${PANEL()}</div>`
        )
    ),
    [],
  ],
  [
    "상자를 그리지 않는 서피스 이름의 래퍼(filter-panel · list-panel) · variant가 outline인 kui 버튼(HeroUI 클래스 button--primary)",
    doc(
      `<div data-slot="filter-panel">${PANEL()}</div>` +
        PANEL(
          `<div data-slot="list-panel"><ul><li>줄</li></ul></div>${BTN(3, "outline").replaceAll("<button", '<button class="button--primary"')}`
        )
    ),
    [],
  ],
  [
    "data-variant가 없는 HeroUI 버튼은 클래스로 셈",
    doc(
      PANEL(
        `<button class="button--primary">가</button><button class="button--primary">나</button><button class="button--primary">다</button>`
      )
    ),
    [/주요 액션 3개\(페이지\)/],
  ],
  [
    "empty-state block은 서피스",
    doc(
      PANEL(
        `<div data-slot="empty-state" data-variant="block" class="s">없음</div>`
      )
    ),
    // 겹침 허용 짝(assembly-fields.ts NESTING_ALLOWED_PAIRS — 측정기와 같은 목록)에 없으면 위반
    NESTING_ALLOWED.includes("panel › empty-state")
      ? []
      : [/panel › empty-state/],
  ],
  [
    "empty-state card(Panel과 같은 서피스) — 페이지 본문에 패널과 나란히는 0",
    doc(
      PANEL() +
        `<div data-slot="empty-state" data-variant="card" class="s">없음</div>`
    ),
    [],
  ],
  [
    "empty-state card를 패널 안에 — 서피스 안 서피스",
    doc(
      PANEL(
        `<div data-slot="empty-state" data-variant="card" class="s">없음</div>`
      )
    ),
    NESTING_ALLOWED.includes("panel › empty-state")
      ? []
      : [/panel › empty-state/],
  ],
  [
    "error-state card(Panel과 같은 서피스) — 페이지 본문에 패널과 나란히는 0",
    doc(
      PANEL() +
        `<section data-slot="error-state" data-variant="card" class="s">실패</section>`
    ),
    [],
  ],
  [
    "error-state card를 패널 안에 — 서피스 안 서피스",
    doc(
      PANEL(
        `<section data-slot="error-state" data-variant="card" class="s">실패</section>`
      )
    ),
    NESTING_ALLOWED.includes("panel › error-state")
      ? []
      : [/panel › error-state/],
  ],
  // 겹침 서피스(대화상자 · 드로어 — OVERLAY_SURFACES): 바깥으로만 센다 — 안의 패널은 서피스 안 서피스 · 얼럿 · 오류 요약은 허용 짝 · radius 검사에는 들지 않음
  [
    "form-dialog 안 panel — 서피스 안 서피스",
    doc(`<div data-slot="form-dialog" class="s">${PANEL()}</div>`),
    [/서피스 안 서피스 1 — form-dialog › panel/],
  ],
  [
    "drawer 안 panel — 서피스 안 서피스",
    doc(`<div data-slot="drawer" class="s">${PANEL()}</div>`),
    [/서피스 안 서피스 1 — drawer › panel/],
  ],
  [
    "form-dialog · drawer 안 alert — 허용 짝",
    doc(
      `<div data-slot="form-dialog" class="s"><div data-slot="alert" class="s">경고</div></div>` +
        `<div data-slot="drawer" class="s"><div data-slot="alert" class="s">안내</div></div>`
    ),
    NESTING_ALLOWED.includes("form-dialog › alert") &&
    NESTING_ALLOWED.includes("drawer › alert")
      ? []
      : [/form-dialog › alert/],
  ],
  [
    "겹침 서피스의 radius는 페이지 서피스 radius와 따로 — 패널 8 · 다이얼로그 12는 0",
    doc(PANEL() + `<div data-slot="form-dialog" class="s s12">창</div>`),
    [],
  ],
  [
    "radius 둘",
    doc(PANEL() + PANEL("", "s12")),
    [/서피스 radius 값 2가지 — 8px\(panel\) · 12px\(panel\)/],
  ],
  ["주요 액션 셋", doc(PANEL(BTN(3))), [/주요 액션 3개\(페이지\)/]],
  // D10 F5 — 스크롤 컨테이너가 잘라 낸 버튼은 세지 않음(한 장씩 보이는 Rail 배너 — 슬라이드를 모두 DOM에 둠) · 엿보이는 장은 셈 · 문서 아래쪽은 셈
  [
    "스크롤 영역 밖 — 한 장씩 보이는 배너 4장(장마다 주요 액션 1)은 1 · 문서 아래쪽 주요 액션은 셈",
    doc(
      `<div style="display:flex;overflow-x:auto;width:400px">${Array.from(
        { length: 4 },
        (_, i) => `<div style="flex:0 0 100%">배너 ${i}${BTN(1)}</div>`
      ).join("")}</div><div style="height:3000px"></div>${BTN(1)}`
    ),
    [],
  ],
  [
    "스크롤 영역 안 엿보이는 장도 셈 — 40% 너비 3장이 보이면 3",
    doc(
      `<div style="display:flex;overflow:hidden;width:400px">${Array.from(
        { length: 5 },
        (_, i) => `<div style="flex:0 0 40%">장 ${i}${BTN(1)}</div>`
      ).join("")}</div>`
    ),
    [/주요 액션 3개\(페이지\)/],
  ],
  [
    "다이얼로그는 따로 — 페이지 2 · 다이얼로그 2는 통과, 다이얼로그 3은 위반",
    doc(
      PANEL(BTN(2)) +
        `<div role="dialog" aria-label="확인">${BTN(2)}</div>` +
        `<div role="alertdialog" aria-label="지우기">${BTN(3)}</div>`
    ),
    [/주요 액션 3개\(다이얼로그 2\(지우기\)\)/],
  ],
  [
    "위치 — 셸 안 페이지 템플릿 · 셸 없는 템플릿 안 가운데 한 장은 통과(컴포지션 필드 allowedIn)",
    doc(
      `<div data-slot="shell"><main><div data-slot="list-page">${PANEL()}</div></main></div>` +
        `<main data-slot="plain-frame"><div data-slot="focus-page">${PANEL()}</div></main>`
    ),
    [],
  ],
  [
    "위치 — 셸 밖 페이지 템플릿 · PlainFrame 밖 FocusPage · 템플릿 안 템플릿(컴포지션 필드 allowedIn · mustNotContain)",
    doc(
      `<div data-slot="list-page">${PANEL()}</div>` +
        `<div data-slot="shell"><div data-slot="focus-page"></div></div>` +
        `<div data-slot="shell"><div data-slot="detail-page"><div data-slot="form-page"></div></div></div>`
    ),
    [
      /위치 규칙 3 — DetailPage — 안에 form-page을 두지 않습니다\(1\) \/ FocusPage — plain-frame 안에 둡니다\(지금 밖\) \/ ListPage — plain-frame · shell 안에 둡니다\(지금 밖\)\./,
    ],
  ],
  [
    "상위 이동 — 헤더 상위 링크만이면 통과(웹 셸 · 규칙 4.7 · 결정 147)",
    doc(
      `<div data-slot="page-head"><div data-slot="page-parent"><a href="/l">목록</a></div><h1>상세</h1></div>${PANEL()}`
    ),
    [],
  ],
  [
    "상위 이동 — 현재 위치 + 문서 템플릿 앱 바 뒤로는 통과(작업 화면의 따로 된 이동)",
    doc(
      `<nav data-slot="breadcrumb"><a href="/">홈</a></nav><div data-slot="document-bar"><a data-slot="document-back" href="/l">뒤로</a></div>${PANEL()}`
    ),
    [],
  ],
  [
    "상위 이동 둘 — 현재 위치 + 헤더 상위 링크(숨은 현재 위치는 셈하지 않음)",
    doc(
      `<nav data-slot="breadcrumb"><a href="/">홈</a></nav><nav data-slot="breadcrumb" hidden><a href="/">홈</a></nav>` +
        `<div data-slot="page-head"><div data-slot="page-parent"><a href="/l">목록</a></div><h1>상세</h1></div>${PANEL()}`
    ),
    [
      /상위 이동 둘 — 현재 위치\(Breadcrumb 1\)와 헤더 상위 링크\(parentLink 1\)/,
    ],
  ],
  // ⑦ 액션 바 아이콘(결정 161 G3-2) — 헤더 액션 영역 한 줄에서 글 앞 아이콘을 섞지 않음 · 「더보기」(page-more)와 숨은 버튼은 셈하지 않음
  [
    "액션 바 아이콘 — 모두 있음 · 모두 없음 · 「더보기」와 숨은 버튼은 셈하지 않음 · 액션 바가 다르면 따로",
    doc(
      `<div data-slot="page-actions">${ICON_BTN("복제")}<button class="kui-button" data-slot="page-more"><span>더보기</span><span class="kui-button-icon">v</span></button><span style="display:none"><button class="kui-button"><span>숨음</span></button></span>${ICON_BTN("초대")}</div>` +
        `<div data-slot="page-actions"><button class="kui-button" data-variant="outline"><span>인쇄</span></button></div>` +
        PANEL()
    ),
    [],
  ],
  [
    "액션 바 아이콘 섞임 — 아이콘 있는 primary 버튼 + 아이콘 없는 보조",
    doc(
      `<div data-slot="page-actions"><button class="kui-button" data-variant="outline"><span>복제</span></button>${ICON_BTN("초대")}</div>${PANEL()}`
    ),
    [/액션 바 아이콘 섞임 1 — 1개 없음\(복제\)/],
  ],
  // ⑧ 상품 사진 비율 하나(기초 5 · 결정 161 ④) — 보이는 세로 상품 카드의 data-ratio가 한 가지. 가로 variant · 숨은 카드는 세지 않음
  [
    "사진 비율 — 두 그리드가 같은 비율 · 가로 형태 1:1 섞임 · 숨은 다른 비율은 통과",
    doc(
      `<ul data-slot="card-grid">${PRODUCT("4:5")}${PRODUCT("4:5")}</ul>` +
        `<ul data-slot="card-grid">${PRODUCT("4:5")}</ul>` +
        PRODUCT("1:1", "horizontal") +
        `<div hidden>${PRODUCT("2:3")}</div>` +
        PANEL()
    ),
    [],
  ],
  [
    "사진 비율 둘 — 그리드 1:1 + 그리드 4:5 + 그리드 밖 카드 4:5",
    doc(
      `<ul data-slot="card-grid">${PRODUCT("1:1")}${PRODUCT("1:1")}</ul>` +
        `<ul data-slot="card-grid">${PRODUCT("4:5")}</ul>` +
        PRODUCT("4:5") +
        PANEL()
    ),
    [/상품 사진 비율 2가지 — 1:1\(카드 2\) · 4:5\(카드 2\)/],
  ],
  // ⑨ 크기 0인 그림(누락 기능 F9) — 세로 flex 패널 안 mx-auto 래퍼는 내용 너비(0)로 줄어 비율만 있는 이미지 영역이 0×0. 너비 있는 래퍼 · 숨은 이미지 영역은 통과
  [
    "크기 0인 그림 아님 — 너비 있는 래퍼 · 숨은 이미지 영역 · 펼친 flex 항목",
    doc(
      PANEL(
        `<div style="margin:0 auto;width:144px">${PHOTO()}</div><div hidden>${PHOTO()}</div><div style="display:flex">${PHOTO("flex:1")}</div>`,
        "",
        "display:flex;flex-direction:column"
      )
    ),
    [],
  ],
  [
    "크기 0인 그림 — 세로 flex 패널 안 mx-auto max-w 래퍼(웹 d-l1 상세)",
    doc(
      PANEL(
        `<div style="margin:0 auto;max-width:144px">${PHOTO()}</div>`,
        "",
        "display:flex;flex-direction:column"
      )
    ),
    [/크기 0인 그림 1 — photo\(표지\) 0×0/],
  ],
  // ⑩ 잘린 글(누락 기능 F13) — 잘라 내는 상자에 걸쳐 일부만 보이는 줄. 말줄임 · 꼭 맞는 줄 제한 · 스크롤 컨테이너 · 화면 읽기 전용 · 모두 가려진 줄 ·
  // 담는 블록이 바깥인 absolute · 줄 높이보다 큰 글자 상자는 통과
  [
    "잘린 글 아님 — 말줄임(템플릿 안 말줄임 줄도) · 꼭 맞는 줄 제한 · 스크롤 영역 · 화면 읽기 전용 · 접힌 영역 · absolute 담는 블록 · 좁은 줄 높이",
    doc(
      PANEL(
        `<p style="width:80px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${LONG}</p>` +
          `<p style="width:120px;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;line-height:20px">${LONG}</p>` +
          `<div style="height:40px;overflow:auto"><p style="line-height:24px;margin:0">${LONG}</p></div>` +
          `<span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap">${LONG}</span>` +
          `<div style="max-height:0;overflow:hidden"><p>${LONG}</p></div>` +
          `<div style="position:relative;height:80px"><div style="overflow:hidden;height:10px"><p style="position:absolute;top:0;margin:0;line-height:24px">바깥 담는 블록</p></div></div>` +
          `<div style="overflow:hidden;height:16px"><p style="margin:0;font-size:16px;line-height:16px">좁은 줄 높이</p></div>` +
          // 잘라 내는 템플릿 안 말줄임 줄(표지 보조 글 .kui-cover-sub 형태 — 긴 낱말은 말줄임 상자에서 접힘)
          `<div style="position:relative;width:120px;height:60px;overflow:hidden"><span style="position:absolute;inset:0;padding:8px;display:flex;flex-direction:column"><span style="overflow:hidden;white-space:nowrap;text-overflow:ellipsis">Pneumonoultramicroscopicsilicovolcanoconiosis</span></span></div>`
      )
    ),
    [],
  ],
  [
    "잘린 글 — 높이가 모자란 영역의 셋째 줄",
    doc(
      PANEL(
        `<div style="width:120px;height:60px;overflow:hidden"><p style="margin:0;line-height:24px">${LONG}</p></div>`
      )
    ),
    [/잘린 글 1 — “가나다라 마바사아 자차카타파하…” p\(panel\) — 아래/],
  ],
  [
    "잘린 글 — 낮은 이미지 영역(16:9) 밖으로 나간 네 줄 표지 글(웹 /kit/placeholder · 누락 기능 F11)",
    doc(
      PANEL(
        `<div style="position:relative;width:160px;aspect-ratio:16/9;overflow:hidden"><span style="position:absolute;inset:0;padding:14px;display:flex;flex-direction:column"><span class="kui-cover-title" style="flex:none;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden;font-size:16px;line-height:1.3">${LONG}</span></span></div>`
      )
    ),
    [
      /잘린 글 1 — “가나다라 마바사아 자차카타파하…” span\.kui-cover-title\(panel\) — 아래/,
    ],
  ],
  // 누락 기능 F14 — transform은 레이아웃이 아니라 그림만 옮긴다: 자르는 상자 자신이나 그 위의 transform은 잘림을 바꾸지 않고,
  // 글과 자르는 상자 사이의 transform만 글을 상자에 대어 옮긴다(자르는 상자의 좌표계에서 잼)
  [
    "잘린 글 아님 — 기운 표지(rotate · transform) 안 줄 제한 글 · 잘라 내는 배너에 걸친 기운 표지(웹 /presets/d-l1 · 누락 기능 F14)",
    doc(
      `<div style="position:relative;width:1200px;height:360px;overflow:hidden"><div style="position:absolute;top:0;bottom:0;right:0;width:42%"><div style="position:relative;display:grid;height:100%;place-items:center"><div style="position:relative;display:grid;place-items:center">${COVER("rotate:-12deg;translate:-64px 0")}${COVER("z-index:10")}${COVER("transform:rotate(12deg) translateX(64px)")}</div></div></div></div>` +
        PANEL()
    ),
    [],
  ],
  [
    "잘린 글 — 기운 상자 안 높이가 모자란 글 · 기운 상자 안에서 translate로 밀려난 줄(누락 기능 F14)",
    doc(
      PANEL(
        `<div style="rotate:15deg;width:120px;height:60px;overflow:hidden;margin:40px"><p style="margin:0;line-height:24px">${LONG}</p></div>` +
          `<div style="rotate:-8deg;width:200px;height:60px;overflow:hidden;margin:40px"><p style="margin:0;line-height:20px;translate:0 50px">아래로 밀린 줄</p></div>`
      )
    ),
    [
      /잘린 글 2 — “가나다라 마바사아 자차카타파하…” p\(panel\) — 아래 \/ “아래로 밀린 줄” p\(panel\) — 아래/,
    ],
  ],
  [
    "주요 액션 — translate로 슬라이드하는 밴드는 밴드 상자에 대어 셈(40% 너비 5장을 -560px 밀면 보이는 2장 · 누락 기능 F14 같은 패턴 ②)",
    doc(
      `<div style="overflow:hidden;width:400px"><div style="display:flex;transform:translateX(-560px)">${Array.from(
        { length: 5 },
        (_, i) => `<div style="flex:0 0 160px">장 ${i}${BTN(1)}</div>`
      ).join("")}</div></div>`
    ),
    [],
  ],
  [
    "크기 0인 그림 — 기운 이미지 영역(화면의 축 맞춘 상자는 0이 아님 · 누락 기능 F14 같은 패턴 ⑨)",
    doc(PANEL(PHOTO("width:0;aspect-ratio:auto;height:100px;rotate:45deg"))),
    [/크기 0인 그림 1 — photo\(표지\) 0×100/],
  ],
  // 누락 기능 F15 — 크기 컨테인먼트 컨테이너(Panel 루트 container: kui / inline-size)은 제 내용으로 너비를 정하지 않아 내용 너비 래퍼 안에서 너비 0
  [
    "크기 0인 칸 아님 — 늘인 래퍼 · w-full 래퍼 안 패널 · 숨은 패널 · 빈 크기 컨테인먼트 칸 · 높이 있는 size 봉쇄 칸",
    doc(
      `<div style="display:flex;flex-direction:column;width:320px">` +
        `<div>${PANEL("", "", CQ)}</div>` +
        `<div style="align-self:flex-start;width:100%">${PANEL("", "", CQ)}</div>` +
        `<div style="align-self:flex-start" hidden>${PANEL("", "", CQ)}</div>` +
        `<div style="align-self:flex-start"><div style="container-type:inline-size;padding:4px"></div></div>` +
        `<div style="position:relative;height:80px"><span style="position:absolute;inset:0;container-type:size">표지</span></div>` +
        `</div>`
    ),
    [],
  ],
  [
    "크기 0인 칸 — 세로 flex 안 self-start 래퍼 · w-fit 래퍼 안 패널(웹 d-l3 신청 칸 · 누락 기능 F15)",
    doc(
      `<div style="display:flex;flex-direction:column;width:320px">` +
        `<div style="align-self:flex-start">${PANEL("<p>신청</p>", "", CQ)}</div>` +
        `<div style="width:fit-content">${PANEL("<p>신청</p>", "", CQ)}</div>` +
        `</div>`
    ),
    [/크기 0인 컨테이너 2 — panel 내용 너비 0\./],
  ],
  [
    "글꼴을 불러오지 못함",
    doc(PANEL(), css("/없는-글꼴.woff2")),
    [/글꼴 pretendard을 로드하지 않았습니다/],
  ],
  [
    "body 첫 글꼴이 다름",
    doc(
      `<p style="font-family:'Pretendard Variable'">가</p>${PANEL()}`,
      css() + "body { font-family: Arial, sans-serif; }"
    ),
    [/body 글꼴의 첫 이름이 Arial/],
  ],
]

async function fixtureRound(browser, round) {
  const ctx = await browser.newContext()
  try {
    for (const [name, html, want] of CASES)
      await runUnit(
        `가. ${name}${REPEAT > 1 ? ` #${round}` : ""}`,
        LIMIT,
        async (own) => {
          const page = own(await ctx.newPage())
          await page.route("http://kit.test/**", (route) => {
            const u = new URL(route.request().url())
            if (u.pathname === "/font.woff2")
              return route.fulfill({ body: FONT, contentType: "font/woff2" })
            if (u.pathname === "/")
              return route.fulfill({
                body: html,
                contentType: "text/html; charset=utf-8",
              })
            return route.fulfill({ status: 404, body: "" })
          })
          // 하이드레이션 전: 바깥 테스트 페이지(route로 만든 글 — 앱이 아니어서 하이드레이션 표시 없음)
          await page.goto("http://kit.test/")
          const r = await checkRender(page)
          const ok =
            r.violations.length === want.length &&
            want.every((re, i) => re.test(r.violations[i]))
          if (!ok)
            fails.push(
              `가. ${name} — 기대 ${want.length}건 · 잰 것 ${JSON.stringify(r.violations)}`
            )
        }
      ).catch((e) => fails.push(failLine(`가. ${name}`, e)))
  } finally {
    await ctx.close()
  }
}

// ── 나. bin render ──
async function cliRound() {
  const pages = {
    "/ok": doc(PANEL(BTN(1)), css("/font.woff2")),
    "/bad": doc(PANEL(PANEL()) + PANEL(BTN(3)), css("/font.woff2")),
  }
  const server = http.createServer((req, res) => {
    if (req.url === "/font.woff2") return res.end(FONT)
    res.setHeader("content-type", "text/html; charset=utf-8")
    res.end(pages[req.url] ?? "")
  })
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok))
  const base = `http://127.0.0.1:${server.address().port}`
  try {
    const bin = (args) =>
      new Promise((ok) => {
        // spawnSync는 이 프로세스(HTTP 서버)를 멈춘다 — 비동기로 띄운다
        const c = spawn(
          process.execPath,
          [path.join(ROOT, "bin/kriedombu-ui.mjs"), "render", ...args],
          { cwd: ROOT }
        )
        let out = ""
        c.stdout.on("data", (d) => (out += d))
        c.stderr.on("data", (d) => (out += d))
        c.on("close", (status) => ok({ status, out }))
      })
    await runUnit("나. bin render", LIMIT, async () => {
      const ok = await bin([`${base}/ok`])
      if (ok.status !== 0 || !/통과/.test(ok.out))
        fails.push(`나. 깨끗한 페이지가 0이 아니다 — ${ok.status} ${ok.out}`)
      const bad = await bin([`${base}/ok`, `${base}/bad`])
      if (
        bad.status !== 1 ||
        !/서피스 안 서피스 1/.test(bad.out) ||
        !/주요 액션 3개/.test(bad.out)
      )
        fails.push(
          `나. 걸린 페이지가 1 · 두 종류가 아니다 — ${bad.status} ${bad.out}`
        )
      const off = await bin([`${base}/ok`, "--max-primary", "0"])
      if (off.status !== 1)
        fails.push(`나. --max-primary 0이 걸리지 않는다 — ${off.status}`)
      const down = await bin(["http://127.0.0.1:9/"])
      if (down.status !== 1 || !/응답 없는 주소/.test(down.out))
        fails.push(
          `나. 닿지 않는 주소가 1이 아니다 — ${down.status} ${down.out}`
        )
    }).catch((e) => fails.push(failLine("나. bin render", e)))
  } finally {
    server.close()
  }
}

// ── 다. 샘플 화면 ──
async function realRound(browser) {
  const server = process.env.KUI_BASE
    ? { base: process.env.KUI_BASE, stop() {} }
    : await startServer("RENDER_PORT")
  const seen = []
  try {
    const ctx = await browser.newContext({
      viewport: { width: 1280, height: 900 },
    })
    try {
      for (const s of screens())
        await runUnit(`다. ${s.slug}`, LIMIT, async (own) => {
          const page = own(await ctx.newPage())
          await openReady(page, server.base + s.path)
          const r = await checkRender(page)
          seen.push(
            `${s.slug} 서피스 ${r.surfaces} · 주 ${r.primary.map((p) => p.count).join("/")} · radius ${Object.keys(r.radii).join(" ") || "-"} · 글꼴 ${r.font?.body}`
          )
          if (r.violations.length)
            fails.push(`다. ${s.slug}(${s.path}) — ${r.violations.join(" / ")}`)
        }).catch((e) => fails.push(failLine(`다. ${s.slug}`, e)))
    } finally {
      await ctx.close()
    }
  } finally {
    server.stop()
  }
  if (process.env.RENDER_DUMP === "1") console.log(seen.join("\n"))
  return seen.length
}

const t0 = Date.now()
const browser = await chromium.launch()
let real = 0
try {
  await Promise.all(
    Array.from({ length: REPEAT }, (_, i) => fixtureRound(browser, i + 1))
  )
  await cliRound()
  if (process.env.RENDER_REAL !== "0") real = await realRound(browser)
} finally {
  await browser.close()
}
if (fails.length) {
  console.error(
    `렌더 검사 도우미 실패 ${fails.length}건\n- ${fails.join("\n- ")}`
  )
  process.exit(1)
}
console.log(
  `렌더 검사 도우미 통과 — 고정 페이지 ${CASES.length}${REPEAT > 1 ? ` × ${REPEAT}회 동시` : ""} · bin render 4 · 샘플 화면 ${real}${process.env.RENDER_REAL === "0" ? "(건너뜀)" : ""} · ${Math.round((Date.now() - t0) / 1000)}초`
)
