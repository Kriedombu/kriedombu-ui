// 띄어쓰기 탐침(결정 174 · 스크린 리더 고칠 것 A) — 보이는 글 · 시각적으로 숨긴 텍스트 · 옆 칸 글 사이 공백이 낭독에서 사라지는 패턴과 고침 후보를 한 페이지에 모아
// 스크린 리더가 실제로 읽은 말을 남긴다. 맥 Chromium 접근성 트리에는 공백이 남는데 NVDA에서만 붙은 위치가 있어(Timeline · Price · 페이지 h1),
// 공용 해법은 스크린 리더로 측정하고 고른다. 레퍼런스: Drupal #3591112 · #3592976(시각적으로 숨긴 텍스트 앞뒤 ::before · ::after "\00a0")
// 돌리기: `SR_SKIP_BUILD=1 pnpm sr:record gap-probe` → .sr-out/<스크린 리더>-probe/gap-probe.json
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

import { READER, WIN, enterWebContent, test, walk } from "./reader.mjs"

const OUT = path.resolve(`.sr-out/${READER}-probe`)
mkdirSync(OUT, { recursive: true })

// components/styles/base.css .kui-sr-only와 같은 값
const SR =
  "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0"
const CSS = `
.sr{${SR}}
.sr-nbsp::before,.sr-nbsp::after{content:"\\00a0"}
.gap-after::after{content:"\\00a0";${SR}}
.g{display:grid}
.f{display:flex;gap:8px;align-items:baseline}
.b{display:block}
`
// [번호, 무엇, 기대(띄어 읽어야 할 말), HTML]
export const CASES = [
  [
    "1",
    "시각적으로 숨긴 텍스트 안 앞 공백(지금 Button)",
    "수정 처리 중",
    `<button>수정<span class="sr"> 처리 중</span></button>`,
  ],
  [
    "2",
    "시각적으로 숨긴 텍스트 앞뒤 ::before · ::after 줄바꿈 없는 공백(Drupal)",
    "수정 처리 중",
    `<button>수정<span class="sr sr-nbsp">처리 중</span></button>`,
  ],
  [
    "3",
    "공백을 시각적으로 숨긴 텍스트 밖에",
    "수정 처리 중",
    `<button>수정 <span class="sr">처리 중</span></button>`,
  ],
  [
    "4",
    "시각적으로 숨긴 텍스트 안 앞에 줄바꿈 없는 공백 글자",
    "수정 처리 중",
    `<button>수정<span class="sr">&nbsp;처리 중</span></button>`,
  ],
  [
    "5",
    "글 줄 + 숨긴 「필수」 앞 공백(지금 select-base)",
    "은행 필수",
    `<p>은행<span class="sr"> 필수</span></p>`,
  ],
  [
    "6",
    "글 줄 + 숨긴 「필수」 ::before · ::after",
    "은행 필수",
    `<p>은행<span class="sr sr-nbsp">필수</span></p>`,
  ],
  [
    "7",
    "grid label 셀 둘(지금 Checkbox)",
    "주문 상태 승인 출고",
    `<label class="g"><input type="checkbox"><span>주문 상태</span><span>승인 출고 배송이 바뀔 때마다 보냅니다.</span></label>`,
  ],
  [
    "8",
    "grid label 첫 셀 뒤 숨긴 줄바꿈 없는 공백",
    "주문 상태 승인 출고",
    `<label class="g"><input type="checkbox"><span class="gap-after">주문 상태</span><span>승인 출고 배송이 바뀔 때마다 보냅니다.</span></label>`,
  ],
  [
    "9",
    "grid label 셀 사이 숨긴 공백 요소",
    "주문 상태 승인 출고",
    `<label class="g"><input type="checkbox"><span>주문 상태</span><span class="sr">&nbsp;</span><span>승인 출고 배송이 바뀔 때마다 보냅니다.</span></label>`,
  ],
  [
    "10",
    "flex 항목 사이 공백 글 마디(지금 Price)",
    "24,000원 묶음",
    `<p class="f"><strong>24,000원</strong> <span>묶음</span></p>`,
  ],
  [
    "11",
    "flex 첫 항목 뒤 숨긴 줄바꿈 없는 공백",
    "24,000원 묶음",
    `<p class="f"><strong class="gap-after">24,000원</strong><span>묶음</span></p>`,
  ],
  [
    "12",
    "인라인 칸 사이 공백 글 마디(지금 페이지 h1)",
    "1 Button",
    `<h3><span>1</span> <span>Button</span></h3>`,
  ],
  [
    "13",
    "인라인 칸 사이 줄바꿈 없는 공백 글자",
    "1 Button",
    `<h3><span>1</span>&nbsp;<span>Button</span></h3>`,
  ],
  [
    "14",
    "인라인 첫 칸 안 끝 공백",
    "1 Button",
    `<h3><span>1 </span><span>Button</span></h3>`,
  ],
  [
    "15",
    "블록 앞 공백 글 마디(지금 StatTiles)",
    "12건 전체의 30 퍼센트",
    `<p><span>12건</span> <span class="b">전체의 30%</span></p>`,
  ],
  [
    "16",
    "블록 앞 첫 칸 뒤 숨긴 줄바꿈 없는 공백",
    "12건 전체의 30 퍼센트",
    `<p><span class="gap-after">12건</span><span class="b">전체의 30%</span></p>`,
  ],
  [
    "17",
    "링크 안 블록 둘(지금 LinkCard)",
    "주문 내역 보기 최근 주문 12건",
    `<a href="#k17"><span class="b">주문 내역 보기</span><span class="b">최근 주문 12건</span></a>`,
  ],
  [
    "18",
    "링크 안 블록 둘 · 첫 칸 뒤 숨긴 줄바꿈 없는 공백",
    "주문 내역 보기 최근 주문 12건",
    `<a href="#k18"><span class="b gap-after">주문 내역 보기</span><span class="b">최근 주문 12건</span></a>`,
  ],
  // 둘째 세트(2026-12-10 스팀덱) — 9번(셀 사이 숨긴 공백 요소)이 grid 밖 패턴에서도 통하는지 · 실제로 붙던 위치(링크 안 flex · React 글 마디)
  [
    "19",
    "링크 안 블록 둘 · 칸 사이 숨긴 공백 요소",
    "주문 내역 보기 최근 주문 12건",
    `<a href="#k19"><span class="b">주문 내역 보기</span><span class="sr">&nbsp;</span><span class="b">최근 주문 12건</span></a>`,
  ],
  [
    "20",
    "링크 안 flex 항목 사이 공백 글 마디(지금 product-card Price)",
    "24,000원 묶음",
    `<a href="#k20"><span class="f"><strong>24,000원</strong> <span>묶음</span></span></a>`,
  ],
  [
    "21",
    "링크 안 flex 항목 사이 숨긴 공백 요소",
    "24,000원 묶음",
    `<a href="#k21"><span class="f"><strong>24,000원</strong><span class="sr">&nbsp;</span><span>묶음</span></span></a>`,
  ],
  [
    "22",
    "블록 앞 칸 사이 숨긴 공백 요소(15번 고침)",
    "12건 전체의 30 퍼센트",
    `<p><span>12건</span><span class="sr">&nbsp;</span><span class="b">전체의 30%</span></p>`,
  ],
  [
    "23",
    "제목 안 React 글 마디 셋(「1」 「 」 「Button」 — 지금 페이지 h1)",
    "1 Button",
    `<h3 id="k23"></h3><script>document.getElementById("k23").append(document.createTextNode("1"), document.createTextNode(" "), document.createTextNode("Button"), document.createTextNode(" — "), document.createTextNode("버튼"))</script>`,
  ],
  // 셋째 세트 — 서버 그림(SSR)의 글 마디 사이 주석(<!-- -->) · 시각적으로 숨긴 텍스트 클래스의 ::before · ::after 공백만으로 셀 사이를 띄우는 빈 요소
  [
    "24",
    "제목 안 SSR 글 마디(주석 사이 — 지금 페이지 h1 서버 그림)",
    "1 Button",
    `<h3>1<!-- --> <!-- -->Button<!-- --> — <!-- -->버튼</h3>`,
  ],
  [
    "25",
    "grid label 셀 사이 빈 숨긴 요소(::before · ::after 공백만)",
    "주문 상태 승인 출고",
    `<label class="g"><input type="checkbox"><span>주문 상태</span><span class="sr sr-nbsp"></span><span>승인 출고 배송이 바뀔 때마다 보냅니다.</span></label>`,
  ],
  [
    "26",
    "링크 안 블록 둘 · 칸 사이 빈 숨긴 요소(::before · ::after 공백만)",
    "주문 내역 보기 최근 주문 12건",
    `<a href="#k26"><span class="b">주문 내역 보기</span><span class="sr sr-nbsp"></span><span class="b">최근 주문 12건</span></a>`,
  ],
  [
    "27",
    "버튼 안 시각적으로 숨긴 텍스트만(::before · ::after 공백 — 이름이 시각적으로 숨긴 텍스트뿐인 버튼)",
    "닫기",
    `<button><span class="sr sr-nbsp">닫기</span></button>`,
  ],
]

