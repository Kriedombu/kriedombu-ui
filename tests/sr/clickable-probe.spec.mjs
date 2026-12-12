// 「클릭 가능」 탐침(스크린 리더 고칠 것 E) — 모든 페이지 맨 끝에 내용 없이 읽히는 「클릭 가능」 한 줄이 어느 요소에서 오는지 요소를 하나씩 꺼 가른다.
// 페이지: /frame-demo/plain-frame(걸음 넷짜리 짧은 앱 페이지 — 끝줄이 「클릭 가능」 · 2026-12-11 스팀덱) — 본문 뒤에 있는 것은
//   경로 알림(route-announcer) · 이동 알림(nav-progress-status) · Next의 알림(next-route-announcer) 셋이고 셋 다 비어 있다.
//   클릭 리스너는 문서(React)에만 달려 있다(맥 Chromium으로 확인)
// 순수 HTML 넷: 문서에 클릭 리스너를 단 것 · 빈 라이브 리전(앞뒤 공백 의사 요소)를 둔 것 · 둘 다 · 아무것도 없는 것
// 그 줄에서 NVDA가 지금 무엇 위에 있는지(reportCurrentObject)도 묻는다
// 돌리기: `pnpm sr:record clickable-probe.spec` → .sr-out/<스크린 리더>-probe/clickable/<이름>--<n>.json · CLICK_REPEAT=n
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

import { openReady } from "../lib.mjs"
import { END, READER, WIN, enterWebContent, test } from "./reader.mjs"

const REPEAT = Math.max(1, Number(process.env.CLICK_REPEAT ?? 1))
const OUT = path.resolve(`.sr-out/${READER}-probe/clickable`)
mkdirSync(OUT, { recursive: true })

const hide = (sel) => [
  (s) => {
    for (const el of document.querySelectorAll(s))
      el.style.setProperty("display", "none", "important")
  },
  sel,
]
// [이름, [페이지 안에서 할 일, 인자]] — 스크린 리더가 들어간 뒤
const APP = [
  ["앱-그대로", null],
  ["앱-경로알림끔", hide('[data-slot="route-announcer"]')],
  ["앱-이동알림끔", hide('[data-slot="nav-progress-status"]')],
  ["앱-Next알림끔", hide("next-route-announcer")],
  [
    "앱-알림셋끔",
    hide(
      '[data-slot="route-announcer"],[data-slot="nav-progress-status"],next-route-announcer'
    ),
  ],
  [
    "앱-본문포커스끔",
    [() => document.querySelector("main")?.removeAttribute("tabindex"), null],
  ],
  // 끝 표시(reader.mjs)는 tabindex 0 — 그것이 만든 줄인지
  [
    "앱-끝표시포커스끔",
    [(id) => document.getElementById(id)?.removeAttribute("tabindex"), END],
  ],
]
const LISTEN = `<script>for (const t of ["click","mousedown","mouseup"]) document.addEventListener(t, () => {})</script>`
const STATUS = `<style>.s{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.s::before,.s::after{content:"\\00a0"}</style><p role="status" class="s"></p>`
const PLAIN = {
  "맨-그대로": "",
  "맨-리스너": LISTEN,
  "맨-알림": STATUS,
  "맨-알림과리스너": STATUS + LISTEN,
}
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

/** 끝 표시까지 한 줄씩 — 내용 없는 「클릭 가능」 줄에서는 NVDA에 지금 무엇 위인지 묻는다 */
async function listen(page, sr, browserName, name, act) {
  const first = await enterWebContent(page, sr, browserName)
  if (act) await page.evaluate(act[0], act[1])
  const said = [first]
  const asked = []
  let end = false
  for (let i = 0; i < 60 && !end; i++) {
    await sr.next()
    const s = (await sr.lastSpokenPhrase()) ?? ""
    if (s.includes(END)) end = true
    else said.push(s)
    if (WIN && /(^|, )클릭 가능$/.test(s)) {
      await sr.clearSpokenPhraseLog()
      await sr.perform(sr.keyboardCommands.reportCurrentObject)
      await sr.lastSpokenPhrase()
      asked.push({ line: s, object: await sr.spokenPhraseLog() })
    }
  }
  writeFileSync(
    path.join(OUT, `${name}.json`),
    JSON.stringify(
      {
        reader: READER,
        name,
        end,
        clickable: said.filter((s) => /클릭 가능/.test(s)),
        asked,
        said,
      },
      null,
      1
    ) + "\n"
  )
}

for (let n = 1; n <= REPEAT; n++) {
  for (const [name, act] of APP)
    test(`클릭 가능 — ${name} · ${n}`, async ({ page, sr, browserName }) => {
      await openReady(page, "/frame-demo/plain-frame")
      await listen(page, sr, browserName, `${name}--${n}`, act)
    })
  for (const [name, body] of Object.entries(PLAIN))
    test(`클릭 가능 — ${name} · ${n}`, async ({ page, sr, browserName }) => {
      await page.route("**/plain-probe", (r) =>
        r.fulfill({
          contentType: "text/html; charset=utf-8",
          body: `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>맨 글</title></head><body><main id="main" tabindex="-1"><h1>맨 글 탐침</h1><p>앞 글 <a href="/plain-other">링크</a></p></main>${body}</body></html>`,
        })
      )
      // 하이드레이션 전: 앱 스크립트가 없는 순수 HTML이라 붙을 것이 없다
      await page.goto("/plain-probe")
      await listen(page, sr, browserName, `${name}--${n}`, null)
    })
}
