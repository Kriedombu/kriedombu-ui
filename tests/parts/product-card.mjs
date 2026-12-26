// 50 ProductCard — 명세 40의 테스트와 유즈케이스
import { RADIUS } from "../../components/tokens/source.mjs"
import { K, SZ } from "../lib.mjs"

const DENS = [
  ["compact", 0],
  ["regular", 1],
  ["roomy", 2],
]

const tab = (t) =>
  t.page.keyboard.press(t.engine === "webkit" ? "Alt+Tab" : "Tab")
const hash = (t) => t.page.evaluate(() => location.hash)

/** 브라우저가 센 링크 이름 — ariaSnapshot 첫 줄(쌍점이 있으면 줄이 따옴표로 감싸임) */
const linkName = async (loc) =>
  (await loc.ariaSnapshot()).match(/^- '?link "(.*?)"/)?.[1] ?? ""

export default [
  {
    slug: "product-card",
    tests: {
      "UC-50-01 사진 · 이름을 누르면 상세로 · 진짜 a · 카드는 옅은 테두리(flush 기본 — W2 판정 4-3)":
        async (t) => {
          await t.open()
          const card = "@box"
          t.eq(await t.css(card, "border-top-width"), "1px", "테두리")
          t.eq(
            await t.$(card).getAttribute("data-variant"),
            "flush",
            "기본 variant flush"
          )
          const link = t.$(card).locator("a").first()
          t.eq(await link.getAttribute("href"), "#p-box", "진짜 a")
          await t.$(card).locator('[data-slot="photo"]').click()
          await t.page.waitForFunction(() => location.hash === "#p-box")
          await t.page.evaluate(() => history.replaceState(null, "", "#"))
          await t.$(card).locator("h3").click()
          await t.page.waitForFunction(() => location.hash === "#p-box")
        },
      "UC-50-02 값 텍스트와 수량 필드를 눌러도 이동 0 · 수량만 바뀜": async (
        t
      ) => {
        await t.open()
        await t.$("@box").locator('[data-testid="price"]').click()
        await t.$("@box").locator("input").click()
        await t
          .$("@box")
          .getByRole("button", { name: /늘리기/ })
          .click()
        await t.wait(200)
        t.eq(await hash(t), "", "이동 0")
        t.eq(
          await t
            .$("@box")
            .locator('[data-testid="qty-changes"]')
            .textContent(),
          "1",
          "수량 바뀜"
        )
      },
      "UC-50-03 폰에서 수량 버튼을 눌러도 이동 0 · 올림 표시 없음":
        Object.assign(
          async (t) => {
            await t.page.setViewportSize({ width: 360, height: 800 })
            await t.open()
            await t
              .$("@box")
              .getByRole("button", { name: /늘리기/ })
              .tap()
            await t.wait(200)
            t.eq(await hash(t), "", "이동 0")
            t.eq(
              await t
                .$("@box")
                .locator(".kui-product-name")
                .evaluate((e) => getComputedStyle(e).textDecorationLine),
              "none",
              "밑줄 없음"
            )
          },
          { context: { hasTouch: true } }
        ),
      "UC-50-04 링크 영역에 올리면 이름에 밑줄(띄움 4) · 크기 0": async (t) => {
        await t.open()
        const a = await t.rect("@box")
        await t.$("@box").locator('[data-slot="photo"]').hover()
        await t.wait(150)
        const n = t.$("@box").locator(".kui-product-name")
        t.eq(
          await n.evaluate((e) => [
            getComputedStyle(e).textDecorationLine,
            getComputedStyle(e).textUnderlineOffset,
          ]),
          ["underline", "4px"],
          "밑줄"
        )
        t.eq(await t.size("@box"), t.sizeOf(a), "크기")
      },
      "UC-50-05 Tab — 링크 영역(고리 2 · 사이 4) → 값 영역 필드 · Enter 상세":
        async (t) => {
          await t.open()
          const link = t.$("@box").locator("a").first()
          await link.focus()
          t.eq(
            await link.evaluate((e) => [
              getComputedStyle(e).outlineWidth,
              getComputedStyle(e).outlineOffset,
            ]),
            ["2px", "4px"],
            "고리"
          )
          await tab(t)
          t.ok(
            await t.page.evaluate(() =>
              Boolean(
                document.activeElement.closest(
                  '[data-testid="box"] [data-slot="product-buy"]'
                )
              )
            ),
            "다음은 값 영역 안"
          )
          await link.focus()
          await t.page.keyboard.press("Enter")
          await t.page.waitForFunction(() => location.hash === "#p-box")
        },
      "UC-50-06 · 05 40-5 링크 이름은 name만 · 배지는 설명 · 이름은 단계 3 제목":
        async (t) => {
          await t.open()
          const link = t.$("@long").locator("a").first()
          // 이름은 aria-label이 아니라 안의 제목(덮으면 이름이 보이는 글을 담지 못함 — WCAG 2.5.3) · 위 글 · 코드 · 규격 · 설명은 aria-hidden
          t.eq(await link.getAttribute("aria-label"), null, "aria-label 없음")
          t.eq(
            (await linkName(link)) ===
              (await t
                .$("@long")
                .locator(".kui-product-name")
                .evaluate((e) => e.textContent.trim())),
            true,
            "이름 = 제목"
          )
          t.eq((await linkName(link)).length >= 60, true, "이름 길이")
          t.eq(
            await link.evaluate(
              (e) =>
                document.getElementById(e.getAttribute("aria-describedby"))
                  ?.textContent
            ),
            "재고 있음신상품반품 불가",
            "배지가 설명"
          )
          t.eq(
            await t.$("@long").locator("a [data-slot='status-badge']").count(),
            0,
            "배지는 링크 밖"
          )
          t.ok(/heading .*\[level=3\]/.test(await t.aria("@box")), "단계 3")
          t.ok(
            /link "골판지 박스 2호\(소\)"/.test(await t.aria("@box")),
            "품번 · 규격을 읽지 않음"
          )
          t.eq(
            await t
              .$("@en")
              .locator("a")
              .first()
              .getAttribute("aria-describedby"),
            null,
            "배지 없으면 설명 없음"
          )
        },
      "UC-50-07 · 05 40-6 긴 이름 두 줄에서 끝남 · 카드 너비 안 · 잘리면 툴팁":
        async (t) => {
          await t.open()
          for (const s of ["@long", "@en"]) {
            const n = t.$(s).locator(".kui-product-name .kui-truncate")
            const [h, lh, w] = await n.evaluate((e) => [
              e.getBoundingClientRect().height,
              parseFloat(getComputedStyle(e).lineHeight),
              e.getBoundingClientRect().right,
            ])
            t.ok(h <= lh * 2 + 0.5, `${s} 두 줄 ${h}`)
            t.ok(w <= (await t.rect(s)).right + 0.5, `${s} 카드 안`)
          }
          // 이름 영역은 블록 상자로 제목 너비를 채운다(짧은 이름도 — 85 여러 줄 형태보다 50의 규칙이 이긴다)
          for (const s of ["@box", "@broken"]) {
            const [d, w, full] = await t
              .$(s)
              .locator(".kui-product-name")
              .evaluate((h) => {
                const n = h.querySelector(".kui-truncate")
                return [
                  getComputedStyle(n).display,
                  n.getBoundingClientRect().width,
                  h.getBoundingClientRect().width,
                ]
              })
            // 파이어폭스는 -webkit-box를 flow-root로 적는다
            t.ok(!/inline/.test(d), `${s} 블록 상자 ${d}`)
            t.near(w, full, 0.5, `${s} 제목 너비를 채움`)
          }
          await t.page.waitForFunction(() =>
            document
              .querySelector('[data-testid="long"] [data-slot="truncate"]')
              ?.hasAttribute("data-cut")
          )
          await t.$("@long").locator(".kui-product-name").hover()
          await t.page.locator('[role="tooltip"]').waitFor()
          t.ok(
            (await t.page.locator('[role="tooltip"]').innerText()).length >= 60,
            "툴팁에 전체"
          )
        },
      "UC-50-08 같은 행 카드의 높이 · 값 줄 y가 같음(이름 한 줄 · 두 줄 · 배지 유무 · 수량 유무)":
        async (t) => {
          await t.open()
          for (const row of [
            ["@box", "@long", "@en", "@broken"],
            ["@out", "@guest", "@waiting"],
          ]) {
            const hs = []
            const ys = []
            for (const s of row) {
              hs.push((await t.rect(s)).h)
              ys.push(
                await t
                  .$(s)
                  .locator(".kui-product-price")
                  .evaluate((e) => e.getBoundingClientRect().top)
              )
            }
            t.ok(Math.max(...hs) - Math.min(...hs) < 0.5, `높이 ${hs}`)
            t.ok(Math.max(...ys) - Math.min(...ys) < 0.5, `값 줄 ${ys}`)
          }
          const [link, buy] = await t
            .$("@box")
            .evaluate((e) => [
              e.querySelector(".kui-product-link").getBoundingClientRect()
                .bottom,
              e.querySelector(".kui-product-buy").getBoundingClientRect().top,
            ])
          t.near(
            buy - link,
            4,
            0.5,
            "링크와 값 영역 사이 4(배지 영역 없음 · W2 판정 2-1)"
          )
        },
      "W2 D2 50 사진 위 배지는 모두 바탕 있는 티켓(신상품 · 반품 불가도) — 바탕 불투명 · 글 대비 4.5 이상(네 테마) · 여백 · radius = 69 배지":
        async (t) => {
          for (const theme of ["web", "admin"])
            for (const mode of ["light", "dark"]) {
              await t.page.emulateMedia({ colorScheme: mode })
              await t.open({ theme, mode })
              const look = await t.$("@long").evaluate((card) => {
                // 색 글 → [r, g, b, a](0-1) — rgb() · rgba() · color(srgb …)
                const rgba = (c) => {
                  const n = c.match(/[\d.]+/g).map(Number)
                  return c.startsWith("color(")
                    ? [n[0], n[1], n[2], n[3] ?? 1]
                    : [n[0] / 255, n[1] / 255, n[2] / 255, n[3] ?? 1]
                }
                const lum = ([r, g, b]) => {
                  const f = (v) =>
                    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
                  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
                }
                return [
                  ...card.querySelectorAll(
                    ".kui-product-badges > :not(.kui-sr-only)"
                  ),
                ].map((b) => {
                  const s = getComputedStyle(b)
                  const bg = rgba(s.backgroundColor)
                  const fg = rgba(s.color)
                  const [l1, l2] = [lum(fg), lum(bg)].sort((x, y) => y - x)
                  return {
                    text: b.textContent.trim(),
                    alpha: bg[3],
                    ratio: Math.round(((l1 + 0.05) / (l2 + 0.05)) * 100) / 100,
                    pad: [s.paddingTop, s.paddingLeft],
                    radius: s.borderTopLeftRadius,
                  }
                })
              })
              const ref = await t.$("@long").evaluate((card) => {
                const s = getComputedStyle(
                  card.querySelector(".kui-product-badges > .kui-badge")
                )
                return [[s.paddingTop, s.paddingLeft], s.borderTopLeftRadius]
              })
              t.eq(
                look.map((x) => x.text),
                ["재고 있음", "신상품", "반품 불가"],
                "배지 셋"
              )
              for (const x of look) {
                t.eq(x.alpha, 1, `${theme} ${mode} ${x.text} 바탕 불투명`)
                t.ok(
                  x.ratio >= 4.5,
                  `${theme} ${mode} ${x.text} 대비 ${x.ratio}`
                )
                t.eq(
                  [x.pad, x.radius],
                  ref,
                  `${theme} ${mode} ${x.text} 여백 · radius`
                )
              }
            }
        },
      "W2 판정 2 — 배지는 사진 안 오른쪽 위(8)에 세로로 쌓임(사이 4) · 누름을 받지 않음(눌러도 상품으로) · 배지 영역 없음(규격 → 가격 4 · 2-1) · 빈 배지 영역 없음":
        async (t) => {
          await t.open()
          const [photo, badges] = await t
            .$("@long")
            .evaluate((e) => [
              e
                .querySelector('[data-slot="photo"]')
                .getBoundingClientRect()
                .toJSON(),
              [
                ...e.querySelectorAll(
                  ".kui-product-badges > :not(.kui-sr-only)"
                ),
              ].map((b) => b.getBoundingClientRect().toJSON()),
            ])
          t.eq(badges.length, 3, "배지 셋")
          t.near(badges[0].top - photo.top, 8, 0.5, "사진 위에서 8")
          for (const [i, b] of badges.entries()) {
            t.near(photo.right - b.right, 8, 0.5, `${i} 사진 오른쪽에서 8`)
            t.ok(b.bottom <= photo.bottom + 0.5, `${i} 사진 안`)
            if (i)
              t.near(b.top - badges[i - 1].bottom, 4, 0.5, `${i} 세로로 사이 4`)
          }
          t.eq(
            await t
              .$("@long")
              .locator(".kui-product-badges")
              .evaluate((e) => getComputedStyle(e).pointerEvents),
            "none",
            "누름 받지 않음"
          )
          // 배지 가운데를 누르면 밑의 사진(링크)이 받는다
          const mid = badges[1]
          const hit = await t.page.evaluate(
            ([x, y]) =>
              Boolean(
                document.elementFromPoint(x, y)?.closest("a.kui-product-link")
              ),
            [mid.left + mid.width / 2, mid.top + mid.height / 2]
          )
          t.ok(hit, "배지 영역의 맨 위 요소가 링크")
          await t.page.mouse.click(
            mid.left + mid.width / 2,
            mid.top + mid.height / 2
          )
          await t.page.waitForFunction(() => location.hash === "#p-long")
          // 규격 → 가격 4 — 가장 키 큰 카드(이름 두 줄)의 규격 줄 아래에서 값 줄 위까지. 정보 글줄 사이(품번 → 이름 → 규격)와 같고 카드 행 사이보다 좁다(W2 판정 2-1)
          const [spec, price, lines, rowGap] = await t
            .$("@long")
            .evaluate((e) => {
              const r = (x) => x.getBoundingClientRect()
              const subs = e.querySelectorAll(
                ".kui-product-link .kui-product-sub"
              )
              const name = e.querySelector(".kui-product-name")
              const grid = e.closest(".kui-card-grid")
              return [
                r(subs[subs.length - 1]).bottom,
                r(e.querySelector(".kui-product-price")).top,
                [
                  r(name).top - r(subs[0]).bottom,
                  r(subs[subs.length - 1]).top - r(name).bottom,
                ],
                grid ? parseFloat(getComputedStyle(grid).rowGap) : null,
              ]
            })
          t.near(price - spec, 4, 0.5, "규격 → 가격 4")
          for (const [i, g] of lines.entries())
            t.near(price - spec, g, 0.5, `규격 → 가격 = 글줄 사이 ${i}(${g})`)
          if (rowGap !== null)
            t.ok(price - spec < rowGap, `카드 행 사이(${rowGap})보다 좁음`)
          // 배지 없는 카드 — 배지 영역이 그려지지 않음
          t.eq(
            await t
              .$("@en")
              .locator(".kui-product-badges")
              .evaluate((e) => getComputedStyle(e).display),
            "none",
            "빈 배지 영역 없음"
          )
        },
      "W2 판정 4-3 variant 둘 — 선 separator · radius --card-r · 바탕 surface · flush 사진 위 끝까지(여백은 글 쪽만) · inset 여백 둘레(사진도 안쪽) · 세 밀도":
        async (t) => {
          for (const [d, i] of DENS) {
            await t.open({ density: d })
            const p = SZ[d]["card-p"]
            for (const [s, v] of [
              ["@box", "flush"],
              ["@in-box", "inset"],
              ["@solo-flush", "flush"],
              ["@solo-inset", "inset"],
            ]) {
              const m = await t.$(s).evaluate((c) => {
                const probe = (v) => {
                  const e = document.createElement("i")
                  e.style.color = `var(${v})`
                  c.append(e)
                  const out = getComputedStyle(e).color
                  e.remove()
                  return out
                }
                const cs = getComputedStyle(c)
                const R = (x) => x.getBoundingClientRect()
                const cr = R(c)
                const ph = c.querySelector('[data-slot="photo"]')
                const pr = R(ph)
                const ps = getComputedStyle(ph)
                const name = R(c.querySelector(".kui-product-name"))
                const kids = [...c.querySelectorAll(".kui-product-buy > *")]
                  .filter((k) => R(k).height > 0)
                  .map((k) => R(k).bottom)
                return {
                  r: parseFloat(cs.getPropertyValue("--kui-card-r")),
                  variant: c.getAttribute("data-variant"),
                  border: [cs.borderTopWidth, cs.borderTopColor],
                  sep: probe("--separator"),
                  surface: probe("--surface"),
                  bg: cs.backgroundColor,
                  radius: cs.borderTopLeftRadius,
                  photo: {
                    top: pr.top - cr.top,
                    left: pr.left - cr.left,
                    right: cr.right - pr.right,
                    radius: [
                      ps.borderTopLeftRadius,
                      ps.borderTopRightRadius,
                      ps.borderBottomLeftRadius,
                    ],
                  },
                  nameLeft: name.left - cr.left,
                  bottom: cr.bottom - Math.max(...kids),
                }
              })
              const at = `${d} ${s}`
              // radius 토큰은 데모 페이지의 radius 단계(base · up)를 따른다 — 그 페이지의 --kui-card-r 값이 단계 표의 하나인지도 본다
              const r = m.r
              t.ok(
                [RADIUS.base, RADIUS.up].some((x) => x["card-r"][i] === r),
                `${at} --card-r ${r}이 밀도 ${d}의 radius 단계 값`
              )
              t.eq(m.variant, v, `${at} variant`)
              t.eq(m.border, ["1px", m.sep], `${at} 선 separator 1`)
              t.eq(m.bg, m.surface, `${at} 바탕 surface`)
              t.eq(m.radius, `${r}px`, `${at} radius --card-r`)
              if (v === "flush") {
                t.near(m.photo.top, 1, 0.5, `${at} 사진 위 끝까지(선 안쪽)`)
                t.near(m.photo.left, 1, 0.5, `${at} 사진 왼쪽 끝까지`)
                t.near(m.photo.right, 1, 0.5, `${at} 사진 오른쪽 끝까지`)
                t.eq(
                  m.photo.radius,
                  [`${r - 1}px`, `${r - 1}px`, "0px"],
                  `${at} 사진 위 radius = radius − 1 · 아래 없음`
                )
              } else {
                t.near(m.photo.top, 1 + p, 0.5, `${at} 사진 위 여백 --card-p`)
                t.near(m.photo.left, 1 + p, 0.5, `${at} 사진 왼쪽 여백`)
                t.near(m.photo.right, 1 + p, 0.5, `${at} 사진 오른쪽 여백`)
                t.eq(
                  m.photo.radius,
                  Array(3).fill(`${r * 0.75}px`),
                  `${at} 사진 radius 89 그대로(--card-r × 0.75)`
                )
              }
              t.near(m.nameLeft, 1 + p, 0.5, `${at} 글 왼쪽 여백 --card-p`)
              t.near(m.bottom, 1 + p, 0.5, `${at} 아래 여백 --card-p`)
            }
          }
        },
      "W2 판정 4-3 올림 — 링크 영역에 올리면 선이 separator → border · 값 영역에 올리면 그대로 · 두 variant":
        async (t) => {
          await t.open()
          for (const s of ["@box", "@in-box"]) {
            const line = () =>
              t.$(s).evaluate((c) => {
                const e = document.createElement("i")
                e.style.color = "var(--border)"
                c.append(e)
                const border = getComputedStyle(e).color
                e.remove()
                const a = c.querySelector(".kui-product-link")
                const after = getComputedStyle(a, "::after")
                const ar = c.getBoundingClientRect()
                return {
                  color: after.borderTopColor,
                  width: after.borderTopWidth,
                  border,
                  // 겹친 선이 카드 선 위치 그대로(-1 · 카드 테두리 상자) — 테두리 상자 너비로 견줌(box-sizing에 따라 width가 다름)
                  box: ["width", "height"].map(
                    (k) =>
                      parseFloat(after[k]) +
                      (after.boxSizing === "border-box"
                        ? 0
                        : 2 * parseFloat(after.borderTopWidth)) -
                      (k === "width" ? ar.width : ar.height)
                  ),
                }
              })
            await t.page.mouse.move(0, 0)
            const calm = await line()
            t.eq(calm.color, "rgba(0, 0, 0, 0)", `${s} 평소 겹친 선 없음`)
            await t.$(s).locator('[data-slot="photo"]').hover()
            await t.page.waitForFunction(
              (q) =>
                getComputedStyle(
                  document.querySelector(`${q} .kui-product-link`),
                  "::after"
                ).borderTopColor !== "rgba(0, 0, 0, 0)",
              `[data-testid="${s.slice(1)}"]`
            )
            const up = await line()
            t.eq(
              [up.color, up.width],
              [up.border, "1px"],
              `${s} 올림 선 border`
            )
            t.ok(
              Math.abs(up.box[0]) < 0.5 && Math.abs(up.box[1]) < 0.5,
              `${s} 겹친 선 = 카드 테두리 상자 ${up.box}`
            )
            await t.$(s).locator('[data-testid="price"]').hover()
            await t.page.waitForFunction(
              (q) =>
                getComputedStyle(
                  document.querySelector(`${q} .kui-product-link`),
                  "::after"
                ).borderTopColor === "rgba(0, 0, 0, 0)",
              `[data-testid="${s.slice(1)}"]`
            )
          }
        },
      "W2 판정 4-3 배지 — 두 variant 모두 사진 안 오른쪽 위 8 · flush는 사진 둥근 radius · 카드 선과 겹치지 않음 · 세 밀도 · radius up":
        async (t) => {
          for (const [d] of DENS)
            for (const radius of ["base", "up"]) {
              await t.open({ density: d, radius })
              for (const s of ["@box", "@in-box", "@solo-flush"]) {
                const m = await t.$(s).evaluate((c) => {
                  const R = (x) => x.getBoundingClientRect()
                  const ph = c.querySelector('[data-slot="photo"]')
                  const pr = R(ph)
                  const rad = parseFloat(
                    getComputedStyle(ph).borderTopRightRadius
                  )
                  const b = R(
                    c.querySelector(".kui-product-badges > :not(.kui-sr-only)")
                  )
                  const cr = R(c)
                  // 배지 오른쪽 위 꼭짓점이 사진 둥근 radius 원 안(radius 자리면) — 둥글게 잘린 바깥에 걸리지 않음
                  const dx = pr.right - rad - b.right
                  const dy = pr.top + rad - b.top
                  const inCorner =
                    dx >= 0 || dy <= 0 || Math.hypot(dx, dy) <= rad + 0.01
                  return {
                    top: b.top - pr.top,
                    right: pr.right - b.right,
                    inside:
                      b.left >= pr.left - 0.5 && b.bottom <= pr.bottom + 0.5,
                    inCorner,
                    // 카드 선(바깥 1)과의 거리
                    fromLine: [b.top - cr.top - 1, cr.right - 1 - b.right],
                  }
                })
                const at = `${d} ${radius} ${s}`
                t.near(m.top, 8, 0.5, `${at} 사진 위에서 8`)
                t.near(m.right, 8, 0.5, `${at} 사진 오른쪽에서 8`)
                t.ok(m.inside, `${at} 사진 안`)
                t.ok(m.inCorner, `${at} 사진 둥근 radius 안`)
                t.ok(
                  m.fromLine[0] >= 8 - 0.5 && m.fromLine[1] >= 8 - 0.5,
                  `${at} 카드 선에서 8 이상 ${m.fromLine}`
                )
              }
            }
        },
      "UC-50-20 이미지 영역(media) — 사진 영역과 같은 위치(flush 선 안쪽 위 끝까지 · 위 두 radius = radius − 1) · 위 글은 이름 위 · 설명은 두 줄까지 · 값 · 버튼은 링크 밖(D9)":
        async (t) => {
          for (const [d] of DENS) {
            await t.open({ density: d })
            for (const id of ["m-book", "m-long", "m-stripes"]) {
              const g = await t.$(`@${id}`).evaluate((c) => {
                const R = (e) => e.getBoundingClientRect()
                const cr = R(c)
                const m = c.querySelector(".kui-product-media")
                const mr = R(m)
                const q = (s) => c.querySelector(s)
                const desc = q(".kui-product-desc")
                return {
                  r: parseFloat(
                    getComputedStyle(c).getPropertyValue("--kui-card-r")
                  ),
                  media: [
                    mr.top - cr.top,
                    mr.left - cr.left,
                    cr.right - mr.right,
                  ],
                  radius: [
                    getComputedStyle(m).borderTopLeftRadius,
                    getComputedStyle(m).borderBottomLeftRadius,
                  ],
                  inLink: Boolean(m.closest("a")),
                  square: [mr.width, mr.height],
                  eyebrow: R(q(".kui-product-eyebrow")).bottom,
                  name: R(q(".kui-product-name")).top,
                  desc: [
                    R(desc).top,
                    R(desc).height,
                    parseFloat(getComputedStyle(desc).lineHeight),
                  ],
                  nameBottom: R(q(".kui-product-name")).bottom,
                  descInLink: Boolean(desc.closest("a")),
                }
              })
              t.eq(g.media, [1, 1, 1], `${d} ${id} 그림이 선 안쪽 위 끝까지`)
              t.eq(g.radius, [`${g.r - 1}px`, "0px"], `${d} ${id} radius`)
              t.near(
                g.square[1],
                g.square[0],
                0.5,
                `${d} ${id} 이미지 영역 1:1(그리드 기본 photoRatio — D9 판정 · 결정 161 G10-3)`
              )
              t.ok(
                g.inLink && g.descInLink,
                `${d} ${id} 그림 · 설명은 링크 영역`
              )
              t.ok(g.eyebrow <= g.name + 0.5, `${d} ${id} 위 글이 이름 위`)
              t.ok(
                g.desc[0] >= g.nameBottom - 0.5,
                `${d} ${id} 설명이 이름 아래`
              )
              t.ok(
                g.desc[1] <= g.desc[2] * 2 + 0.5,
                `${d} ${id} 설명 두 줄까지`
              )
            }
          }
          await t.$("@m-book").getByRole("button", { name: "예약" }).click()
          t.eq(await hash(t), "", "버튼을 눌러도 이동 0")
          t.eq(
            await linkName(t.$("@m-book").locator("a").first()),
            "달빛 아래 도서관",
            "링크 이름은 name만"
          )
        },
      "UC-50-21 가로 variant — 그림 96 왼쪽 · 두 variant 모두 안쪽 여백 둘레 · 글은 그림 오른쪽 --k · 값 영역이 글 영역과 시작 맞춤 · 배지는 그림 밖(D9 · D10 ①)":
        async (t) => {
          for (const [d] of DENS) {
            await t.open({ density: d })
            const p = SZ[d]["card-p"]
            for (const id of ["h-flush", "h-inset", "h-long"]) {
              const g = await t.$(`@${id}`).evaluate((c) => {
                const R = (e) => e?.getBoundingClientRect()
                const cr = R(c)
                const media = c.querySelector(
                  '.kui-product-link > [data-slot="photo"], .kui-product-media'
                )
                const mr = R(media)
                const info = R(c.querySelector(".kui-product-info"))
                const buy = R(c.querySelector(".kui-product-buy"))
                const badge = R(
                  c.querySelector(".kui-product-badges > :not(.kui-sr-only)")
                )
                return {
                  media: [mr.left - cr.left, mr.top - cr.top, mr.width],
                  mediaRight: mr.right - cr.left,
                  mediaTop: mr.top - cr.top,
                  info: [info.left - cr.left, info.top - cr.top],
                  infoRight: cr.right - info.right,
                  buy: buy.left - cr.left,
                  buyEnd: [
                    buy.bottom,
                    Math.max(
                      mr.bottom,
                      info.bottom +
                        parseFloat(getComputedStyle(c).rowGap) +
                        buy.height
                    ),
                  ],
                  badge: badge && [badge.right - cr.left, badge.top - cr.top],
                  bottom:
                    cr.bottom - Math.max(mr.bottom, buy.bottom, info.bottom),
                }
              })
              t.eq(g.media[2], 96, `${d} ${id} 그림 96`)
              t.near(g.media[0], p + 1, 0.5, `${d} ${id} 그림 왼쪽 여백`)
              t.near(g.media[1], p + 1, 0.5, `${d} ${id} 그림 위 여백`)
              t.near(
                g.info[0],
                p + 1 + 96 + K[d],
                0.5,
                `${d} ${id} 글은 그림 오른쪽 --k`
              )
              t.near(g.info[1], p + 1, 0.5, `${d} ${id} 글 위 맞춤`)
              t.near(g.infoRight, p + 1, 0.5, `${d} ${id} 글 오른쪽 여백`)
              t.near(g.buy, g.info[0], 0.5, `${d} ${id} 값 영역 = 글 영역 시작`)
              t.near(
                g.buyEnd[0],
                g.buyEnd[1],
                0.5,
                `${d} ${id} 값 영역은 글 열 아래 끝 — 그림이 길면 그림 아래 끝에 맞춤(D9 판정)`
              )
              t.ok(g.bottom >= p + 1 - 0.5, `${d} ${id} 아래 여백 ${g.bottom}`)
              if (g.badge) {
                // 배지는 그림 밖 값 영역(D10 ① — 앞 D9는 그림 오른쪽 위 8이라 eyebrow를 가림)
                t.ok(
                  g.badge[0] > g.mediaRight + 0.5,
                  `${d} ${id} 배지는 그림 밖(오른쪽 끝 ${g.badge[0]} · 그림 ${g.mediaRight})`
                )
              }
            }
            t.eq(await t.overflow(), 0, `${d} 넘침`)
          }
          await t
            .$("@h-inset")
            .getByRole("button", { name: "알림 받기" })
            .click()
          t.eq(await hash(t), "", "가로 variant 버튼을 눌러도 이동 0")
          await t.$("@h-flush").locator("h3").click()
          await t.page.waitForFunction(() => location.hash === "#p-h-flush")
        },
      "D10 ① 배지 위치 — 세로 photo만 사진 위 · media · 가로 variant는 그림 밖 값 다음 줄(사이 8 · 시작 맞춤 · 가로로) · 그림 · 표지 글과 겹침 0 · 누름은 받지 않음":
        async (t) => {
          for (const [d] of DENS) {
            await t.open({ density: d })
            for (const id of ["m-book", "h-flush", "h-inset"]) {
              const g = await t.$(`@${id}`).evaluate((c) => {
                const R = (e) => e?.getBoundingClientRect()
                const media = c.querySelector(
                  '.kui-product-link > [data-slot="photo"], .kui-product-media'
                )
                const wrap = c.querySelector(".kui-product-badges")
                const kids = [...wrap.children].map(R)
                const price = R(c.querySelector(".kui-product-price"))
                const buy = R(c.querySelector(".kui-product-buy"))
                const title = R(media.querySelector(".kui-cover-title"))
                const box = (r) => r && [r.left, r.top, r.right, r.bottom]
                return {
                  at: c.dataset.badgesAt,
                  pos: getComputedStyle(wrap).position,
                  events: getComputedStyle(wrap).pointerEvents,
                  media: box(R(media)),
                  title: box(title),
                  kids: kids.map(box),
                  wrap: box(R(wrap)),
                  price: box(price),
                  // 값 영역의 안쪽 시작(flush 세로는 좌우 --card-p)
                  buyLeft:
                    buy.left +
                    parseFloat(
                      getComputedStyle(c.querySelector(".kui-product-buy"))
                        .paddingInlineStart
                    ),
                  gap: parseFloat(
                    getComputedStyle(c.querySelector(".kui-product-buy")).rowGap
                  ),
                }
              })
              const hit = (a, b) =>
                a &&
                b &&
                a[0] < b[2] - 0.5 &&
                b[0] < a[2] - 0.5 &&
                a[1] < b[3] - 0.5 &&
                b[1] < a[3] - 0.5
              t.eq(g.at, "buy", `${d} ${id} 위치`)
              t.eq(g.pos, "static", `${d} ${id} 흐름 안`)
              t.eq(g.events, "none", `${d} ${id} 누름 받지 않음`)
              t.ok(g.kids.length > 0, `${d} ${id} 배지 있음`)
              for (const k of g.kids) {
                t.ok(!hit(k, g.media), `${d} ${id} 그림과 겹침 0`)
                t.ok(!hit(k, g.title), `${d} ${id} 표지 제목과 겹침 0`)
              }
              t.near(g.wrap[0], g.buyLeft, 0.5, `${d} ${id} 시작 맞춤`)
              if (g.price)
                t.near(
                  g.wrap[1] - g.price[3],
                  g.gap,
                  0.5,
                  `${d} ${id} 값 다음 줄(사이 ${g.gap})`
                )
            }
            // 세로 photo는 그대로 사진 위(W2 판정 2)
            t.eq(
              await t.$("@long").getAttribute("data-badges-at"),
              "photo",
              `${d} 세로 photo`
            )
          }
          // 배지를 눌러도 상품으로 — 클릭을 받지 않아 밑의 것이 받는다. 값 영역은 링크 밖이라 이동 0
          // force — 클릭을 받지 않는 요소라 액션 검사(「클릭을 받는가」)를 건너뛰고 그 위치를 누른다
          await t
            .$("@m-book")
            .locator(".kui-product-badges > :not(.kui-sr-only)")
            .first()
            .click({ force: true })
          t.eq(await hash(t), "", "값 영역 배지를 눌러도 이동 0")
        },
      "값 슬롯 = 84 Price — 설명은 늘 다음 줄 · 금액 줄 y가 같음(50 · 84 isStacked)":
        async (t) => {
          for (const w of [1280, 360]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open()
            const ys = []
            for (const s of ["@box", "@long", "@en", "@broken"]) {
              const [slot, value, note] = await t
                .$(s)
                .locator(".kui-product-price > *")
                .evaluate((p) => [
                  p.getAttribute("data-slot"),
                  p.querySelector(".kui-price-value").getBoundingClientRect(),
                  p.querySelector(".kui-price-note").getBoundingClientRect(),
                ])
              t.eq(slot, "price", `${w} ${s} 84`)
              t.ok(note.top >= value.bottom - 0.5, `${w} ${s} 설명은 다음 줄`)
              ys.push(value.top)
            }
            // 같은 행의 넷은 넓은 너비에서(좁은 너비는 두 열이라 행이 갈림)
            if (w === 1280)
              t.ok(
                Math.max(...ys) - Math.min(...ys) < 0.5,
                `${w} 금액 줄 ${ys}`
              )
          }
        },
      "UC-50-09 · 14 부모 328 두 열 · 12자리 값 · 넘침 0": async (t) => {
        for (const w of [1280, 360]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(
            await t
              .$("@g-328")
              .locator("ul")
              .evaluate(
                (e) => getComputedStyle(e).gridTemplateColumns.split(" ").length
              ),
            2,
            `${w} 두 열`
          )
          const p = await t
            .$("@big")
            .locator('[data-testid="price"]')
            .evaluate((e) => e.getBoundingClientRect().right)
          t.ok(p <= (await t.rect("@big")).right + 0.5, `${w} 값이 카드 안`)
          t.eq(await t.overflow(), 0, `${w} 넘침`)
        }
      },
      "UC-50-10 깨진 주소 · 없는 사진은 플레이스홀더 · 깨진 그림 0 · 영역 같음":
        async (t) => {
          await t.open()
          await t.page.waitForFunction(
            () =>
              document
                .querySelector('[data-testid="broken"] [data-slot="photo"]')
                ?.getAttribute("data-photo") === "failed"
          )
          for (const s of ["@broken", "@en"]) {
            t.eq(await t.$(s).locator("img").count(), 0, `${s} img 없음`)
            t.eq(
              await t.$(s).locator('[data-slot="photo"] svg').count(),
              1,
              `${s} 플레이스홀더 그림`
            )
            t.eq(
              await t
                .$(s)
                .locator('[data-slot="photo"]')
                .evaluate((e) => getComputedStyle(e).backgroundColor),
              await t.token(s, "surface-secondary"),
              `${s} 영역 바탕`
            )
          }
          const ok = await t
            .$("@box")
            .locator('[data-slot="photo"]')
            .boundingBox()
          const bad = await t
            .$("@broken")
            .locator('[data-slot="photo"]')
            .boundingBox()
          t.eq([bad.width, bad.height], [ok.width, ok.height], "영역 크기")
          t.eq(
            await t
              .$("@box")
              .locator("img")
              .evaluate((e) => [getComputedStyle(e).objectFit, e.alt]),
            ["contain", ""],
            "contain · 장식"
          )
        },
      "UC-50-11 손님 · 승인 전 — 값 슬롯에 안내 · 수량 필드 없음": async (
        t
      ) => {
        await t.open()
        for (const s of ["@guest", "@waiting"]) {
          t.eq(await t.$(s).locator('[data-testid="notice"]').count(), 1, s)
          t.eq(await t.$(s).locator("input").count(), 0, `${s} 수량 없음`)
        }
      },
      "UC-50-12 재고 없음 — 카드는 흐리지 않고 배지 · 수량 비활성 · 링크는 눌림":
        async (t) => {
          await t.open()
          t.eq(await t.css("@out", "opacity"), "1", "카드")
          t.ok(/재고 없음/.test(await t.$("@out").innerText()), "배지")
          t.eq(await t.$("@out").locator("input").isDisabled(), true, "수량")
          await t.$("@out").locator("h3").click()
          await t.page.waitForFunction(() => location.hash === "#p-out")
        },
      "결정 161 G10 그림 비율 — 그리드 photoRatio마다 세로 이미지 영역 = 비율(사진 · media 모두 · 안 그림이 이미지 영역을 채움) · 카드 너비 전체 · 같은 행 이미지 영역 높이 같음 · 그리드 밖 카드 ratio · 가로 variant는 안 그림 비율 그대로 · 부모 328 · 넘침 0":
        async (t) => {
          const Q = {
            "1:1": 1,
            "4:5": 4 / 5,
            "2:3": 2 / 3,
            "3:4": 3 / 4,
            "4:3": 4 / 3,
            "16:9": 16 / 9,
            "16:10": 16 / 10,
          }
          // 카드의 이미지 영역(링크 첫 자식 — 사진 종류는 89 Photo · media는 이미지 영역)과 안 그림
          const frameOf = (s) =>
            t.$(s).evaluate((c) => {
              const f = c.querySelector(".kui-product-link > :first-child")
              const fr = f.getBoundingClientRect()
              const inner = f.matches(".kui-product-media")
                ? f.firstElementChild.getBoundingClientRect()
                : fr
              return {
                ratio: c.getAttribute("data-ratio"),
                w: fr.width,
                h: fr.height,
                top: fr.top,
                card: c.getBoundingClientRect().width,
                iw: inner.width,
                ih: inner.height,
              }
            })
          for (const w of [1280, 360]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open()
            for (const [r, q] of Object.entries(Q)) {
              t.eq(
                await t
                  .$(`@r-${r}`)
                  .locator("ul")
                  .getAttribute("data-photo-ratio"),
                r,
                `${w} 그리드 ${r} 표시`
              )
              const both = []
              for (const kind of ["photo", "media"]) {
                const g = await frameOf(`@r-${r}-${kind}`)
                const at = `${w} ${r} ${kind}`
                t.eq(g.ratio, r, `${at} 카드가 그리드 비율을 받음`)
                t.near(g.h, g.w / q, 1, `${at} 이미지 영역 높이 = 너비 ÷ 비율`)
                t.near(
                  g.w,
                  g.card - 2,
                  0.5,
                  `${at} 카드 너비 전체(flush 선 안쪽)`
                )
                t.near(g.iw, g.w, 0.5, `${at} 안 그림이 템플릿 너비를 채움`)
                t.near(
                  g.ih,
                  g.h,
                  0.5,
                  `${at} 안 그림이 이미지 영역 높이를 채움`
                )
                both.push(g)
              }
              if (both[0].top === both[1].top)
                t.near(
                  both[0].h,
                  both[1].h,
                  0.5,
                  `${w} ${r} 같은 행 이미지 영역 높이 같음`
                )
            }
            const solo = await frameOf("@r-solo")
            t.eq(solo.ratio, "3:4", `${w} 그리드 밖 카드 ratio`)
            t.near(solo.h, (solo.w * 4) / 3, 1, `${w} 그리드 밖 3:4 템플릿`)
            // 가로 variant(G10-6) — 그림 열 96 · media는 안 그림 2:3 그대로
            const h = await t
              .$("@h-inset")
              .locator(".kui-product-media")
              .evaluate((e) => [
                e.getBoundingClientRect().width,
                e.getBoundingClientRect().height,
              ])
            t.near(h[0], 96, 0.5, `${w} 가로 variant 그림 열 96`)
            t.near(h[1], 144, 1, `${w} 가로 variant 안 그림 2:3 그대로`)
            // 부모 328 · 세로로 긴 2:3 · 12자리 값
            const n = await frameOf("@r-328-a")
            t.near(n.h, n.w * 1.5, 1, `${w} 부모 328 2:3 템플릿`)
            const p = await t
              .$("@r-328-a")
              .locator('[data-testid="price"]')
              .evaluate((e) => e.getBoundingClientRect().right)
            t.ok(
              p <= (await t.rect("@r-328-a")).right + 0.5,
              `${w} 부모 328 값이 카드 안`
            )
            t.eq(await t.overflow(), 0, `${w} 넘침`)
          }
        },
    },
  },
]