const HTML = `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>gap probe</title><style>${CSS}</style></head>
<body><main><h1>띄어쓰기 탐침</h1>${CASES.map(([n, , , h]) => `<h2>${n}번</h2>${h}`).join("")}</main></body></html>`

if (WIN)
  test.use({
    nvdaStartOptions: {
      capture: "initial",
      settings: {
        virtualBuffers: { useScreenLayout: false },
        vision: {
          NVDAHighlighter: {
            enabled: false,
            highlightFocus: false,
            highlightNavigator: false,
            highlightBrowseMode: false,
          },
        },
      },
    },
  })

test("띄어쓰기 탐침 — 읽은 말 기록", async ({ page, sr, browserName }) => {
  await page.setContent(HTML, { waitUntil: "load" })
  const first = await enterWebContent(page, sr, browserName)
  const { said, end, repeated, stalled } = await walk(sr, 400, first)
  // 맥 Chromium 접근성 트리의 이름 — 스크린 리더와 견주는 재료(버튼 · 링크 · 제목)
  const tree = await page.locator("main").ariaSnapshot()
  writeFileSync(
    path.join(OUT, "gap-probe.json"),
    JSON.stringify(
      {
        reader: READER,
        end,
        repeated,
        stalled,
        cases: CASES.map(([n, what, want]) => ({ n, what, want })),
        said,
        tree,
      },
      null,
      1
    ) + "\n"
  )
})
