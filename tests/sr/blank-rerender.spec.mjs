// 빈줄 다시 그리기 탐침(결정 189 뒤 — docs/스크린-리더-고칠것.md 「빈줄 3차」) — NVDA가 문서의 일부만 다시 그릴 때 「빈줄」을 만드는지, 우리 컴포넌트가 하나도 없는 순수 HTML로 확인한다.
// 원인(NVDA 소스로 확인 · nvaccess/nvda master와 2025.1–2026.1): 요소에 사건(상태 · 이름 바뀜)이 오면 NVDA는 그 요소만 다시 그리고 바뀌지 않은
//   자식은 앞서 그린 것을 다시 쓴다(vbufBase/backend.cpp reuseExistingNodeInRender). 다시 쓰는 자식은 자리만 잡는 노드라 길이가 0이다
//   (vbufBase/storage.h VBufStorage_referenceNode_t). 그런데 빈 요소에 빈칸을 그리는 조건이 그 길이를 본다(gecko_ia2.cpp —
//   이름 · 설명 · 포커스가 있거나 표 셀인데 길이 0이면 빈칸) → 자식이 모두 다시 쓰인 요소의 **끝**에 빈칸이 하나 붙어 「빈줄」로 읽힌다.
//   우리 쪽에서 나던 위치가 모두 그 패턴이다: 탭 패널(이름) 끝 링크 뒤 · 편집 표 셀(셀) 입력 뒤 · 검색 영역(이름) 끝 버튼 뒤 · iframe(이름) 앞뒤.
// variant: 그대로(사건 없음) · 사건(NVDA가 들어간 뒤 그 요소 하나의 tabindex를 떼거나 이름을 바꿈 — react-aria 탭 패널이 하이드레이션 후 tabindex를 떼는 것과 같음)
// 기대: 패널 · 셀 · 영역 · 템플릿은 그대로 0 → 사건 1. 대조(글만 · 이름없음)는 사건이 와도 0. 어긋나면 이 설명이 틀린 것이다
// 돌리기: `pnpm sr:record blank-rerender.spec` → .sr-out/<스크린 리더>-probe/blank-rerender[-layout]/<이름>--<꼴>--<n>.json · BLANK_LAYOUT=1 · BLANK_REPEAT=n
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

import { READER, WIN, enterWebContent, test, walk } from "./reader.mjs"

const LAYOUT = process.env.BLANK_LAYOUT === "1"
const REPEAT = Math.max(1, Number(process.env.BLANK_REPEAT ?? 1))
const OUT = path.resolve(
  `.sr-out/${READER}-probe/blank-rerender${LAYOUT ? "-layout" : ""}`
)
mkdirSync(OUT, { recursive: true })

const LINK = `<p>당일 출고합니다. <a href="/plain-other">배송 안내</a></p>`
// #x가 사건을 받는 요소 — tabindex -1을 달고 시작해 사건 때 뗀다(템플릿은 이름을 바꾼다)
const PAGES = {
  판: `<div id="x" tabindex="-1" role="tabpanel" aria-label="배송">${LINK}</div>`,
  칸: `<table><tr><th>품목</th><th>수량</th></tr><tr><td id="x" tabindex="-1"><div><input aria-label="품목 1" value="상자"></div></td><td>끝</td></tr></table>`,
  구역: `<form id="x" tabindex="-1" role="search" aria-label="상품 검색"><div role="group" aria-label="찾기"><input aria-label="검색어"><button type="button">검색</button></div></form><a href="/plain-other">장바구니</a>`,
  템플릿: `<p>템플릿 앞 글</p><iframe id="x" title="안쪽 문서" style="width:600px;height:200px" srcdoc="<!doctype html><html lang='ko'><body><h1>안쪽 제목</h1><p>안쪽 글</p></body></html>"></iframe><p>템플릿 뒤 글</p>`,
  "대조-글만": `<div id="x" tabindex="-1" role="tabpanel" aria-label="배송">당일 출고합니다.</div>`,
  "대조-이름없음": `<div id="x" tabindex="-1">${LINK}</div>`,
}
// 사건이 다 전해진 뒤에 #x에 닿게 — 앞 글 여섯 줄(한 걸음 평균 0.35초)
const LEAD = Array.from({ length: 6 }, (_, i) => `<p>앞 글 ${i + 1}</p>`).join(
  ""
)
const html = (body) =>
  `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>맨 글</title></head><body><main><h1>맨 글 탐침</h1>${LEAD}${body}<h2>끝 제목</h2></main></body></html>`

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

for (const [name, body] of Object.entries(PAGES))
  for (const variant of ["그대로", "사건"])
    for (let n = 1; n <= REPEAT; n++)
      test(`다시 그리기 — ${name} · ${variant} · ${n}`, async ({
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
        const first = await enterWebContent(page, sr, browserName)
        if (variant === "사건")
          await page.evaluate(() => {
            const x = document.getElementById("x")
            if (x.localName === "iframe") x.title = "바뀐 문서"
            else x.removeAttribute("tabindex")
          })
        const { said, end, repeated, stalled } = await walk(
          sr,
          undefined,
          first
        )
        const where = said.flatMap((s, i) =>
          isBlank(s)
            ? [{ at: i + 1, prev: said[i - 1], next: said[i + 1] }]
            : []
        )
        writeFileSync(
          path.join(OUT, `${name}--${variant}--${n}.json`),
          JSON.stringify(
            {
              reader: READER,
              name,
              variant,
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
      })
