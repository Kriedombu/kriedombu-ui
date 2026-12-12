// 빈줄 탐침(결정 183 · 스크린 리더 N2) — 결정 177의 시각적으로 숨긴 텍스트 앞뒤 공백 의사 요소(.kui-sr-only ::before · ::after "\00a0")가 블록 위치에서
// NVDA 「빈줄」을 만든 패턴(22 → 91)과 고침 후보를 한 페이지에 모아 스크린 리더가 읽은 말을 남긴다.
// 근거: NVDA speech.py BLANK_CHUNK_CHARS(nbsp 포함 — 그 글자만 든 줄은 「빈줄」) · gecko_ia2.cpp(display가 inline류가 아니면 블록 —
// 절대 위치 span은 CSS blockification으로 block) · Drupal #3591112 댓글 31(content: "\00a0" / "" — 대체 글을 비우면 Chromium이
// 접근성 트리에서 의사 요소를 뺌 · Blink web_tests accessibility/css-alt-text.html) · GOV.UK PR #3836
// 가르는 것: ① 블록 위치(1–9) — 지금 패턴은 빈줄, 의사 요소 없음 · 대체 글 비움은 빈줄이 없어야 고침 후보
//            ② 띄어쓰기 위치(10–15) — 대체 글 비움에서도 띄어 읽혀야 클래스 하나로 끝남(아니면 인라인용 · 블록용 둘로 나눔)
// 돌리기: `SR_SKIP_BUILD=1 pnpm sr:record blank-probe` → .sr-out/<스크린 리더>-probe/blank-probe.json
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
.sr-alt::before,.sr-alt::after{content:"\\00a0" / ""}
.g{display:grid}
.b{display:block}
`
const TABLE = `<table><caption>주간 매출</caption><tr><th>1주</th><td>10건</td></tr><tr><th>2주</th><td>12건</td></tr></table>`
// [번호, 무엇, 종류(빈줄 · 띄움), 기대, HTML]
export const CASES = [
  [
    "1",
    "블록 사이 빈 감춘 요소 — 지금(공백 의사 요소 · Banner 제목과 설명 사이)",
    "빈줄",
    "빈줄 없음",
    `<div><h3>점검 안내</h3><span class="sr sr-nbsp"></span><p>설명 글입니다.</p></div>`,
  ],
  [
    "2",
    "블록 사이 빈 감춘 요소 — 의사 요소 없음",
    "빈줄",
    "빈줄 없음",
    `<div><h3>점검 안내</h3><span class="sr"></span><p>설명 글입니다.</p></div>`,
  ],
  [
    "3",
    "블록 사이 빈 감춘 요소 — 대체 글 비움",
    "빈줄",
    "빈줄 없음",
    `<div><h3>점검 안내</h3><span class="sr sr-alt"></span><p>설명 글입니다.</p></div>`,
  ],
  [
    "4",
    "감춘 표 싸개 — 지금(ChartData)",
    "빈줄",
    "빈줄 없음",
    `<p>그림 제목</p><div class="sr sr-nbsp">${TABLE}</div><p>그림 뒤 글</p>`,
  ],
  [
    "5",
    "감춘 표 싸개 — 의사 요소 없음",
    "빈줄",
    "빈줄 없음",
    `<p>그림 제목</p><div class="sr">${TABLE}</div><p>그림 뒤 글</p>`,
  ],
  [
    "6",
    "감춘 표 싸개 — 대체 글 비움",
    "빈줄",
    "빈줄 없음",
    `<p>그림 제목</p><div class="sr sr-alt">${TABLE}</div><p>그림 뒤 글</p>`,
  ],
  [
    "7",
    "감춘 표 제목(caption) — 지금(EditableTable)",
    "빈줄",
    "빈줄 없음",
    `<table><caption class="sr sr-nbsp">품목 표</caption><tr><th>품목</th><th>수량</th></tr><tr><td>상자</td><td>3</td></tr></table>`,
  ],
  [
    "8",
    "감춘 표 제목(caption) — 의사 요소 없음",
    "빈줄",
    "빈줄 없음",
    `<table><caption class="sr">품목 표</caption><tr><th>품목</th><th>수량</th></tr><tr><td>상자</td><td>3</td></tr></table>`,
  ],
  [
    "9",
    "감춘 표 제목(caption) — 대체 글 비움",
    "빈줄",
    "빈줄 없음",
    `<table><caption class="sr sr-alt">품목 표</caption><tr><th>품목</th><th>수량</th></tr><tr><td>상자</td><td>3</td></tr></table>`,
  ],
  [
    "10",
    "버튼 안 시각적으로 숨긴 텍스트 — 대체 글 비움(gap-probe 2번의 대체 글 비움)",
    "띄움",
    "수정 처리 중",
    `<button>수정<span class="sr sr-alt">처리 중</span></button>`,
  ],
  [
    "11",
    "글 줄 + 감춘 「필수」 — 대체 글 비움(gap-probe 6번)",
    "띄움",
    "은행 필수",
    `<p>은행<span class="sr sr-alt">필수</span></p>`,
  ],
  [
    "12",
    "grid label 칸 사이 빈 감춘 요소 — 대체 글 비움(gap-probe 25번)",
    "띄움",
    "주문 상태 승인 출고",
    `<label class="g"><input type="checkbox"><span>주문 상태</span><span class="sr sr-alt"></span><span>승인 출고 배송이 바뀔 때마다 보냅니다.</span></label>`,
  ],
  [
    "13",
    "링크 안 블록 둘 · 칸 사이 빈 감춘 요소 — 대체 글 비움(gap-probe 26번)",
    "띄움",
    "주문 내역 보기 최근 주문 12건",
    `<a href="#k13"><span class="b">주문 내역 보기</span><span class="sr sr-alt"></span><span class="b">최근 주문 12건</span></a>`,
  ],
  [
    "14",
    "버튼 안 시각적으로 숨긴 텍스트만 — 대체 글 비움(gap-probe 27번)",
    "띄움",
    "닫기",
    `<button><span class="sr sr-alt">닫기</span></button>`,
  ],
  [
    "15",
    "블록 앞 칸 사이 빈 감춘 요소 — 대체 글 비움(gap-probe 22번)",
    "띄움",
    "12건 전체의 30 퍼센트",
    `<p><span>12건</span><span class="sr sr-alt"></span><span class="b">전체의 30%</span></p>`,
  ],
]

const HTML = `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>blank probe</title><style>${CSS}</style></head>
<body><main><h1>빈줄 탐침</h1>${CASES.map(([n, , , , h]) => `<h2>${n}번</h2>${h}`).join("")}<p>탐침 끝 글</p></main></body></html>`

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

test("빈줄 탐침 — 읽은 말 기록", async ({ page, sr, browserName }) => {
  await page.setContent(HTML, { waitUntil: "load" })
  const first = await enterWebContent(page, sr, browserName)
  const { said, end, repeated, stalled } = await walk(sr, 600, first)
  // 「N번」 제목 사이의 말을 번호마다 묶는다 — 빈줄 셈 · 띄어쓰기 판정 재료
  const byCase = {}
  let cur = null
  for (const s of said) {
    const m = /(\d+)번/.exec(s ?? "")
    if (m && CASES.some(([n]) => n === m[1])) cur = m[1]
    else if (cur) (byCase[cur] ??= []).push(s)
  }
  writeFileSync(
    path.join(OUT, "blank-probe.json"),
    JSON.stringify(
      {
        reader: READER,
        end,
        repeated,
        stalled,
        cases: CASES.map(([n, what, kind, want]) => ({
          n,
          what,
          kind,
          want,
          said: byCase[n] ?? [],
        })),
        said,
      },
      null,
      1
    ) + "\n"
  )
})
