// 89 Photo · 110 AspectRatio — 명세 40의 시험 줄 · 유즈케이스 UC-89 · UC-110 · 05 40-19
import { WAIT_MS } from "../lib.mjs"

const state = (t, id) => t.$(`@${id}`).getAttribute("data-photo")
const waitState = (t, id, v) =>
  t.page.waitForFunction(
    ([s, want]) =>
      document.querySelector(`[data-testid="${s}"]`)?.dataset.photo === want,
    [id, v],
    { timeout: WAIT_MS }
  )
/** 보이는 깨진 그림(받기를 마쳤는데 크기 0인 img) */
const brokenImgs = (t) =>
  t.page.evaluate(
    () =>
      [...document.querySelectorAll("main img")].filter(
        (i) => i.complete && i.naturalWidth === 0 && i.getClientRects().length
      ).length
  )
const SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="#7d8f6b"/></svg>`

export default [
  {
    slug: "photo",
    tests: {
      "UC-89-01 1:1 병 사진은 contain · 빈 곳 surface-secondary · 모서리 card-r × 0.75":
        async (t) => {
          for (const density of ["compact", "roomy"]) {
            await t.open({ density })
            await waitState(t, "bottle", "image")
            t.eq(
              await t.css('[data-testid="bottle"] img', "object-fit"),
              "contain",
              "채우기"
            )
            t.eq(
              await t.css("@bottle", "background-color"),
              await t.token("@bottle", "surface-secondary"),
              "바탕"
            )
            const r = await t.$("@bottle").evaluate((el) => {
              const v = parseFloat(
                getComputedStyle(el).getPropertyValue("--kui-card-r")
              )
              return [parseFloat(getComputedStyle(el).borderTopLeftRadius), v]
            })
            t.near(r[0], r[1] * 0.75, 0.01, `${density} 모서리`)
            const b = await t.rect("@bottle")
            t.near(b.h, b.w, 0.5, "1:1")
            t.eq(
              await t.css('[data-testid="cover"] img', "object-fit"),
              "cover",
              "cover"
            )
            const q = await t.rect("@r45")
            t.near(q.h, q.w * 1.25, 0.5, "4:5")
          }
        },
      "UC-89-02 · 08 없음 — 자리표시 33%(최대 64) · 깨진 그림 0 · 이름 그대로 · src 빈 글도 없음":
        async (t) => {
          await t.open()
          t.eq(await state(t, "none"), "none", "data-photo")
          t.eq(
            await t.page.locator('[data-testid="none"] img').count(),
            0,
            "img 없음"
          )
          const icon = await t.rect('[data-testid="none"] .kui-photo-icon')
          const box = await t.rect("@none")
          t.near(icon.w, Math.min(64, box.w * 0.33), 0.6, "그림 33%")
          t.eq(
            await t.css('[data-testid="none"] .kui-photo-icon', "opacity"),
            "0.8",
            "흐림"
          )
          t.eq(await t.$("@none").getAttribute("role"), "img", "역할")
          t.eq(
            await t.$("@none").getAttribute("aria-label"),
            "무선 키보드",
            "이름"
          )
          t.eq(await state(t, "empty-src"), "none", "src 빈 글")
          t.eq(
            await t.$("@none-deco").getAttribute("aria-hidden"),
            "true",
            "장식"
          )
          t.ok(
            (await t.page.locator('[data-testid="icon"] svg').count()) === 1,
            "앱의 분류 그림"
          )
        },
      "UC-89-03 · 07 404 — failed · 자리표시 · 크기 그대로 · 이름 「— 불러오지 못했습니다」":
        async (t) => {
          await t.open()
          const a = await t.rect("@fail")
          await waitState(t, "fail", "failed")
          t.eq(await t.rect("@fail"), a, "틀 크기")
          t.eq(
            await t.page.locator('[data-testid="fail"] img').count(),
            0,
            "img 걷힘"
          )
          t.eq(await t.$("@fail").getAttribute("role"), "img", "역할")
          t.eq(
            await t.$("@fail").getAttribute("aria-label"),
            "무선 키보드 — 불러오지 못했습니다",
            "이름"
          )
          await waitState(t, "fail-deco", "failed")
          t.eq(
            await t.$("@fail-deco").getAttribute("aria-hidden"),
            "true",
            "장식은 실패도 숨김"
          )
        },
      "UC-89-04 붙기 전에 깨진 주소 — 붙은 뒤 자리표시": async (t) => {
        await t.open()
        await waitState(t, "early", "failed")
        t.eq(
          await t.page
            .locator('[data-testid="early"] .kui-photo-fallback')
            .count(),
          1,
          "자리표시"
        )
      },
      "UC-89-05 깨진 뒤 주소를 바꾸면 다시 시도해 보임": async (t) => {
        await t.open()
        await waitState(t, "swap", "failed")
        await t.$("@swap-btn").click()
        await waitState(t, "swap", "image")
        t.ok(
          (await t
            .$('[data-testid="swap"] img')
            .evaluate((i) => i.naturalWidth)) > 0,
          "그림 받음"
        )
        t.eq(await t.$("@swap").getAttribute("role"), null, "역할 없음")
      },
      "UC-89-09 64 폭의 「이미지 준비 중」이 칸 안": async (t) => {
        for (const density of ["compact", "regular", "roomy"]) {
          await t.open({ density })
          const box = await t.rect("@text64")
          const tx = await t.rect('[data-testid="text64"] .kui-photo-text')
          t.ok(
            tx.x >= box.x - 0.5 &&
              tx.right <= box.right + 0.5 &&
              tx.y >= box.y - 0.5 &&
              tx.bottom <= box.bottom + 0.5,
            `${density} 글이 칸 안 ${JSON.stringify([box, tx])}`
          )
          t.eq(
            await t.css('[data-testid="text64"] .kui-photo-text', "font-size"),
            await t
              .$("@text64")
              .evaluate((el) =>
                getComputedStyle(el).getPropertyValue("--kui-x").trim()
              ),
            `${density} 글 --x`
          )
        }
      },
      "UC-89-10 받는 중은 자리 바탕만 · 온 뒤 자리 변화 0": async (t) => {
        let release
        const gate = new Promise((r) => (release = r))
        await t.page.route("**/kui-slow/**", async (route) => {
          await gate
          await route.fulfill({ contentType: "image/svg+xml", body: SVG })
        })
        await t.open()
        await waitState(t, "slow", "loading")
        t.eq(
          await t.page
            .locator('[data-testid="slow"] .kui-photo-fallback')
            .count(),
          0,
          "자리 그림 없음"
        )
        t.eq(
          await t.css('[data-testid="slow"] img', "color"),
          "rgba(0, 0, 0, 0)",
          "alt 글 감춤"
        )
        const a = await t.rect("@slow")
        release()
        await waitState(t, "slow", "image")
        t.eq(await t.rect("@slow"), a, "자리 변화")
      },
      "UC-89-11 eager · lazy · 우선순위": async (t) => {
        await t.open()
        const at = (id, a) => t.$(`[data-testid="${id}"] img`).getAttribute(a)
        t.eq(await at("eager", "loading"), "eager", "첫 줄")
        t.eq(await at("lazy", "loading"), "lazy", "기본")
        t.eq(await at("priority", "loading"), "eager", "우선 eager")
        t.eq(await at("priority", "fetchpriority"), "high", "우선 high")
        t.eq(await at("lazy", "fetchpriority"), null, "기본 우선 없음")
      },
      "UC-89-12 다크 — 자리 바탕이 쪽과 갈림 · 깨진 그림 0": async (t) => {
        for (const mode of ["light", "dark"]) {
          await t.open({ mode })
          await waitState(t, "fail", "failed")
          await waitState(t, "early", "failed")
          const [ph, page] = await t.page.evaluate(() => [
            getComputedStyle(document.querySelector('[data-testid="none"]'))
              .backgroundColor,
            getComputedStyle(document.body).backgroundColor,
          ])
          t.ok(ph !== page, `${mode} 바탕 ${ph} · 쪽 ${page}`)
          await t.page.waitForTimeout(300)
          t.eq(await brokenImgs(t), 0, `${mode} 깨진 그림`)
        }
      },
      "05 40-19 자바스크립트가 꺼지면 alt 글과 자리 바탕": Object.assign(
        async (t) => {
          await t.page.goto(`${t.base}/parts/photo`, { waitUntil: "load" })
          const img = t.page.locator('[data-testid="fail"] img')
          t.eq(await img.count(), 1, "img 남음")
          t.eq(await img.getAttribute("alt"), "무선 키보드", "alt")
          t.eq(
            await t.css("@fail", "background-color"),
            await t.token("@fail", "surface-secondary"),
            "자리 바탕"
          )
        },
        { context: { javaScriptEnabled: false } }
      ),
      "360 · 320 넘침 0": async (t) => {
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w}`)
        }
      },
    },
  },
  {
    slug: "aspect-ratio",
    tests: {
      "UC-110-01 폭 200에 높이 200 · 250": async (t) => {
        await t.open()
        t.eq(
          [(await t.rect("@r11")).w, (await t.rect("@r11")).h],
          [200, 200],
          "1:1"
        )
        t.eq(
          [(await t.rect("@r45")).w, (await t.rect("@r45")).h],
          [200, 250],
          "4:5"
        )
      },
      "UC-110-02 긴 글 자식 — 비율 그대로 · 넘친 것은 잘림": async (t) => {
        await t.open()
        const r = await t.rect("@long")
        t.eq([r.w, r.h], [200, 200], "크기")
        t.eq(await t.css("@long", "overflow"), "hidden", "잘림")
        t.eq(await t.overflow(), 0, "문서 넘침")
      },
      "UC-110-03 · 07 모서리 card · photo · none — 밀도마다": async (t) => {
        for (const [density, card] of [
          ["compact", 8],
          ["roomy", 12],
        ]) {
          await t.open({ density, radius: "base" })
          const r = (id) => t.css(`@rad-${id}`, "border-top-left-radius")
          t.eq(await r("card"), `${card}px`, `${density} card`)
          t.eq(await r("photo"), `${card * 0.75}px`, `${density} photo`)
          t.eq(await r("none"), "0px", `${density} none`)
          t.eq(
            await t.css("@rad-card", "background-color"),
            await t.token("@rad-card", "surface-secondary"),
            "빈 틀 바탕"
          )
          t.eq((await t.rect("@rad-card")).h, 120, "비율 그대로")
        }
      },
      "UC-110-04 부모 360 · 320 — 틀이 부모를 넘지 않음 · 넘침 0": async (
        t
      ) => {
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          const f = await t.rect("@full")
          const p = await t
            .$("@full")
            .evaluate((el) => el.parentElement.getBoundingClientRect().width)
          t.eq(f.w, p, `${w} 폭`)
          t.near(f.h, f.w * 1.25, 0.5, `${w} 4:5`)
          t.eq(await t.overflow(), 0, `${w} 넘침`)
        }
      },
      "UC-110-05 · 06 역할 · 이름 · 초점 없음": async (t) => {
        await t.open()
        t.eq(await t.$("@r11").getAttribute("role"), null, "역할")
        t.eq(await t.$("@r11").getAttribute("tabindex"), null, "초점")
        t.eq(await t.$("@r11").getAttribute("aria-label"), null, "이름")
      },
    },
  },
]
