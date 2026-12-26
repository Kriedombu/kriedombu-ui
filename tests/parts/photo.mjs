// 89 Photo · 110 AspectRatio — 명세 40의 테스트 · 유즈케이스 UC-89 · UC-110 · 05 40-19
import { placeholderRoles } from "../../components/theme/placeholder.ts"
import { WAIT_MS } from "../lib.mjs"

// 89 시드 색 자리 표시자 — 테마 역할 --placeholder-n(components/theme/placeholder.ts)의 라이트 · 다크 값 → 브라우저가 주는 rgb 글
const ROLES = {
  light: placeholderRoles("light"),
  dark: placeholderRoles("dark"),
}
const rgb = (hex) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ")})`
const toneOf = (mode, n, fg = false) =>
  rgb(ROLES[mode][`placeholder-${n}${fg ? "-foreground" : ""}`])
/** 두 rgb 글의 WCAG 대비 */
const contrastIn = (a, b) => {
  const lum = (c) =>
    c
      .match(/\d+/g)
      .slice(0, 3)
      .map((v) => v / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
const fb = (id) => `[data-testid="${id}"] .kui-photo-fallback`

const state = (t, id) => t.$(`@${id}`).getAttribute("data-photo")
/** 사진 상태를 기다린다 — 먼저 셀을 화면 안으로: loading="lazy" 그림은 화면 가까이 와야 받기 시작해(HTML 「lazy loading」)
 *  화면 밖 셀은 받는 중 · 받음 · 실패로 넘어가지 않는다(D9에서 데모 섹션이 늘어 아래 셀이 화면 밖으로 밀리며 UC-89-10이 세 엔진에서 30초 넘김) */
const waitState = async (t, id, v) => {
  await t.$(`@${id}`).scrollIntoViewIfNeeded()
  return t.page.waitForFunction(
    ([s, want]) =>
      document.querySelector(`[data-testid="${s}"]`)?.dataset.photo === want,
    [id, v],
    { timeout: WAIT_MS }
  )
}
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
      "UC-89-01 1:1 병 사진은 contain · 빈 곳 surface-secondary · radius card-r × 0.75":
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
            t.near(r[0], r[1] * 0.75, 0.01, `${density} radius`)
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
      "UC-89-02 · 08 없음 — 플레이스홀더 33%(최대 64) · 깨진 그림 0 · 이름 그대로 · src 빈 글도 없음":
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
      "UC-89-03 · 07 404 — failed · 플레이스홀더 · 크기 그대로 · 이름 「— 불러오지 못했습니다」":
        async (t) => {
          await t.open()
          const a = await t.rect("@fail")
          await waitState(t, "fail", "failed")
          t.eq(await t.size("@fail"), t.sizeOf(a), "템플릿 크기")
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
      "UC-89-04 하이드레이션 전에 깨진 주소 — 하이드레이션 후 플레이스홀더":
        async (t) => {
          await t.open()
          await waitState(t, "early", "failed")
          t.eq(
            await t.page
              .locator('[data-testid="early"] .kui-photo-fallback')
              .count(),
            1,
            "플레이스홀더"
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
      "UC-89-09 64 너비의 「이미지 준비 중」이 영역 안": async (t) => {
        for (const density of ["compact", "regular", "roomy"]) {
          await t.open({ density })
          const box = await t.rect("@text64")
          const tx = await t.rect('[data-testid="text64"] .kui-photo-text')
          t.ok(
            tx.x >= box.x - 0.5 &&
              tx.right <= box.right + 0.5 &&
              tx.y >= box.y - 0.5 &&
              tx.bottom <= box.bottom + 0.5,
            `${density} 글이 영역 안 ${JSON.stringify([box, tx])}`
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
      "UC-89-10 받는 중은 영역 바탕만 · 온 뒤 위치 변화 0": async (t) => {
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
          "플레이스홀더 그림 없음"
        )
        t.eq(
          await t.css('[data-testid="slow"] img', "color"),
          "rgba(0, 0, 0, 0)",
          "alt 글 감춤"
        )
        const a = await t.rect("@slow")
        release()
        await waitState(t, "slow", "image")
        t.eq(await t.rect("@slow"), a, "위치 변화")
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
      "UC-89-12 다크 — 영역 바탕이 페이지와 갈림 · 깨진 그림 0": async (t) => {
        for (const mode of ["light", "dark"]) {
          await t.open({ mode })
          await waitState(t, "fail", "failed")
          await waitState(t, "early", "failed")
          const [ph, page] = await t.page.evaluate(() => [
            getComputedStyle(document.querySelector('[data-testid="none"]'))
              .backgroundColor,
            getComputedStyle(document.body).backgroundColor,
          ])
          t.ok(ph !== page, `${mode} 바탕 ${ph} · 페이지 ${page}`)
          await t.page.waitForTimeout(300)
          t.eq(await brokenImgs(t), 0, `${mode} 깨진 그림`)
        }
      },
      "UC-89-13 비율 넷 — 2:3 · 3:4 · 4:3 · 16:9(D9)": async (t) => {
        await t.open()
        for (const [id, h] of [
          ["r-2-3", 1.5],
          ["r-3-4", 4 / 3],
          ["r-4-3", 0.75],
          ["r-16-9", 9 / 16],
        ]) {
          const r = await t.rect(`@${id}`)
          t.eq(r.w, 160, `${id} 너비`)
          t.near(r.h, r.w * h, 0.5, `${id} 높이`)
        }
      },
      "16:10 화면 · 녹화 비율(쓰는 앱 요청) — 너비 320 높이 200 · 800×500 그림 contain이 빈 밴드 없이 영역을 채움(16:9 contain은 양옆 밴드) · 자리 표시자 16:10":
        async (t) => {
          await t.open()
          for (const [id, w] of [
            ["r-16-10", 320],
            ["r-16-10-stripes", 160],
          ]) {
            const r = await t.rect(`@${id}`)
            t.eq(r.w, w, `${id} 너비`)
            t.near(r.h, (w * 10) / 16, 0.5, `${id} 높이`)
            t.eq(
              await t.$(`@${id}`).getAttribute("data-ratio"),
              "16:10",
              `${id} data-ratio`
            )
          }
          // 그림이 그려진 자리(contain) — 그림 비율 그대로 영역 안에 가장 크게. 그림은 loading="lazy"라 화면에 넣고 받은 뒤에 잰다(화면 밖이면 decode가 끝나지 않음)
          const drawn = async (id) => {
            await waitState(t, id, "image")
            return t.$(`[data-testid="${id}"] img`).evaluate(async (img) => {
              await img.decode()
              const b = img.getBoundingClientRect()
              const s = Math.min(
                b.width / img.naturalWidth,
                b.height / img.naturalHeight
              )
              return {
                w: img.naturalWidth * s,
                h: img.naturalHeight * s,
                bw: b.width,
                bh: b.height,
                nat: [img.naturalWidth, img.naturalHeight],
              }
            })
          }
          const a = await drawn("r-16-10")
          t.eq(a.nat, [800, 500], "그림 800×500")
          t.near(a.w, a.bw, 0.5, "16:10 contain 가로 밴드 없음")
          t.near(a.h, a.bh, 0.5, "16:10 contain 세로 밴드 없음")
          const b = await drawn("r-16-9-contain")
          t.ok(b.bw - b.w > 8, `16:9 contain은 양옆 밴드 ${b.bw - b.w}`)
          t.eq(await t.overflow(), 0, "넘침")
        },
      "UC-89-14 색 플레이스홀더 — 시드 여섯이 색 여섯 · 같은 시드 같은 색 · 값 = 테마 역할(라이트 · 다크 · 다크 스코프) · 글 대비 4.5 이상(D9)":
        async (t) => {
          for (const mode of ["light", "dark"]) {
            await t.open({ mode })
            const seen = new Set()
            for (let n = 1; n <= 6; n++) {
              const id = `tone-${n}`
              t.eq(
                await t.$(fb(id)).getAttribute("data-tone"),
                String(n),
                `${mode} ${id} 색 번호`
              )
              const bg = await t.css(fb(id), "background-color")
              const fg = await t.css(
                `[data-testid="${id}"] .kui-cover-title`,
                "color"
              )
              t.eq(bg, toneOf(mode, n), `${mode} ${id} 바탕 = 역할`)
              t.eq(fg, toneOf(mode, n, true), `${mode} ${id} 글 = 역할`)
              t.eq(
                await t.css(`[data-testid="${id}"] .kui-cover-sub`, "color"),
                fg,
                `${mode} ${id} 보조 글 색`
              )
              t.ok(
                contrastIn(fg, bg) >= 4.5,
                `${mode} ${id} 대비 ${contrastIn(fg, bg).toFixed(2)}`
              )
              seen.add(bg)
            }
            t.eq(seen.size, 6, `${mode} 색 여섯이 다름`)
            t.eq(
              await t.css(fb("tone-same"), "background-color"),
              await t.css(fb("tone-1"), "background-color"),
              `${mode} 같은 시드 같은 색`
            )
          }
          // 다크 스코프(Scope와 같은 data-theme) 안 — 페이지는 라이트여도 스코프의 color-scheme을 따른다
          await t.open({ mode: "light" })
          await t
            .$("@tone-3")
            .evaluate((el) =>
              el.parentElement.setAttribute("data-theme", "dark")
            )
          t.eq(
            await t.css(fb("tone-3"), "background-color"),
            toneOf("dark", 3),
            "다크 스코프 바탕"
          )
          t.eq(
            await t.css(fb("tone-4"), "background-color"),
            toneOf("light", 4),
            "스코프 밖은 라이트"
          )
        },
      "UC-89-15 표지 글 — 영역 안 · 크기는 영역의 짧은 변 비례 · 제목 네 줄 · 보조 글 한 줄 · 보조 글이 없어도 제목 위치 같음 · 짧은 변 120 아래는 글 숨김(D9 · 결함 F11)":
        async (t) => {
          for (const density of ["compact", "roomy"]) {
            await t.open({ density })
            for (const id of ["tone-1", "tone-long", "tone-wide"]) {
              const box = await t.rect(`@${id}`)
              for (const part of ["rule", "title", "sub"]) {
                const r = await t.rect(
                  `[data-testid="${id}"] .kui-cover-${part}`
                )
                t.ok(
                  r.x >= box.x - 0.5 &&
                    r.right <= box.right + 0.5 &&
                    r.y >= box.y - 0.5 &&
                    r.bottom <= box.bottom + 0.5,
                  `${density} ${id} ${part} 영역 안 ${JSON.stringify([box, r])}`
                )
              }
              t.near(
                parseFloat(
                  await t.css(
                    `[data-testid="${id}"] .kui-cover-title`,
                    "font-size"
                  )
                ),
                Math.min(box.w, box.h) * 0.1,
                0.05,
                `${density} ${id} 제목 크기 = 짧은 변 10%`
              )
            }
            // 가로 칸 — 긴 제목 네 줄 · 보조 글까지 칸 안(위 칸 안 검사) · 작은 칸은 글 없이 색 · 선(결함 F11)
            const wide = '[data-testid="tone-wide"] .kui-cover-title'
            t.ok(
              (await t.rect(wide)).h >
                parseFloat(await t.css(wide, "line-height")) * 3.5,
              `${density} 가로 영역 긴 제목도 네 줄`
            )
            for (const part of ["title", "sub"])
              t.eq(
                await t.css(
                  `[data-testid="tone-64"] .kui-cover-${part}`,
                  "display"
                ),
                "none",
                `${density} 64 영역 ${part} 숨김`
              )
            const rule = await t.rect('[data-testid="tone-64"] .kui-cover-rule')
            const small = await t.rect("@tone-64")
            t.ok(
              rule.w > 0 && rule.right <= small.right + 0.5,
              `${density} 64 영역 위 선은 남음`
            )
            const title = '[data-testid="tone-long"] .kui-cover-title'
            const lh = parseFloat(await t.css(title, "line-height"))
            t.ok(
              (await t.rect(title)).h <= lh * 4 + 0.5,
              `${density} 긴 제목 네 줄까지`
            )
            const sub = '[data-testid="tone-long"] .kui-cover-sub'
            t.ok(
              (await t.rect(sub)).h <=
                parseFloat(await t.css(sub, "line-height")) + 0.5,
              `${density} 보조 글 한 줄`
            )
            const y = async (id) =>
              (await t.rect(`[data-testid="${id}"] .kui-cover-title`)).y -
              (await t.rect(`@${id}`)).y
            t.near(
              await y("tone-same"),
              await y("tone-1"),
              0.5,
              `${density} 보조 글 없이도 제목 위치`
            )
          }
        },
      "UC-89-16 색 플레이스홀더의 접근성 · 상태 — 장식은 숨김 · 이름은 그림 하나 · 받지 못하면 「— 불러오지 못했습니다」 · 사진이 오면 사진(D9)":
        async (t) => {
          await t.open()
          t.eq(await t.$("@tone-1").getAttribute("aria-hidden"), "true", "장식")
          t.eq(await t.$("@tone-same").getAttribute("role"), "img", "역할")
          t.eq(
            await t.$("@tone-same").getAttribute("aria-label"),
            "달빛 아래 도서관 표지",
            "이름"
          )
          await waitState(t, "tone-failed", "failed")
          t.eq(
            await t.$("@tone-failed").getAttribute("aria-label"),
            "숲의 시간 표지 — 불러오지 못했습니다",
            "받지 못함 이름"
          )
          t.eq(
            await t.$(fb("tone-failed")).getAttribute("data-tone"),
            "2",
            "받지 못해도 시드 색"
          )
          t.eq(
            await t.page
              .locator('[data-testid="tone-plain"] .kui-cover')
              .count(),
            0,
            "표지 글 없으면 색 영역만"
          )
          await waitState(t, "tone-image", "image")
          t.eq(
            await t.page.locator(fb("tone-image")).count(),
            0,
            "사진이 오면 플레이스홀더 없음"
          )
        },
      "UC-89-17 줄무늬 이미지 영역 — 줄 surface-tertiary · 바탕 surface-secondary · 글은 가운데 · 받지 못해도 줄무늬(D9)":
        async (t) => {
          for (const mode of ["light", "dark"]) {
            await t.open({ mode })
            const img = await t.css(fb("stripes"), "background-image")
            t.ok(
              img.startsWith("repeating-linear-gradient(") &&
                img.includes(await t.token("@stripes", "surface-tertiary")),
              `${mode} 줄 ${img}`
            )
            t.eq(
              await t.css("@stripes", "background-color"),
              await t.token("@stripes", "surface-secondary"),
              `${mode} 바탕`
            )
            t.eq(
              await t.page
                .locator('[data-testid="stripes"] .kui-photo-icon')
                .count(),
              0,
              `${mode} 상자 그림 없음`
            )
            const box = await t.rect("@stripes-text")
            const tx = await t.rect(
              '[data-testid="stripes-text"] .kui-photo-text'
            )
            t.near(
              tx.x + tx.w / 2,
              box.x + box.w / 2,
              1,
              `${mode} 글 가로 가운데`
            )
            t.near(
              tx.y + tx.h / 2,
              box.y + box.h / 2,
              1,
              `${mode} 글 세로 가운데`
            )
            await waitState(t, "stripes-failed", "failed")
            t.ok(
              (
                await t.css(fb("stripes-failed"), "background-image")
              ).startsWith("repeating-linear-gradient("),
              `${mode} 받지 못함도 줄무늬`
            )
            t.eq(
              await t.$("@stripes-failed").getAttribute("aria-label"),
              "받지 못한 안내 그림 — 불러오지 못했습니다",
              `${mode} 이름`
            )
          }
        },
      "D10 ① ratio fill — 부모 셀을 너비 · 높이 모두 채움 · radius none radius 0 · 기본 radius는 그대로 · 바깥 배치만(색 · 플레이스홀더 그대로)":
        async (t) => {
          for (const density of ["compact", "roomy"]) {
            await t.open({ density })
            // 그리드 셀(높이 160 · 오른쪽 42%)을 그대로 채움
            const cell = await t.$("@fill-none").evaluate((el) => {
              const p = el.parentElement.getBoundingClientRect()
              const b = el.getBoundingClientRect()
              const cs = getComputedStyle(el)
              return {
                h: b.height,
                ph: p.height - 2,
                right: b.right,
                pr: p.right - 1,
                radius: cs.borderTopLeftRadius,
                ratio: el.dataset.ratio,
              }
            })
            t.near(cell.h, cell.ph, 0.5, `${density} 그리드 셀 높이`)
            t.near(cell.right, cell.pr, 0.5, `${density} 셀 오른쪽 끝까지`)
            t.eq(cell.radius, "0px", `${density} radius none`)
            t.eq(cell.ratio, "fill", `${density} data-ratio`)
            // 높이를 준 부모(240 × 120 · 160 × 96)
            for (const [id, w, h] of [
              ["fill-photo", 240, 120],
              ["fill-tone", 160, 96],
            ]) {
              const r = await t.rect(`@${id}`)
              t.near(r.w, w, 0.5, `${density} ${id} 너비`)
              t.near(r.h, h, 0.5, `${density} ${id} 높이`)
            }
            await waitState(t, "fill-photo", "image")
            const img = await t.rect('[data-testid="fill-photo"] img')
            t.near(img.h, 120, 0.5, `${density} 사진도 셀 높이`)
            // 기본 radius = photo(카드 radius × 0.75) — fill이어도 모양은 그대로
            const r = await t
              .$("@fill-photo")
              .evaluate((el) => [
                parseFloat(getComputedStyle(el).borderTopLeftRadius),
                parseFloat(
                  getComputedStyle(el).getPropertyValue("--kui-card-r")
                ),
              ])
            t.near(r[0], r[1] * 0.75, 0.01, `${density} 기본 radius`)
            t.eq(
              await t.css("@fill-tone", "border-top-left-radius"),
              "0px",
              `${density} tone도 none`
            )
            t.eq(
              await t.$(fb("fill-tone")).getAttribute("data-placeholder"),
              "tone",
              `${density} 플레이스홀더 그대로`
            )
          }
        },
      "05 40-19 자바스크립트가 꺼지면 alt 글과 영역 바탕": Object.assign(
        async (t) => {
          // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
          await t.page.goto(`${t.base}/parts/photo`, { waitUntil: "load" })
          const img = t.page.locator('[data-testid="fail"] img')
          t.eq(await img.count(), 1, "img 남음")
          t.eq(await img.getAttribute("alt"), "무선 키보드", "alt")
          t.eq(
            await t.css("@fail", "background-color"),
            await t.token("@fail", "surface-secondary"),
            "영역 바탕"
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
      "UC-110-01 너비 200에 높이 200 · 250": async (t) => {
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
      "UC-110-03 · 07 radius card · photo · none — 밀도마다": async (t) => {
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
            "빈 템플릿 바탕"
          )
          t.eq((await t.rect("@rad-card")).h, 120, "비율 그대로")
        }
      },
      "UC-110-04 부모 360 · 320 — 템플릿이 부모를 넘지 않음 · 넘침 0": async (
        t
      ) => {
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          const f = await t.rect("@full")
          const p = await t
            .$("@full")
            .evaluate((el) => el.parentElement.getBoundingClientRect().width)
          t.eq(f.w, p, `${w} 너비`)
          t.near(f.h, f.w * 1.25, 0.5, `${w} 4:5`)
          t.eq(await t.overflow(), 0, `${w} 넘침`)
        }
      },
      "UC-110-08 비율 넷 — 너비 200에 높이 300 · 266.7 · 150 · 112.5(D9)":
        async (t) => {
          await t.open()
          for (const [id, h] of [
            ["a-2-3", 300],
            ["a-3-4", 800 / 3],
            ["a-4-3", 150],
            ["a-16-9", 112.5],
          ]) {
            const r = await t.rect(`@${id}`)
            t.eq(r.w, 200, `${id} 너비`)
            t.near(r.h, h, 0.5, `${id} 높이`)
          }
        },
      "UC-110-05 · 06 역할 · 이름 · 포커스 없음": async (t) => {
        await t.open()
        t.eq(await t.$("@r11").getAttribute("role"), null, "역할")
        t.eq(await t.$("@r11").getAttribute("tabindex"), null, "포커스")
        t.eq(await t.$("@r11").getAttribute("aria-label"), null, "이름")
      },
    },
  },
]
