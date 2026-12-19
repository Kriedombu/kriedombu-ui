// 49 LinkCard · LinkTiles · 52 StatTiles — 명세 40의 테스트 케이스와 유즈케이스
import { K, SZ } from "../lib.mjs"

const forced = (f) => Object.assign(f, { context: { forcedColors: "active" } })
const reduced = (f) =>
  Object.assign(f, { context: { reducedMotion: "reduce" } })
const noJs = (f) => Object.assign(f, { context: { javaScriptEnabled: false } })
const DENS = [
  ["compact", 0],
  ["regular", 1],
  ["roomy", 2],
]
const colsOf = (t, s) =>
  t
    .$(s)
    .evaluate(
      (e) =>
        getComputedStyle(
          e.matches("ul") ? e : e.querySelector("ul")
        ).gridTemplateColumns.split(" ").length
    )
const visits = (t) => t.page.evaluate(() => window.history.length)
const tab = (t, shift = "") =>
  t.page.keyboard.press(`${shift}${t.engine === "webkit" ? "Alt+Tab" : "Tab"}`)

/** 카드 안 조각의 위치(카드 바깥 상자 기준) · 카드 radius 변수 */
const geo = (t, s) =>
  t.$(s).evaluate((c) => {
    const R = (e) => e?.getBoundingClientRect()
    const cr = R(c)
    const rel = (e) => {
      const r = R(e)
      return (
        r && {
          top: r.top - cr.top,
          left: r.left - cr.left,
          right: cr.right - r.right,
          bottom: r.bottom - cr.top,
          w: r.width,
          h: r.height,
        }
      )
    }
    const media = c.querySelector(".kui-link-card-media")
    const cs = getComputedStyle(c)
    return {
      r: parseFloat(cs.getPropertyValue("--kui-card-r")),
      w: cr.width,
      media: rel(media),
      mediaRadius: media && getComputedStyle(media).borderTopLeftRadius,
      mediaBottomRadius:
        media && getComputedStyle(media).borderBottomLeftRadius,
      photoRadius: getComputedStyle(media.firstElementChild)
        .borderTopLeftRadius,
      body: rel(c.querySelector(".kui-link-card-body")),
      eyebrow: rel(c.querySelector(".kui-link-card-eyebrow")),
      title: rel(c.querySelector(".kui-link-card-title")),
      eyebrowFont: [
        getComputedStyle(c.querySelector(".kui-link-card-eyebrow")).fontSize,
        getComputedStyle(c.querySelector(".kui-link-card-eyebrow")).color,
      ],
      x: cs.getPropertyValue("--kui-x").trim(),
    }
  })

