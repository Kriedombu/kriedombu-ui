// 50 ProductCard — 명세 40의 시험 줄과 유즈케이스
import { K } from "../lib.mjs"

const tab = (t) =>
  t.page.keyboard.press(t.engine === "webkit" ? "Alt+Tab" : "Tab")
const hash = (t) => t.page.evaluate(() => location.hash)

export default [
  {
    slug: "product-card",
    tests: {
      "UC-50-01 사진 · 이름을 누르면 상세로 · 진짜 a · 카드에 테두리 · 바탕 · 안 여백 0":
        async (t) => {
          await t.open()
          const card = "@box"
          t.eq(await t.css(card, "border-top-width"), "0px", "테두리")
          t.eq(
            await t.css(card, "background-color"),
            "rgba(0, 0, 0, 0)",
            "바탕"
          )
          t.eq(await t.css(card, "padding-top"), "0px", "안 여백")
          const link = t.$(card).locator("a").first()
          t.eq(await link.getAttribute("href"), "#p-box", "진짜 a")
          await t.$(card).locator('[data-slot="photo"]').click()
          await t.page.waitForFunction(() => location.hash === "#p-box")
          await t.page.evaluate(() => history.replaceState(null, "", "#"))
          await t.$(card).locator("h3").click()
          await t.page.waitForFunction(() => location.hash === "#p-box")
        },
      "UC-50-02 값 글과 수량 칸을 눌러도 이동 0 · 수량만 바뀜": async (t) => {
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
      "UC-50-03 폰에서 수량 단추를 눌러도 이동 0 · 올림 표시 없음":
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
      "UC-50-04 링크 구역에 올리면 이름에 밑줄(띄움 4) · 크기 0": async (t) => {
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
        t.eq(await t.rect("@box"), a, "크기")
      },
      "UC-50-05 Tab — 링크 구역(고리 2 · 사이 4) → 값 구역 칸 · Enter 상세":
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
            "다음은 값 구역 안"
          )
          await link.focus()
          await t.page.keyboard.press("Enter")
          await t.page.waitForFunction(() => location.hash === "#p-box")
        },
      "UC-50-06 · 05 40-5 링크 이름은 name만 · 배지는 설명 · 이름은 단계 3 제목":
        async (t) => {
          await t.open()
          const link = t.$("@long").locator("a").first()
          t.eq(
            (await link.getAttribute("aria-label")).length >= 60,
            true,
            "이름"
          )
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
      "UC-50-07 · 05 40-6 긴 이름 두 줄에서 끝남 · 카드 폭 안 · 잘리면 풍선":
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
          // 이름 칸은 블록 상자로 제목 폭을 채운다(짧은 이름도 — 85 여러 줄 꼴보다 50의 규칙이 이긴다)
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
            t.near(w, full, 0.5, `${s} 제목 폭을 채움`)
          }
          await t.page.waitForFunction(() =>
            document
              .querySelector('[data-testid="long"] [data-slot="truncate"]')
              ?.hasAttribute("data-cut")
          )
          await t.$("@long").locator(".kui-product-name").hover()
          await t.page.getByRole("tooltip").waitFor()
          t.ok(
            (await t.page.getByRole("tooltip").innerText()).length >= 60,
            "풍선에 전체"
          )
        },
      "UC-50-08 같은 줄 카드의 높이 · 값 줄 y가 같음(이름 한 줄 · 두 줄 · 배지 유무 · 수량 유무)":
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
          t.near(buy - link, K.compact, 0.5, "링크와 값 구역 사이 --k(촘촘)")
        },
      "값 자리 = 84 Price — 풀이는 늘 다음 줄 · 금액 줄 y가 같음(50 · 84 isStacked)":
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
              t.ok(note.top >= value.bottom - 0.5, `${w} ${s} 풀이는 다음 줄`)
              ys.push(value.top)
            }
            // 같은 줄의 넷은 넓은 폭에서(좁은 폭은 두 열이라 줄이 갈림)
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
      "UC-50-10 깨진 주소 · 없는 사진은 자리표시 · 깨진 그림 0 · 자리 같음":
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
              `${s} 자리 그림`
            )
            t.eq(
              await t
                .$(s)
                .locator('[data-slot="photo"]')
                .evaluate((e) => getComputedStyle(e).backgroundColor),
              await t.token(s, "surface-secondary"),
              `${s} 자리 바탕`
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
          t.eq([bad.width, bad.height], [ok.width, ok.height], "자리 크기")
          t.eq(
            await t
              .$("@box")
              .locator("img")
              .evaluate((e) => [getComputedStyle(e).objectFit, e.alt]),
            ["contain", ""],
            "contain · 장식"
          )
        },
      "UC-50-11 손님 · 승인 전 — 값 자리에 안내 · 수량 칸 없음": async (t) => {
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
    },
  },
]
