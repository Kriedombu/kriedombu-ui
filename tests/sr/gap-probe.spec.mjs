// 띄어쓰기 탐침(결정 174 · 낭독기 고칠 것 A) — 보이는 글 · 감춘 글 · 옆 칸 글 사이 공백이 낭독에서 사라지는 꼴과 고침 후보를 한 페이지에 모아
// 낭독기가 실제로 읽은 말을 남긴다. 맥 Chromium 접근성 트리에는 공백이 남는데 NVDA에서만 붙은 자리가 있어(Timeline · Price · 페이지 h1),
// 공용 해법은 낭독기로 재고 고른다. 레퍼런스: Drupal #3591112 · #3592976(감춘 글 앞뒤 ::before · ::after "\00a0")
// 돌리기: `SR_SKIP_BUILD=1 pnpm sr:record gap-probe` → .sr-out/<낭독기>-probe/gap-probe.json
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
    "감춘 글 안 앞 공백(지금 Button)",
    "수정 처리 중",
    `<button>수정<span class="sr"> 처리 중</span></button>`,
  ],
  [
    "2",
    "감춘 글 앞뒤 ::before · ::after 줄바꿈 없는 공백(Drupal)",
    "수정 처리 중",
    `<button>수정<span class="sr sr-nbsp">처리 중</span></button>`,
  ],
  [
    "3",
    "공백을 감춘 글 밖에",
    "수정 처리 중",
    `<button>수정 <span class="sr">처리 중</span></button>`,
  ],
  [
    "4",
    "감춘 글 안 앞에 줄바꿈 없는 공백 글자",
    "수정 처리 중",
    `<button>수정<span class="sr">&nbsp;처리 중</span></button>`,
  ],
  [
    "5",
    "글 줄 + 감춘 「필수」 앞 공백(지금 select-base)",
    "은행 필수",
    `<p>은행<span class="sr"> 필수</span></p>`,
  ],
  [
    "6",
    "글 줄 + 감춘 「필수」 ::before · ::after",
    "은행 필수",
    `<p>은행<span class="sr sr-nbsp">필수</span></p>`,
  ],
  [
    "7",
    "grid label 칸 둘(지금 Checkbox)",
    "주문 상태 승인 출고",
    `<label class="g"><input type="checkbox"><span>주문 상태</span><span>승인 출고 배송이 바뀔 때마다 보냅니다.</span></label>`,
  ],
  [
    "8",
    "grid label 첫 칸 뒤 감춘 줄바꿈 없는 공백",
    "주문 상태 승인 출고",
    `<label class="g"><input type="checkbox"><span class="gap-after">주문 상태</span><span>승인 출고 배송이 바뀔 때마다 보냅니다.</span></label>`,
  ],
  [
    "9",
    "grid label 칸 사이 감춘 공백 요소",
    "주문 상태 승인 출고",
    `<label class="g"><input type="checkbox"><span>주문 상태</span><span class="sr">&nbsp;</span><span>승인 출고 배송이 바뀔 때마다 보냅니다.</span></label>`,
  ],
  [
    "10",
    "flex 칸 사이 공백 글 마디(지금 Price)",
    "24,000원 묶음",
    `<p class="f"><strong>24,000원</strong> <span>묶음</span></p>`,
  ],
  [
    "11",
    "flex 첫 칸 뒤 감춘 줄바꿈 없는 공백",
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
    "블록 앞 첫 칸 뒤 감춘 줄바꿈 없는 공백",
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
    "링크 안 블록 둘 · 첫 칸 뒤 감춘 줄바꿈 없는 공백",
    "주문 내역 보기 최근 주문 12건",
    `<a href="#k18"><span class="b gap-after">주문 내역 보기</span><span class="b">최근 주문 12건</span></a>`,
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
  // 맥 Chromium 접근성 트리의 이름 — 낭독기와 견주는 재료(단추 · 링크 · 제목)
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
