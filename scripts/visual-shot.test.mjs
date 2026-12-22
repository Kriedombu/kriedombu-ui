// scripts/lib/visual.mjs shot — 창 크기에 들어가는데 끝이 창 밖에 걸친 요소도 끝까지 그려져 찍힘
//   (결정 239 — 123 bottom-nav 360 섹션이 y 76 · 높이 773으로 창 800 아래로 49px 걸쳐, 그 자리의 iframe 막대가 흰 채 찍힘)
import assert from "node:assert/strict"
import { test } from "node:test"

import { chromium } from "playwright"

import { runUnit, unitLimit } from "./lib/line-timeout.mjs"
import { shot, VIEWPORT } from "./lib/visual.mjs"

// iframe(긴 문서 + 바닥 고정 파랑 막대 — BottomNav 꼴)이 섹션 아래 끝까지 — 섹션 높이 773(창 800보다 작음) + 문서 위 여백
//   scroll-padding-top 72(데모 셸의 붙은 머리줄) → 브라우저는 위 끝을 72에 맞춰 굴리고 아래 45px는 창 밖에 둔다
const HTML = `<!doctype html><html style="scroll-padding-top:72px"><body style="margin:0;background:#fff">
<div style="height:76px"></div>
<section id="s" style="width:328px;height:773px;background:#fff">
  <div style="height:133px"></div>
  <iframe srcdoc="<body style='margin:0;background:#fff'><div style='height:3000px'></div><nav style='position:fixed;left:0;right:0;bottom:0;height:60px;background:#0000ff'></nav></body>"
    style="display:block;width:328px;height:640px;border:0"></iframe>
</section>
<div style="height:2000px"></div>
</body>`

test("창에 걸친 요소 — 아래 끝(iframe)까지 그려져 찍힘", async () => {
  const name = "visual-shot 창에 걸친 요소"
  await runUnit(name, unitLimit(60_000), async (own) => {
    const browser = own(await chromium.launch())
    const page = await browser.newPage({ viewport: VIEWPORT })
    await page.setContent(HTML)
    await page.waitForFunction(
      () =>
        document.querySelector("iframe")?.contentDocument?.readyState ===
        "complete"
    )
    const png = await shot(page.locator("#s"))
    // 찍은 그림의 맨 아래 줄 가운데 화소를 같은 페이지의 캔버스로 읽음
    const [w, h, r, g, b] = await page.evaluate(async (b64) => {
      const img = new Image()
      img.src = `data:image/png;base64,${b64}`
      await img.decode()
      const c = document.createElement("canvas")
      c.width = img.width
      c.height = img.height
      const x = c.getContext("2d")
      x.drawImage(img, 0, 0)
      const d = x.getImageData(img.width >> 1, img.height - 2, 1, 1).data
      return [img.width, img.height, d[0], d[1], d[2]]
    }, png.toString("base64"))
    assert.deepEqual([w, h], [328, 773])
    assert.ok(
      b > 200 && r < 60 && g < 60,
      `아래 끝 화소 rgb(${r}, ${g}, ${b}) — 파랑이 아니면 창 밖 부분이 그려지지 않은 채 찍힘`
    )
  })
})
