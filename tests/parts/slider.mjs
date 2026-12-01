// 27 Slider — 명세 27의 시험 줄과 유즈케이스 UC-27
import { THEMES } from "../input-tools.mjs"

const input = (t, id) =>
  t.page.locator(`[data-testid="${id}"] input[type="range"]`)
const thumb = (t, id) =>
  t.page.locator(`[data-testid="${id}"] .kui-slider-thumb`)
/** 보이는 막대 */
const track = (t, id) => t.page.locator(`[data-testid="${id}"] .kui-slider-row`)
const out = (t, id) =>
  t.$(`[data-testid="${id}"] .kui-slider-value`).textContent()
const read = async (t, id) => [
  await input(t, id).inputValue(),
  await out(t, id),
  await input(t, id).getAttribute("aria-valuetext"),
]
const mid = async (loc) => {
  const b = await loc.boundingBox()
  return [b.x + b.width / 2, b.y + b.height / 2]
}
/** rgb 글의 상대 휘도 */
const lum = (c) => {
  const [r, g, b] = c.map((v) => {
    const x = v / 255
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export default {
  slug: "slider",
  tests: {
    "UC-27-01 끌어서 70 · 막대를 눌러 30 · 값 글과 채움이 함께 · 손잡이 크기 그대로 · 놓을 때 한 번":
      async (t) => {
        await t.open()
        const tr = await track(t, "a").boundingBox()
        const inner = { x: tr.x + 14, w: tr.width - 28 }
        const size = await thumb(t, "a").boundingBox()
        const [x, y] = await mid(thumb(t, "a"))
        await t.page.mouse.move(x, y)
        await t.page.mouse.down()
        await t.page.mouse.move(inner.x + inner.w * 0.6, y, { steps: 4 })
        t.eq(await t.$("@v").textContent(), "60", "끄는 동안")
        t.eq(await t.$("@ends").textContent(), "", "끄는 동안은 끝이 아님")
        const d = await thumb(t, "a").boundingBox()
        t.eq([d.width, d.height], [size.width, size.height], "손잡이 크기")
        await t.page.mouse.move(inner.x + inner.w * 0.7, y, { steps: 4 })
        await t.page.mouse.up()
        await t.wait(60)
        t.eq(await read(t, "a"), ["70", "70점", "70점"], "끝")
        t.eq(await t.$("@ends").textContent(), "70", "한 번")
        const fill = await t.rect('[data-testid="a"] .kui-slider-fill')
        t.near(fill.w, inner.w * 0.7, 1, "채움")
        await t.page.mouse.click(inner.x + inner.w * 0.3, y)
        await t.wait(60)
        t.eq(await t.$("@v").textContent(), "30", "막대 누름")
        // 손잡이 반쪽만큼의 양 끝도 눌린다
        await t.page.mouse.click(tr.x + tr.width - 3, y)
        await t.wait(60)
        t.eq(await t.$("@v").textContent(), "100", "오른쪽 끝")
        await t.page.mouse.click(tr.x + 3, y)
        await t.wait(60)
        t.eq(await t.$("@v").textContent(), "0", "왼쪽 끝")
        const l = await t.rect('[data-testid="a"] .kui-field-label')
        const o = await t.rect('[data-testid="a"] .kui-slider-value')
        t.ok(
          l.x < o.x && Math.abs(o.right - (tr.x + tr.width)) < 1,
          "이름표 왼쪽 · 값 오른쪽"
        )
      },
    "UC-27-02 글쇠 — 화살표 한 단위 · PageUp/Down 10배 · Home/End · 고리":
      async (t) => {
        await t.open()
        await input(t, "a").focus()
        const go = async (k, want) => {
          await t.page.keyboard.press(k)
          await t.wait(40)
          t.eq(await t.$("@v").textContent(), want, k)
        }
        await go("ArrowRight", "41")
        await go("ArrowUp", "42")
        await go("ArrowLeft", "41")
        await go("ArrowDown", "40")
        await go("PageUp", "50")
        await go("PageDown", "40")
        await go("Home", "0")
        await go("End", "100")
        t.eq(
          await t.$("@ends").textContent(),
          "41|42|41|40|50|40|0|100",
          "글쇠마다 끝"
        )
        await input(t, "five").focus()
        await t.page.keyboard.press("ArrowRight")
        t.eq((await read(t, "five"))[0], "45", "단위 5")
        await t.page.keyboard.press("PageUp")
        t.eq((await read(t, "five"))[0], "95", "단위의 10배")
        t.eq(
          await thumb(t, "five").evaluate((x) => [
            getComputedStyle(x).outlineWidth,
            getComputedStyle(x).outlineStyle,
          ]),
          ["2px", "solid"],
          "고리"
        )
      },
    "UC-27-03 역할 · 이름 · 읽는 값 = 보이는 값 · 설명 · 폼 값": async (t) => {
      await t.open()
      t.ok(
        await t.page
          .getByRole("slider", { name: "만족도", exact: true })
          .count(),
        "이름"
      )
      t.eq(await read(t, "a"), ["40", "40점", "40점"], "처음")
      await input(t, "a").focus()
      await t.page.keyboard.press("ArrowRight")
      await t.wait(40)
      t.eq(await read(t, "a"), ["41", "41점", "41점"], "바뀐 뒤")
      const d = await input(t, "a").evaluate((x) =>
        (x.getAttribute("aria-describedby") ?? "")
          .split(" ")
          .map((i) => document.getElementById(i)?.textContent ?? "")
          .join("")
      )
      t.ok(d.includes("0점에서 100점 사이입니다."), `설명 ${d}`)
      t.eq(
        await t.$("@form").evaluate((f) => new FormData(f).get("score")),
        "41",
        "폼"
      )
      t.ok(
        await t.page.getByRole("slider", { name: "이름표 없는 막대" }).count(),
        "aria-label"
      )
    },
    "UC-27-04 끝에서 더 눌러도 범위 · 0이면 채움 0, 손잡이는 막대 안 · ko-KR 쉼표 · 어긋난 값":
      async (t) => {
        await t.open()
        for (const [id, k, want] of [
          ["zero", "ArrowLeft", "0"],
          ["full", "ArrowRight", "100"],
          ["full", "PageUp", "100"],
          ["zero", "PageDown", "0"],
        ]) {
          await input(t, id).focus()
          await t.page.keyboard.press(k)
          t.eq((await read(t, id))[0], want, `${id} ${k}`)
        }
        // 초점이 건 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 그림 틀에 굴림 — check:test-waits ⑪)
        await t.still(":focus", { frames: 3 })
        t.eq(
          (await t.rect('[data-testid="zero"] .kui-slider-fill')).w,
          0,
          "채움 0"
        )
        for (const id of ["zero", "full"]) {
          const tr = await track(t, id).boundingBox()
          const th = await thumb(t, id).boundingBox()
          t.ok(
            th.x >= tr.x - 0.5 && th.x + th.width <= tr.x + tr.width + 0.5,
            `${id} 막대 안`
          )
        }
        t.eq(
          (await read(t, "money")).slice(1),
          ["1,234,567", "1,234,567"],
          "쉼표"
        )
        t.eq((await read(t, "over"))[0], "100", "범위로 맞춤")
      },
    "UC-27-05 막대 24 · 손잡이 24 이상 · 밀도와 상관없음 · 둥글게 · 터치":
      Object.assign(
        async (t) => {
          for (const d of ["compact", "regular", "roomy"]) {
            await t.open({ density: d })
            const tr = await track(t, "a").boundingBox()
            const th = await thumb(t, "a").boundingBox()
            t.eq([tr.height, th.width, th.height], [24, 28, 24], d)
            t.eq(
              await track(t, "a").evaluate(
                (x) => getComputedStyle(x).borderRadius
              ),
              "12px",
              `${d} 둥글게`
            )
          }
          const tr = await track(t, "a").boundingBox()
          await t.page.touchscreen.tap(
            tr.x + 14 + (tr.width - 28) * 0.8,
            tr.y + 12
          )
          await t.wait(80)
          t.eq(await t.$("@v").textContent(), "80", "터치")
        },
        { context: { hasTouch: true } }
      ),
    "UC-27-06 비활성 — 0.5 · 값 그대로 · Tab 건너뜀 / 저장 중 — 모양 그대로 · 값 그대로":
      async (t) => {
        await t.open()
        t.eq(await t.css("@dis", "opacity"), "0.5", "흐림")
        t.ok(await input(t, "dis").isDisabled(), "비활성")
        const tr = await track(t, "dis").boundingBox()
        await t.page.mouse.click(tr.x + tr.width * 0.9, tr.y + 12)
        t.eq((await read(t, "dis"))[0], "40", "누름")
        t.eq(await t.css("@pend", "opacity"), "1", "저장 중 모양")
        const tp = await track(t, "pend").boundingBox()
        await t.page.mouse.click(tp.x + tp.width * 0.9, tp.y + 12)
        await input(t, "pend").focus()
        for (const k of ["ArrowRight", "PageUp", "End"])
          await t.page.keyboard.press(k)
        t.eq((await read(t, "pend"))[0], "40", "저장 중 값")
        t.eq(
          await input(t, "pend").getAttribute("aria-readonly"),
          "true",
          "읽기 전용으로 알림"
        )
      },
    "UC-27-07 긴 이름표 · 긴 값 글 — 360 · 320 넘침 0 · 겹치지 않음": async (
      t
    ) => {
      for (const w of [1280, 360, 320]) {
        await t.page.setViewportSize({ width: w, height: 800 })
        await t.open()
        t.eq(await t.overflow(), 0, `${w} 넘침`)
        const l = await t.rect('[data-testid="long"] .kui-field-label')
        const o = await t.rect('[data-testid="long"] .kui-slider-value')
        t.ok(l.right <= o.x + 0.5, `${w} 겹침`)
      }
    },
    "UC-27-08 값 칸과 함께 — 한쪽을 바꾸면 손잡이 · 채움 · 읽는 값이 함께":
      async (t) => {
        await t.open()
        await t.page.locator('[data-testid="amount"] input').first().fill("55")
        await t.wait(80)
        t.eq(await read(t, "with"), ["55", "55%", "55%"], "값 칸에서")
        await input(t, "with").focus()
        await t.page.keyboard.press("ArrowRight")
        await t.wait(80)
        t.eq(
          await t.page
            .locator('[data-testid="amount"] input')
            .first()
            .inputValue(),
          "56",
          "막대에서"
        )
      },
    "UC-27-09 채움과 바탕 3:1(네 테마) · 강제 색에서 채움이 보임 · 움직임 없음":
      async (t) => {
        for (const th of THEMES) {
          await t.open(th)
          t.eq(
            await t.css(
              '[data-testid="a"] .kui-slider-fill',
              "background-color"
            ),
            await t.token("@a", "accent"),
            "채움 색"
          )
          const [a, b] = await t.page
            .locator('[data-testid="a"]')
            .evaluate((x) => {
              const c = document.createElement("canvas").getContext("2d")
              const px = (v) => {
                c.fillStyle = v
                c.fillRect(0, 0, 1, 1)
                return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3)
              }
              const g = (s) =>
                px(getComputedStyle(x.querySelector(s)).backgroundColor)
              return [g(".kui-slider-fill"), g(".kui-slider-row")]
            })
          const [p, q] = [lum(a), lum(b)].sort((m, n) => n - m)
          t.ok(
            (p + 0.05) / (q + 0.05) >= 3,
            `${th.theme}-${th.mode} ${((p + 0.05) / (q + 0.05)).toFixed(2)}`
          )
        }
        t.eq(
          await thumb(t, "a").evaluate(
            (x) => getComputedStyle(x).transitionDuration
          ),
          "0s",
          "움직임"
        )
        if (t.engine === "webkit") return
        await t.page.emulateMedia({ forcedColors: "active" })
        t.eq(
          await t.css('[data-testid="a"] .kui-slider-fill', "border-top-width"),
          "4px", // 05 「토큰 밖 값 고치기」 가까운 단계로 맞춤(2 → 4)
          "강제 색"
        )
      },
  },
}