const linkCard = {
  slug: "link-card",
  tests: {
    "UC-49-01 상자 어디를 눌러도 한 번 이동 · 안에 다른 포커스 자리 0": async (
      t
    ) => {
      await t.open()
      t.eq(
        await t
          .$("@orders")
          .evaluate(
            (e) => e.querySelectorAll("a, button, input, [tabindex]").length
          ),
        0,
        "안쪽 포커스 자리"
      )
      const len = await visits(t)
      await t
        .$("@orders")
        .locator(".kui-link-card-chevron")
        .click({ force: true })
      await t.page.waitForURL(/#to-orders$/)
      t.eq(await visits(t), len + 1, "한 번")
      await t.open()
      const b = await t.rect("@tax")
      await t.page.mouse.click(b.x + b.w - 6, b.bottom - 6)
      await t.page.waitForURL(/#to-tax$/)
    },
    "UC-49-02 올림 — 바탕 press 그대로 · 선만 foreground · 크기 · 그림자 0":
      async (t) => {
        for (const mode of ["light", "dark"]) {
          await t.open({ mode })
          const a = await t.rect("@orders")
          t.eq(
            await t.css("@orders", "background-color"),
            await t.token("@orders", "press"),
            `${mode} 바탕`
          )
          t.eq(
            await t.css("@orders", "border-top-color"),
            await t.token("@orders", "press-border"),
            `${mode} 선`
          )
          t.eq(await t.css("@orders", "transition-duration"), "0.12s", "0.12초")
          const fg = await t.token("@orders", "foreground")
          await t.$("@orders").hover()
          await t.page.waitForFunction(
            (c) =>
              getComputedStyle(document.querySelector('[data-testid="orders"]'))
                .borderTopColor === c,
            fg
          )
          t.eq(
            await t.css("@orders", "background-color"),
            await t.token("@orders", "press"),
            `${mode} 올린 바탕`
          )
          t.eq(await t.size("@orders"), t.sizeOf(a), `${mode} 크기`)
          t.eq(await t.css("@orders", "box-shadow"), "none", `${mode} 그림자`)
          await t.page.mouse.move(0, 0)
        }
      },
    "UC-49-03 Tab으로 카드마다 한 번 · 고리 2 · 사이 2 · Enter 이동": async (
      t
    ) => {
      await t.open()
      await t.$("@orders").focus()
      t.eq(await t.css("@orders", "outline-width"), "2px", "고리")
      t.eq(await t.css("@orders", "outline-offset"), "2px", "사이")
      await tab(t)
      t.eq(await t.focused(), "tax", "다음 카드")
      await tab(t)
      t.eq(await t.focused(), "long", "그다음 카드")
      await t.page.keyboard.press("Enter")
      await t.page.waitForURL(/#to-long$/)
    },
    "UC-49-04 링크 이름 = 카드 안 글 전체 · 꺾쇠는 읽지 않음": async (t) => {
      await t.open()
      t.ok(
        /link "세금계산서 최근 3건"/.test(await t.aria("@tax")),
        await t.aria("@tax")
      )
      t.eq(
        await t
          .$("@tax")
          .locator(".kui-link-card-chevron")
          .getAttribute("aria-hidden"),
        "true",
        "꺾쇠"
      )
    },
    "긴 제목은 두 줄에서 말줄임 · 링크 이름은 전체 글(결함 F12)": async (t) => {
      await t.open()
      for (const w of [1280, 360]) {
        await t.page.setViewportSize({ width: w, height: 800 })
        const [h, lh, full] = await t
          .$("@long")
          .locator(".kui-link-card-title")
          .evaluate((el) => [
            el.getBoundingClientRect().height,
            parseFloat(getComputedStyle(el).lineHeight),
            el.textContent,
          ])
        t.ok(h <= lh * 2 + 1, `${w} 높이 ${h} · 줄 ${lh}`)
        t.ok(
          (await t.aria("@long")).includes(full.trim()),
          `${w} 링크 이름에 제목 전체`
        )
      }
    },
    "UC-49-05 · 06 · 07 할 일 surface + sel-border · 끝남 press + muted + 체크와 글 — 라이트 · 다크":
      async (t) => {
        for (const mode of ["light", "dark"]) {
          await t.open({ mode })
          t.eq(
            await t.css("@todo", "background-color"),
            await t.token("@todo", "surface"),
            `${mode} 할 일 바탕`
          )
          t.eq(
            await t.css("@todo", "border-top-color"),
            await t.token("@todo", "sel-border"),
            `${mode} 할 일 선`
          )
          t.eq(
            await t.css("@done", "background-color"),
            await t.token("@done", "press"),
            `${mode} 끝남 바탕`
          )
          t.eq(
            await t.css("@done", "color"),
            await t.token("@done", "muted"),
            `${mode} 끝남 글`
          )
          const sig = async (s) =>
            JSON.stringify([
              await t.css(s, "background-color"),
              await t.css(s, "border-top-color"),
            ])
          t.ok(
            (await sig("@plain")) !== (await sig("@todo")),
            `${mode} 평소와 할 일`
          )
          t.ok(
            (await sig("@todo")) !== (await sig("@done")),
            `${mode} 할 일과 끝남`
          )
        }
        t.ok(
          /link "사업자등록증 제출 승인을 기다립니다 완료"/.test(
            await t.aria("@done")
          ),
          await t.aria("@done")
        )
        t.eq(
          await t
            .$("@done")
            .locator(".kui-link-card-status svg")
            .getAttribute("aria-hidden"),
          "true",
          "체크 그림 장식"
        )
        t.ok(/할 일/.test(await t.aria("@todo")), "할 일 글")
      },
    "UC-49-08 · 12 잘린 타일 이름에만 툴팁(올림 · 포커스 · Esc) · 너비가 바뀌면 다시 잼":
      async (t) => {
        await t.open()
        const tip = t.page.locator('[role="tooltip"]')
        await t.$("@tiles-7").hover()
        await tip.waitFor()
        t.ok((await tip.innerText()).length >= 60, "전체 이름")
        await t.page.mouse.move(0, 0)
        await tip.waitFor({ state: "detached" })
        await t.$("@tiles-0").hover()
        await t.wait(500)
        t.eq(await tip.count(), 0, "안 잘린 이름")
        await t.page.mouse.move(0, 0)
        await t.$("@tiles-6").focus()
        await tab(t)
        await tip.waitFor()
        await t.page.keyboard.press("Escape")
        await tip.waitFor({ state: "detached" })
        const box = t.$("@tiles-760").locator("xpath=../..")
        await box.evaluate((e) => (e.style.width = "300px"))
        await t.wait(200)
        await t.$("@tiles-760-3").focus()
        await tab(t)
        await tip.waitFor()
        await t.page.keyboard.press("Escape")
        await tip.waitFor({ state: "detached" })
        await box.evaluate((e) => (e.style.width = "2400px"))
        await t.wait(200)
        await t.$("@tiles-760-3").focus()
        await tab(t)
        await t.wait(400)
        t.eq(await tip.count(), 0, "늘리면 툴팁 없음")
      },
    "UC-49-09 타일 4열 → 부모 760 이상 8열 · 사이 8": async (t) => {
      await t.open()
      t.eq(await colsOf(t, "@tiles-759"), 4, "759")
      t.eq(await colsOf(t, "@tiles-760"), 8, "760")
      t.eq(await t.css("@tiles-760", "column-gap"), "8px", "사이")
    },
    "UC-49-10 타일 최소 높이 --c-h × 3 · 360 · 320에서 4열 · 넘침 0": async (
      t
    ) => {
      for (const [d, i] of DENS) {
        await t.open({ density: d })
        t.ok(
          (await t.rect("@tiles-1")).h >= [96, 120, 144][i] - 0.5,
          `${d} 높이`
        )
      }
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 800 })
        await t.open()
        t.eq(await colsOf(t, "@tiles"), 4, `${w} 4열`)
        const r = await t.rect("@tiles-0")
        t.ok(r.w >= 24 && r.h >= 24, `${w} 24 이상`)
        t.eq(await t.overflow(), 0, `${w} 넘침`)
      }
    },
    "UC-49-10 터치 — 한 번 눌러 이동": Object.assign(
      async (t) => {
        await t.open()
        await t.$("@tiles-7").tap()
        await t.page.waitForURL(/#cat-7$/)
      },
      { context: { hasTouch: true } }
    ),
    "UC-49-11 이동 중 — 흐리지 않음 · 두 번 눌러도 이동 한 번": async (t) => {
      await t.open()
      const len = await visits(t)
      // 막히지 않고 브라우저까지 간 클릭 — 창에서 센다(React 뒤)
      await t.page.evaluate(() => {
        window.__kuiGo = 0
        window.addEventListener("click", (e) => {
          if (e.target.closest?.('[data-testid="pend"]') && !e.defaultPrevented)
            window.__kuiGo++
        })
      })
      // 처리 중 보장: 첫 클릭이 데모의 isPending을 켜고 풀지 않는다(link-card.tsx 감싼 div onClick — 타이머 없는 걸쇠)
      await t.$("@pend").click()
      await t.$("@pend").click({ force: true, noWaitAfter: true })
      await t.$("@pend").click({ force: true, noWaitAfter: true })
      await t.page.waitForURL(/#to-pending$/)
      await t.wait(300)
      t.eq(await t.page.evaluate(() => window.__kuiGo), 1, "나간 누름 한 번")
      t.eq(await visits(t), len + 1, "이동 한 번")
      t.eq(await t.css("@pend", "opacity"), "1", "흐림 없음")
    },
    "UC-49-13 동작 줄이기 — 선 색이 바로": reduced(async (t) => {
      await t.open()
      t.ok(
        parseFloat(await t.css("@orders", "transition-duration")) < 0.02,
        "전환 0"
      )
    }),
    "UC-49-13 강제 색상 — 둘레 선 · 포커스 링": forced(async (t) => {
      await t.open()
      t.eq(await t.css("@orders", "border-top-style"), "solid", "선")
      await t.$("@orders").focus()
      t.eq(await t.css("@orders", "outline-style"), "solid", "고리")
    }),
    "UC-49-14 자바스크립트 없이 — 진짜 링크로 이동": noJs(async (t) => {
      // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
      await t.page.goto(`${t.base}/parts/link-card`)
      await t.page.locator('[data-testid="tax"]').click()
      await t.page.waitForURL(/#to-tax$/)
    }),
    "UC-49-20 이미지 영역 세로 — 그림이 선 안쪽 위 · 양옆 끝까지(위 두 radius = radius − 1 · 그림 radius 0) · 그림 ↔ 글 --k · 위 글은 제목 위 --x · muted(D9)":
      async (t) => {
        for (const [d] of DENS) {
          await t.open({ density: d })
          for (const id of ["m-notice", "m-book", "m-shot", "m-todo"]) {
            const g = await geo(t, `@${id}`)
            t.eq(
              [g.media.top, g.media.left, g.media.right],
              [1, 1, 1],
              `${d} ${id} 그림이 선 안쪽 끝까지`
            )
            t.eq(g.mediaRadius, `${g.r - 1}px`, `${d} ${id} 위 radius`)
            t.eq(g.mediaBottomRadius, "0px", `${d} ${id} 아래 radius`)
            t.eq(g.photoRadius, "0px", `${d} ${id} 그림 radius`)
            t.near(
              g.body.top - (g.media.top + g.media.h),
              K[d],
              0.5,
              `${d} ${id} 그림 ↔ 글 --k`
            )
            t.ok(
              g.eyebrow.bottom <= g.title.top + 0.5,
              `${d} ${id} 위 글이 제목 위`
            )
            t.eq(g.eyebrowFont[0], g.x, `${d} ${id} 위 글 --x`)
            t.eq(
              g.eyebrowFont[1],
              await t.token(`@${id}`, "muted"),
              `${d} ${id} 위 글 muted`
            )
            t.near(
              g.body.left,
              SZ[d]["card-p"] + 1,
              0.5,
              `${d} ${id} 글 왼쪽 여백`
            )
          }
        }
      },
    "UC-49-21 가로 — 이미지 영역 96 · 안쪽 여백 안 왼쪽 위 · 글은 그림 오른쪽 --k · 긴 글도 카드 너비 안(D9)":
      async (t) => {
        for (const [d] of DENS) {
          await t.open({ density: d })
          const p = SZ[d]["card-p"]
          for (const id of ["h-book", "h-shot", "h-long"]) {
            const g = await geo(t, `@${id}`)
            t.eq(g.media.w, 96, `${d} ${id} 이미지 영역 96`)
            t.near(g.media.left, p + 1, 0.5, `${d} ${id} 그림 왼쪽 여백`)
            t.near(g.media.top, p + 1, 0.5, `${d} ${id} 그림 위 여백`)
            t.near(
              g.body.left,
              g.media.left + 96 + K[d],
              0.5,
              `${d} ${id} 글은 그림 오른쪽 --k`
            )
            t.near(g.body.top, p + 1, 0.5, `${d} ${id} 글 위 맞춤`)
            t.ok(g.body.right >= p + 1 - 0.5, `${d} ${id} 글이 카드 안`)
          }
          t.eq(await t.overflow(), 0, `${d} 넘침`)
        }
      },
    "UC-49-22 이미지 영역 카드도 링크 하나 — 안 포커스 자리 0 · 그림은 숨김 · 이름 = 위 글 + 제목 + 보조 글 · 그림을 눌러도 한 번 이동(D9)":
      async (t) => {
        await t.open()
        for (const id of ["m-book", "h-book"]) {
          t.eq(
            await t
              .$(`@${id}`)
              .evaluate(
                (e) => e.querySelectorAll("a, button, input, [tabindex]").length
              ),
            0,
            `${id} 안쪽 포커스 자리`
          )
          t.eq(
            await t
              .$(`@${id}`)
              .locator('[data-slot="photo"]')
              .getAttribute("aria-hidden"),
            "true",
            `${id} 그림 숨김`
          )
        }
        t.ok(
          /자료실 · 새로 들어옴.*달빛 아래 도서관.*한서윤 지음/.test(
            await t.aria("@m-book")
          ),
          `이름 ${await t.aria("@m-book")}`
        )
        const len = await visits(t)
        await t.$("@h-book").locator('[data-slot="photo"]').click()
        await t.page.waitForURL(/#to-h-book$/)
        t.eq(await visits(t), len + 1, "한 번")
      },
  },
}

/**
 * 52 셀 사이 구분선(W2 D2 52) — 셀의 ::before(세로) · ::after(가로)를 계산값으로 화면 위치에 옮김(가상 요소는 상자를 측정하지 못한다).
 * ends = 선의 양 끝 가운데 바깥 테두리 안쪽에 가까운 쪽까지의 거리(가장자리 셀이면 --card-p · 닿으면 0)
 */
const dividers = (t, sel) =>
  t.$(sel).evaluate((root) => {
    const ul = root.matches("ul") ? root : root.querySelector("ul")
    const U = ul.getBoundingClientRect()
    const bw = parseFloat(getComputedStyle(ul).borderTopWidth)
    const inner = {
      top: U.top + bw,
      bottom: U.bottom - bw,
      left: U.left + bw,
      right: U.right - bw,
    }
    const v = []
    const h = []
    for (const li of ul.children) {
      const r = li.getBoundingClientRect()
      const b = getComputedStyle(li, "::before")
      const a = getComputedStyle(li, "::after")
      if (b.content !== "none" && b.content !== "normal") {
        const top = r.top + parseFloat(b.top)
        const bottom = r.bottom - parseFloat(b.bottom)
        v.push({
          len: bottom - top,
          ends: Math.min(top - inner.top, inner.bottom - bottom),
          color: b.backgroundColor,
          size: b.width,
        })
      }
      if (a.content !== "none" && a.content !== "normal") {
        const left = r.left + parseFloat(a.left)
        const right = r.right - parseFloat(a.right)
        h.push({
          len: right - left,
          ends: Math.min(left - inner.left, inner.right - right),
          color: a.backgroundColor,
          size: a.height,
        })
      }
    }
    return { v, h }
  })

const statTiles = {
  slug: "stat-tiles",
  tests: {
    "UC-52-01 한 패널 4열 · 흰 바탕 surface · 바깥 선 press-border · 셀 사이 선 separator(W2 판정 5) · 값 --t 700 고정폭 · 단위 「건」":
      async (t) => {
        for (const [d, i] of DENS) {
          await t.open({ density: d })
          t.eq(await colsOf(t, "@four"), 4, `${d} 4열`)
          const ul = t.$("@four").locator("ul")
          t.eq(
            await ul.evaluate((e) => getComputedStyle(e).backgroundColor),
            await t.token("@four", "surface"),
            `${d} 바탕`
          )
          t.eq(
            await ul
              .locator("li")
              .first()
              .evaluate((e) => getComputedStyle(e).backgroundColor),
            await t.token("@four", "surface"),
            `${d} 셀 바탕`
          )
          t.eq(
            await ul.evaluate((e) => getComputedStyle(e).borderTopColor),
            await t.token("@four", "press-border"),
            `${d} 바깥 선`
          )
          const sep = await t.token("@four", "separator")
          const lines = await dividers(t, "@four")
          t.eq(
            [lines.v.length, lines.h.length],
            [3, 0],
            `${d} 셀 사이 세로선 셋(W2 D2 52)`
          )
          t.ok(
            lines.v.every((l) => l.color === sep && l.size === "1px"),
            `${d} 셀 사이 선 separator 1`
          )
          const v = t.$("@four").locator(".kui-stat-value").first()
          t.eq(
            await v.evaluate((e) => [
              getComputedStyle(e).fontSize,
              getComputedStyle(e).fontWeight,
              getComputedStyle(e).fontVariantNumeric,
            ]),
            [`${[20, 24, 28][i]}px`, "700", "tabular-nums"],
            `${d} 값`
          )
          t.eq(
            await t.$("@four").locator(".kui-stat-unit").first().innerText(),
            "건",
            `${d} 단위`
          )
        }
      },
    "UC-52-02 · 04 셀 전체가 링크 · Tab 셀마다 · 고리 안쪽(-4) · Enter": async (
      t
    ) => {
      await t.open()
      const links = t.$("@four").locator("a")
      t.eq(await links.count(), 4, "링크 넷")
      await links.first().focus()
      t.eq(
        await links
          .first()
          .evaluate((e) => [
            getComputedStyle(e).outlineWidth,
            getComputedStyle(e).outlineOffset,
          ]),
        ["2px", "-4px"],
        "안쪽 고리"
      )
      const [a, li] = await links
        .first()
        .evaluate((e) => [
          e.getBoundingClientRect().toJSON(),
          e.parentElement.getBoundingClientRect().toJSON(),
        ])
      t.near(a.width, li.width, 0.5, "셀 전체 너비")
      t.near(a.height, li.height, 0.5, "셀 전체 높이")
      await tab(t)
      t.eq(
        await t.page.evaluate(() =>
          document.activeElement.getAttribute("href")
        ),
        "/parts/stat-tiles?s=ready",
        "다음 필드"
      )
      await t.page.keyboard.press("Enter")
      await t.page.waitForURL(/s=ready/)
    },
    "UC-52-03 올림 바탕 hover · 크기 0 · 평소 바탕(surface)과 갈림": async (
      t
    ) => {
      await t.open()
      const a = t.$("@four").locator("a").first()
      const b = await a.boundingBox()
      await a.hover()
      await t.wait(150)
      t.eq(
        await a.evaluate((e) => getComputedStyle(e).backgroundColor),
        await t.token("@four", "hover"),
        "hover"
      )
      t.eq(await a.boundingBox(), b, "크기")
      t.ok(
        (await t.token("@four", "hover")) !==
          (await t.token("@four", "surface")),
        "surface와 갈림"
      )
    },
    "UC-52-05 · 06 이름 = 이름 + 값 + 단위 + 보조 글 + 비율 · 「전체의 18%」":
      async (t) => {
        await t.open()
        const a = await t.aria("@four")
        t.ok(/list "상태별 건수"/.test(a), "목록 이름")
        t.ok(/link "출고 준비 7건 오늘 2건 전체의 18%"/.test(a), a)
      },
    "UC-52-07 · 13 · D-10 전체 0은 비율 없음 · 넘으면 그대로 · 값 없음 「—」 · 0개":
      async (t) => {
        await t.open()
        const z = await t.$("@zero").innerText()
        t.ok(!/전체의|NaN/.test(z), "전체 0")
        const o = await t.$("@over").innerText()
        t.ok(/전체의 150%/.test(o), "넘는 값 그대로")
        const v = await t
          .$("@over")
          .locator(".kui-stat-value")
          .nth(1)
          .locator('[aria-hidden="true"]')
          .innerText()
        // 보이는 「—」 — 빈 값은 EmptyValue(숨긴 「값 없음」과 함께 · 결정 174 C6)
        t.eq(v.trim(), "—", "값 없음")
        t.eq(
          await t.$("@empty").evaluate((e) => e.children.length),
          0,
          "0개는 그리지 않음"
        )
      },
    "UC-52-08 · 10 일곱 셀 — 1200 · 900 4열 · 560 2열 · 559 1열 · 셀마다 선":
      async (t) => {
        await t.open()
        for (const [w, n] of [
          [1200, 4],
          [900, 4],
          [560, 2],
          [559, 1],
        ]) {
          t.eq(await colsOf(t, `@seven-${w}`), n, `${w}`)
          const m = await t
            .$(`@seven-${w}`)
            .locator("ul")
            .evaluate((e) => [
              getComputedStyle(e).rowGap,
              getComputedStyle(e).overflow,
            ])
          t.eq(m, ["1px", "hidden"], `${w} 틈 1 · 패널 자름`)
          // 셀 사이 선은 구분선(W2 D2 52) — 행의 첫 셀이 아니면 세로선, 첫 행이 아니면 가로선
          const l = await dividers(t, `@seven-${w}`)
          const rows = Math.ceil(7 / n)
          t.eq([l.v.length, l.h.length], [7 - rows, 7 - n], `${w} 선`)
        }
      },
    "UC-52-09 12자리 값 — 360 · 320 넘침 0": async (t) => {
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 800 })
        await t.open()
        t.eq(await t.overflow(), 0, `${w}`)
        const [v, li] = await t
          .$("@mixed")
          .locator(".kui-stat-value")
          .first()
          .evaluate((e) => [
            e.getBoundingClientRect().right,
            e.closest("li").getBoundingClientRect().right,
          ])
        t.ok(v <= li + 0.5, `${w} 셀 안`)
      }
    },
    "D-11 섞이면 링크 없는 셀은 같은 패널 안의 읽는 셀": async (t) => {
      await t.open()
      t.eq(await t.$("@mixed").locator("a").count(), 1, "링크 하나")
      t.eq(await t.$("@mixed").locator("ul").count(), 1, "한 패널")
      t.eq(await t.$("@mixed").locator("li").count(), 2, "두 셀")
    },
    "UC-52-11 읽는 variant — 흰 패널 · 사이 16 · 포커스 없음": async (t) => {
      await t.open()
      const p = t.$("@read").locator('[data-slot="stat-tile"]').first()
      t.eq(
        await p.evaluate((e) => getComputedStyle(e).backgroundColor),
        await t.token("@read", "surface"),
        "바탕"
      )
      t.eq(
        await p.evaluate((e) => getComputedStyle(e).borderTopColor),
        await t.token("@read", "separator"),
        "선"
      )
      t.eq(
        await t
          .$("@read")
          .locator("ul")
          .evaluate((e) => getComputedStyle(e).columnGap),
        "16px",
        "사이"
      )
      t.eq(
        await t.$("@read").locator("a, [tabindex]").count(),
        0,
        "포커스 자리 없음"
      )
    },
    "읽는 variant 열 — 링크 variant와 같은 1 → 560 2 → 900 4(부모 980에서 넷이 한 줄 · 외톨이 줄 없음)":
      async (t) => {
        await t.open()
        for (const [w, cols, rows] of [
          [980, 4, 1],
          [600, 2, 2],
          [400, 1, 4],
        ]) {
          t.eq(await colsOf(t, `@read4-${w}`), cols, `${w} 열`)
          const tops = await t
            .$(`@read4-${w}`)
            .locator("li")
            .evaluateAll((es) => [
              ...new Set(
                es.map((e) => Math.round(e.getBoundingClientRect().top))
              ),
            ])
          t.eq(tops.length, rows, `${w} 줄 수`)
        }
      },
    "불러오는 중(isLoading) — aria-busy · 읽는 글 하나 · 이름은 보이고 값만 스켈레톤 · 칸 높이 그대로 · 타일 없으면 skeletonTiles 4칸":
      async (t) => {
        await t.open()
        const st = await t.page.evaluate(() => {
          const one = (id) => {
            const root = document.querySelector(`[data-testid="${id}"]`)
            return {
              busy: root?.getAttribute("aria-busy"),
              status: [...root.querySelectorAll('[role="status"]')].map((e) =>
                e.textContent.trim()
              ),
              labels: [
                ...root.querySelectorAll(".kui-stat-label, .kui-badge"),
              ].map((e) => e.textContent.trim()),
              values: [...root.querySelectorAll(".kui-stat-value")].map(
                (e) => ({
                  text: e.textContent.trim(),
                  sk: !!e.querySelector('.kui-skeleton[aria-hidden="true"]'),
                })
              ),
              cells: root.querySelectorAll("li").length,
              heights: [...root.querySelectorAll("li")].map((e) =>
                Math.round(e.getBoundingClientRect().height)
              ),
            }
          }
          return {
            read: one("load-read"),
            link: one("load-link"),
            blank: one("load-blank"),
            loaded: one("read4-980"),
          }
        })
        for (const k of ["read", "link", "blank"]) {
          t.eq(st[k].busy, "true", `${k} aria-busy`)
          t.eq(st[k].status.length, 1, `${k} 읽는 글 하나`)
          t.ok(st[k].status[0].length > 0, `${k} 읽는 글 있음`)
          t.ok(
            st[k].values.every((v) => v.sk && v.text === ""),
            `${k} 값은 스켈레톤만`
          )
        }
        t.eq(
          st.read.labels,
          ["오늘 주문", "승인 대기", "배송 중", "완료"],
          "이름 보임"
        )
        t.eq(st.link.labels, ["결제 대기", "배송 중"], "링크 꼴 이름 보임")
        t.eq(st.blank.cells, 4, "타일 없으면 4칸")
        t.eq(st.read.heights, st.loaded.heights, "칸 높이 = 불러온 뒤 높이")
        t.eq(st.loaded.busy, null, "불러온 뒤 aria-busy 없음")
      },
    "UC-52-12 이름 배지에 글 · 아이콘 없음 · 무채 배지 바탕 lite": async (
      t
    ) => {
      await t.open()
      t.eq(
        await t.$("@seven-1200").locator(".kui-badge svg").count(),
        0,
        "아이콘 없음"
      )
      const n = t
        .$("@seven-1200")
        .locator('.kui-badge[data-tone="neutral"]')
        .first()
      t.eq(
        await n.evaluate((e) => getComputedStyle(e).backgroundColor),
        await t.token("@seven-1200", "lite"),
        "lite"
      )
    },
    // 셀 구분선은 구분선(CanvasText · W2 D2 52) — 점검 표가 이 이름을 가리킨다
    "UC-52-14 강제 색상 — 셀 구분선이 보임": forced(async (t) => {
      await t.open()
      const lines = await dividers(t, "@seven-1200")
      t.ok(lines.v.length === 5 && lines.h.length === 3, "선 수")
      const text = await t.page.evaluate(() => {
        const d = document.createElement("div")
        d.style.color = "CanvasText"
        document.body.append(d)
        const c = getComputedStyle(d).color
        d.remove()
        return c
      })
      t.ok(
        [...lines.v, ...lines.h].every((l) => l.color === text),
        "CanvasText"
      )
    }),
    "W2 D2 52 셀 사이는 구분선 — 양 끝이 패널 안 여백(--card-p)만큼 띄어 바깥 테두리와 닿지 않음 · 1 · 2 · 4열(일곱 셀) · 세 밀도":
      async (t) => {
        for (const [d] of DENS) {
          await t.open({ density: d })
          const p = SZ[d]["card-p"]
          for (const [id, cols, v, h] of [
            ["seven-1200", 4, 5, 3],
            ["seven-560", 2, 3, 5],
            ["seven-559", 1, 0, 6],
          ]) {
            t.eq(await colsOf(t, `@${id}`), cols, `${d} ${id} 열`)
            const l = await dividers(t, `@${id}`)
            t.eq(
              [l.v.length, l.h.length],
              [v, h],
              `${d} ${id} 세로 ${v} · 가로 ${h}(행의 첫 셀 · 첫 행은 없음)`
            )
            // 선의 끝은 바깥 테두리에서 --card-p 이상 떨어짐(닿지 않음) · 가장자리 셀의 선은 꼭 --card-p
            for (const [k, ls] of [
              ["세로", l.v],
              ["가로", l.h],
            ]) {
              if (!ls.length) continue
              t.ok(
                ls.every((x) => x.ends >= p - 0.6 && x.len > 0),
                `${d} ${id} ${k}선 끝 ↔ 바깥 테두리 ${ls.map((x) => x.ends)}`
              )
              t.near(
                Math.min(...ls.map((x) => x.ends)),
                p,
                0.6,
                `${d} ${id} ${k}선 가장자리 띄움`
              )
            }
          }
        }
      },
    // 글 값(결정 161 · 누락 기능 G8) — 판정 G8-1 · 2 · 5: 숫자 행 안 넷째 셀 · 숫자와 같은 --t 700 · 본문색 · 고정폭 숫자는 숫자에만
    "G8-1 · 2 · 5 글 값 셀 — 숫자 셋 + 등급 넷째 셀 · 숫자와 같은 --t 700 · 본문색 · 고정폭 숫자 끔 · 세 밀도":
      async (t) => {
        for (const [d, i] of DENS) {
          await t.open({ density: d })
          const cells = t.$("@text-read").locator('[data-slot="stat-tile"]')
          t.eq(await cells.count(), 4, `${d} 한 행 넷`)
          const look = (n) =>
            cells
              .nth(n)
              .locator(".kui-stat-value")
              .evaluate((e) => {
                const s = getComputedStyle(e)
                return {
                  size: s.fontSize,
                  lh: s.lineHeight,
                  weight: s.fontWeight,
                  color: s.color,
                  nums: s.fontVariantNumeric,
                  text: e.innerText.trim(),
                }
              })
          const [num, txt] = [await look(0), await look(3)]
          t.eq(txt.text, "플러스", `${d} 글 값 그대로`)
          t.eq(
            [txt.size, txt.lh, txt.weight],
            [num.size, num.lh, num.weight],
            `${d} 숫자와 같은 값 자리`
          )
          t.eq(txt.size, `${[20, 24, 28][i]}px`, `${d} --t`)
          t.eq(txt.color, num.color, `${d} 본문색`)
          t.eq(
            [num.nums, txt.nums],
            ["tabular-nums", "normal"],
            `${d} 고정폭 숫자는 숫자에만`
          )
          t.eq(
            await cells.nth(3).locator(".kui-stat-unit").count(),
            0,
            `${d} 글 값에 단위 없음`
          )
          // 넷째 셀이 숫자 셀과 같은 목록 안(숫자 행 밖 패널로 빼지 않음 — G8-5)
          t.eq(
            await t.$("@text-read").locator("ul > li").count(),
            4,
            `${d} 한 목록 넷`
          )
        }
      },
    "G8-4 글 값에 비율 · 단위 없음 · 숫자 셀은 비율 그대로 · 빈 글 「—」 · 읽는 이름 「연동 상태 정상」":
      async (t) => {
        await t.open()
        const a = await t.aria("@text-link")
        t.ok(/link "승인 대기 4건 전체의 40%"/.test(a), a)
        t.ok(/link "연동 상태 정상 5분 전 확인"/.test(a), a)
        t.ok(!/정상[^"]*전체의/.test(a), "글 값 칸에 몫 없음")
        const v = t.$("@text-link").locator(".kui-stat-value")
        t.eq(
          (await v.nth(2).locator('[aria-hidden="true"]').innerText()).trim(),
          "—",
          "빈 글"
        )
        t.eq(
          await t.$("@text-link").locator(".kui-stat-unit").count(),
          1,
          "단위는 숫자 셀 하나에만"
        )
        const r = (
          await t
            .$("@text-read")
            .locator('[data-slot="stat-tile"]')
            .nth(3)
            .textContent()
        ).replace(/\s+/g, " ")
        t.ok(/^등급 플러스 기한 없음/.test(r.trim()), r)
        t.ok(!/플러스\s*건/.test(r), "「플러스건」이 아님")
      },
    "G8-3 긴 글 값 — 320 · 240 셀 · 페이지 360 · 320에서 낱말 사이 줄바꿈 · 자르지 않음 · 넘침 0":
      async (t) => {
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 페이지 넘침`)
          for (const id of ["text-long-320", "text-long-240"]) {
            const m = await t
              .$(`@${id}`)
              .locator(".kui-stat-value")
              .evaluateAll((es) =>
                es.map((e) => {
                  const s = getComputedStyle(e)
                  const r = e.getBoundingClientRect()
                  return {
                    text: e.innerText.trim(),
                    lines: Math.round(r.height / parseFloat(s.lineHeight)),
                    inside:
                      r.right <=
                      e.closest("li").getBoundingClientRect().right + 0.5,
                    fits: e.scrollWidth <= e.clientWidth + 0.5,
                    clamp: s.getPropertyValue("-webkit-line-clamp"),
                    ellipsis: s.textOverflow,
                    keep: s.wordBreak,
                  }
                })
              )
            t.eq(
              m[0].text,
              "플러스 등급 · 기한 없음 · 제한 단위까지 신청 가능",
              `${w} ${id} 글 그대로(자르지 않음)`
            )
            t.ok(m[0].lines >= 2, `${w} ${id} 줄바꿈 ${m[0].lines}줄`)
            t.ok(
              m.every((x) => x.inside && x.fits),
              `${w} ${id} 셀 안 · 넘침 0`
            )
            t.ok(
              m.every(
                (x) =>
                  x.clamp === "none" &&
                  x.ellipsis !== "ellipsis" &&
                  x.keep === "keep-all"
              ),
              `${w} ${id} 말줄임 없음 · 낱말 사이 줄바꿈`
            )
          }
        }
      },
  },
}

export default [linkCard, statTiles]
