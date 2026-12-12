// 빈줄 순수 HTML 탐침(결정 189) — 우리 컴포넌트 · 스타일이 하나도 없는 HTML에서도 NVDA가 같은 위치를 「빈줄」로 읽는지 본다.
// 2차 탐침(blank-cause) 뒤 남은 위치 셋 — 표 입력 칸 뒤(editable-table) · 문단 끝 링크 뒤(tabs) · iframe 안팎(site-frame · plain-frame · split-pane) — 은
// 같은 조건에서도 났다 안 났다 했고, 페이지 전체를 다시 그리게 하는 variant(main 역할을 바꿈 · 스타일을 더함)에서 편집 표의 입력 칸 모두에 났다.
// 순수 HTML에서도 나면 NVDA × Chromium의 동작이라 우리가 고칠 것이 아니고, 나지 않으면 우리 마크업에서 다시 찾는다
// variant 둘: 그대로 · 다시그림(페이지가 뜬 뒤 main의 역할을 바꿔 접근성 트리를 다시 만들게 함)
// 함께: 템플릿 데모를 iframe 없이 바로 연 페이지(/frame-demo/site-frame · plain-frame) — 앱에서 쓰는 형태
// 돌리기: `pnpm sr:record blank-plain.spec` → .sr-out/<스크린 리더>-probe/blank-plain[-layout]/<이름>.json · 화면 배치 켬은 BLANK_LAYOUT=1 ·
//   났다 안 났다 하는 위치라 한 번의 0은 근거가 아니다 → BLANK_REPEAT=n(같은 variant n번 — 이름 뒤에 --1..n)
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

import { openReady } from "../lib.mjs"
import { READER, WIN, enterWebContent, test, walk } from "./reader.mjs"

const LAYOUT = process.env.BLANK_LAYOUT === "1"
const REPEAT = Math.max(1, Number(process.env.BLANK_REPEAT ?? 1))
const TIMES = Array.from({ length: REPEAT }, (_, i) =>
  REPEAT > 1 ? `--${i + 1}` : ""
)
const OUT = path.resolve(
  `.sr-out/${READER}-probe/blank-plain${LAYOUT ? "-layout" : ""}`
)
mkdirSync(OUT, { recursive: true })

const rows = (n) =>
  Array.from(
    { length: n },
    (_, i) =>
      `<tr><td><div><input aria-label="품목 ${i + 1}" value="상자 ${i + 1}"></div></td><td><div><input aria-label="수량 ${i + 1}" inputmode="decimal" value="${i + 1}0"></div></td><td>끝 ${i + 1}</td></tr>`
  ).join("")
const PAGES = {
  "표-입력": `<table><caption>주문</caption><thead><tr><th>품목</th><th>수량</th><th>비고</th></tr></thead><tbody>${rows(3)}</tbody></table>`,
  "글-입력": `<div><label>이름 <input value="홍길동"></label></div><div><input aria-label="전화" value="010"></div><div><label for="m">메모</label><input id="m" value="문 앞"></div><p>입력 뒤 글</p>`,
  "문단끝-링크": `<section aria-label="첫 구역"><p>당일 출고합니다. <a href="#a">배송 안내</a></p></section><section aria-label="둘째 구역"><div role="tabpanel" aria-label="배송"><p>내일 출고합니다. <a href="#b">반품 안내</a></p></div></section><h2>끝 제목</h2>`,
  "템플릿-안": `<p>템플릿 앞 글</p><iframe title="안쪽 문서" style="width:600px;height:200px" srcdoc="<!doctype html><html lang='ko'><body><main tabindex='-1'><h1>안쪽 제목</h1><button>검색</button> <a href='#c'>장바구니</a></main><p role='status'></p></body></html>"></iframe><p>템플릿 뒤 글</p>`,
}
const html = (body) =>
  `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>맨 글</title></head><body><main><h1>맨 글 탐침</h1>${body}</main></body></html>`

if (WIN)
  test.use({
    nvdaStartOptions: {
      capture: "initial",
      settings: {
        virtualBuffers: { useScreenLayout: LAYOUT },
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

const isBlank = (s) => /(^|, )빈줄$/.test(s ?? "") || s === "blank"

async function listen(page, sr, browserName, name) {
  const first = await enterWebContent(page, sr, browserName)
  const { said, end, repeated, stalled } = await walk(sr, undefined, first)
  const where = said.flatMap((s, i) =>
    isBlank(s) ? [{ at: i + 1, prev: said[i - 1], next: said[i + 1] }] : []
  )
  writeFileSync(
    path.join(OUT, `${name}.json`),
    JSON.stringify(
      {
        reader: READER,
        name,
        layout: LAYOUT,
        end,
        repeated,
        stalled,
        steps: said.length,
        blanks: where.length,
        where,
        said,
      },
      null,
      1
    ) + "\n"
  )
}

for (const [name, body] of Object.entries(PAGES))
  for (const variant of ["그대로", "다시그림"])
    for (const n of TIMES)
      test(`순수 HTML — ${name} · ${variant}${n}`, async ({
        page,
        sr,
        browserName,
      }) => {
        await page.route("**/plain-probe", (r) =>
          r.fulfill({
            contentType: "text/html; charset=utf-8",
            body: html(body),
          })
        )
        // 하이드레이션 전: 스크립트가 없는 순수 HTML이라 붙을 것이 없다
        await page.goto("/plain-probe")
        if (variant === "다시그림")
          await page.evaluate(() => {
            document.querySelector("main").setAttribute("role", "none")
            const s = document.createElement("style")
            s.textContent = "*::before,*::after{content:none!important}"
            document.head.append(s)
          })
        await listen(page, sr, browserName, `${name}--${variant}${n}`)
      })

for (const slug of ["site-frame", "plain-frame"])
  for (const n of TIMES)
    test(`템플릿 바로 열기 — ${slug}${n}`, async ({
      page,
      sr,
      browserName,
    }) => {
      await openReady(page, `/frame-demo/${slug}`)
      await listen(page, sr, browserName, `frame-${slug}${n}`)
    })
