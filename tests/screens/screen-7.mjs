// 화면7 대시보드 + 어드민 셸(템플릿 공통) — 명세 70 화면7 · 템플릿 공통 · UC-화면7-01-12 · UC-템플릿공통 · 05 「이동 · 글」 80(NavLocation)
import { pressWhilePending } from "../behavior-lib.mjs"
import { headerH, setLook } from "../lib.mjs"
import {
  addressCheck,
  atParent,
  begin,
  columnsOf,
  destinationCheck,
  hydrated,
  stateTests,
  until,
} from "./_lib.mjs"

const TILES = '[data-slot="stat-tiles"]'

export default {
  slug: "screen-7",
  path: "/screens/admin",
  tests: {
    ...stateTests(),
    "UC-화면7-01 타일 — 부모 559 · 560 · 899 · 900에서 1 · 2 · 2 · 4열(한 패널을 선으로 나눔)":
      async (t) => {
        await begin(t)
        await t.open()
        const cells = `${TILES} .kui-stat-cell`
        for (const [w, n] of [
          [559, 1],
          [560, 2],
          [899, 2],
          [900, 4],
        ]) {
          await atParent(t, TILES, w)
          t.eq(await columnsOf(t, cells), n, `부모 ${w}`)
        }
      },
    "UC-화면7-02 매출 영역 부모 639 · 640 → 1 · 2열, 차트 + 할 일 부모 799 · 800 → 한 열 · 1fr + 320":
      async (t) => {
        await begin(t)
        await t.open()
        // 매출 두 열은 배치 컴포넌트 Columns(결정 161 ④ — 직접 만든 그리드를 제거): 접힘 임계값은 Columns 컨테이너(columns — 컨테이너 kui) 너비
        const sale = '[data-testid="sales"] .kui-columns'
        for (const [w, n] of [
          [639, 1],
          [640, 2],
        ]) {
          await atParent(t, '[data-testid="sales"] [data-slot="columns"]', w)
          t.eq(await columnsOf(t, `${sale} > section`), n, `매출 부모 ${w}`)
        }
        for (const [w, two] of [
          [799, false],
          [800, true],
        ]) {
          await atParent(t, '[data-slot="split"]', w)
          const [a, b] = await t.page
            .locator('[data-slot="split"] .kui-split-cell')
            .evaluateAll((els) => els.map((e) => e.getBoundingClientRect()))
          if (two) {
            t.near(b.width, 320, 1, "사이드 영역 320")
            t.near(a.top, b.top, 1, "위 맞춤")
          } else t.ok(b.top > a.bottom - 1, `${w} 한 열 — 할 일이 차트 밑`)
        }
      },
    "UC-화면7-03 할 일 0 — 타일 위 성공 줄(role=status)": async (t) => {
      await begin(t)
      await t.open({ state: "empty" })
      const ok = t.page.locator('[role="status"]', {
        hasText: "오늘 할 일을 모두 마쳤습니다",
      })
      t.eq(await ok.count(), 1, "성공 줄")
      const [s, tiles] = [
        await ok.boundingBox(),
        await t.$(TILES).boundingBox(),
      ]
      t.ok(s.y < tiles.y, "타일 위")
    },
    "UC-화면7-04 로딩 — 스켈레톤(읽는 글 하나)": async (t) => {
      await begin(t)
      await t.open({ state: "loading" })
      t.ok(
        (await t.page.locator('[data-slot="skeleton"]').count()) >= 3,
        "뼈대"
      )
      t.ok(
        (await t.$("@loading").textContent()).includes(
          "대시보드를 불러오는 중입니다"
        ),
        "읽는 글"
      )
    },
    "UC-화면7-05 성공 — 할 일 헤더 → 타일 → 매출 → 차트 + 할 일 · 막대는 강조색":
      async (t) => {
        await begin(t)
        await t.open()
        const y = async (s) => (await t.$(s).boundingBox()).y
        const head = await y('[data-slot="section-head"]')
        const tiles = await y(TILES)
        const sales = await y('[data-testid="sales"]')
        const chart = await y('[data-testid="chart"]')
        t.ok(head < tiles && tiles < sales && sales < chart, "차례")
        const fill = await t
          .$('[data-slot="bars"] path[fill]')
          .getAttribute("fill")
        t.ok(/accent/.test(fill), `막대 색 ${fill}`)
        t.ok(
          (await t.$('[data-slot="section-head"]').textContent()).includes(
            "남은 일 13건"
          ),
          "남은 수(승인 대기 5 + 출고 준비 5 + 문의 3)"
        )
      },
    "UC-화면7-06 차트만 실패(거절 상태) — 그 패널 안에 오류 · 다른 패널은 보임":
      async (t) => {
        await begin(t)
        await t.open({ state: "reject" })
        t.eq(
          await t.page
            .locator('[data-testid="chart"] [data-slot="error-state"]')
            .count(),
          1,
          "차트 패널 안 오류"
        )
        t.ok(await t.$('[data-testid="sales"]').isVisible(), "매출 패널")
        t.ok(await t.$('[data-testid="todo"]').isVisible(), "할 일 패널")
        t.eq(
          await t.page
            .locator('[role="alert"]')
            .filter({ hasText: "일부 패널을" })
            .count(),
          1,
          "알림 한 번"
        )
      },
    "UC-화면7-08 많음 · 긴 문자열 320 — 숫자 tabular-nums · 넘침 0": async (
      t
    ) => {
      await begin(t)
      await t.page.setViewportSize({ width: 320, height: 800 })
      for (const s of ["many", "long"]) {
        await t.open({ state: s })
        t.eq(await t.overflow(), 0, `${s} 넘침`)
        t.eq(
          await t.css(".kui-stat-value", "font-variant-numeric"),
          "tabular-nums",
          "숫자 너비"
        )
      }
    },
    "UC-화면7-09 타일 · 할 일 항목을 Tab으로 보이는 차례대로 · Enter로 그 목록":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, `${TILES} a`)
        const links = await t.page
          .locator(`${TILES} a, [data-testid="todo"] a`)
          .evaluateAll((a) => a.map((x) => x.getAttribute("href")))
        await t.$(`${TILES} a`).focus()
        const seen = [
          await t.page.evaluate(() =>
            document.activeElement.getAttribute("href")
          ),
        ]
        // 웹킷은 기본 설정에서 Tab이 링크에 서지 않는다(Option+Tab) — 웹킷은 그 키로 검사한다
        const tab = t.engine === "webkit" ? "Alt+Tab" : "Tab"
        for (let i = 1; i < links.length; i++) {
          await t.page.keyboard.press(tab)
          // 차트의 포커스 위치를 건너뛴다(차트는 99와 같이 포커스 없음 — 있으면 다음)
          let h = await t.page.evaluate(() =>
            document.activeElement.getAttribute("href")
          )
          for (let k = 0; !h && k < 10; k++) {
            await t.page.keyboard.press(tab)
            h = await t.page.evaluate(() =>
              document.activeElement.getAttribute("href")
            )
          }
          seen.push(h)
        }
        t.eq(seen, links, "Tab 차례")
        await t.$(`${TILES} a`).focus()
        await t.page.keyboard.press("Enter")
        await t.page.waitForURL(/\/screens\/admin\/orders$/)
      },
    "UC-화면7-11 다시 시도를 두 번 — 받기 한 번 · 한 바퀴": async (t) => {
      await begin(t)
      await t.open({ state: "reject" })
      const btn = t.page.locator('[data-testid="chart"] button', {
        hasText: "다시 시도",
      })
      await hydrated(t, '[data-testid="chart"] button')
      // 두 번째 클릭은 첫 받기를 붙잡아 둔 동안 — 실제 시간에 맡기면 부하에서 첫 받기가 끝난 뒤에 온다(pressWhilePending)
      t.eq(await pressWhilePending(t, btn), 1, "받기 한 번")
    },
    "UC-화면7-12 시계를 자정 앞뒤로 — 그림이 같다(템플릿은 시계를 읽지 않음)":
      async (t) => {
        await begin(t)
        const text = async (iso) => {
          await t.page.clock.setFixedTime(new Date(iso))
          await t.open()
          return t.page.locator("main").innerText()
        }
        const a = await text("2026-11-27T23:59:58+09:00")
        const b = await text("2026-11-28T00:00:02+09:00")
        t.eq(a, b, "같은 글")
      },
    "템플릿공통-02 두 열 799 · 800 — 어드민은 사이드바 256을 뺀 부모로 잰다":
      async (t) => {
        await begin(t)
        await t.open()
        const vw = await atParent(t, '[data-slot="split"]', 800)
        const side = await t.$('[data-slot="side-nav"]').boundingBox()
        t.near(side.width, 256, 1, "사이드바 256")
        t.ok(vw >= 800 + 256, `화면 ${vw}에서 두 열`)
      },
    "템플릿공통-05 · 12 랜드마크 — main#main 하나 · h1 하나 · 패널 이름이 서로 다름 · 상단 바 레이어 40 · 높이 헤더와 같은 식(촘촘)":
      async (t) => {
        await begin(t)
        await t.open()
        t.eq(
          await t.page.locator("main#main[tabindex='-1']").count(),
          1,
          "main"
        )
        t.eq(await t.page.locator("h1").count(), 1, "h1")
        const names = await t.page.evaluate(() =>
          [
            ...document.querySelectorAll(
              "main section[aria-labelledby], main section[aria-label]"
            ),
          ].map(
            (s) =>
              s.getAttribute("aria-label") ??
              s
                .getAttribute("aria-labelledby")
                .split(" ")
                .map((id) => document.getElementById(id)?.textContent?.trim())
                .join(" ")
          )
        )
        t.eq(
          new Set(names).size,
          names.length,
          `패널 이름 ${names.join(" · ")}`
        )
        const bar = '[data-slot="top-bar"]'
        t.eq(await t.css(bar, "z-index"), "40", "레이어")
        t.eq(await t.css(bar, "height"), `${headerH()}px`, "높이")
        await setLook(t.page, { density: "regular" })
        t.eq(await t.css(bar, "height"), "68px", "보통")
        await setLook(t.page, { density: "roomy" })
        t.eq(await t.css(bar, "height"), "80px", "넉넉")
      },
    "템플릿공통-09 인쇄 — 사이드바 · 상단 바가 사라지고 본문이 남음": async (
      t
    ) => {
      await begin(t)
      await t.open()
      await t.page.emulateMedia({ media: "print" })
      t.eq(await t.css('[data-slot="side-nav"]', "display"), "none", "사이드바")
      t.eq(await t.css('[data-slot="top-bar"]', "display"), "none", "상단 바")
      t.ok(await t.$("h1").isVisible(), "본문")
    },
    "05 80 NextNavLocation — 화면을 옮기면 사이드바의 지금 위치가 따라감(새로 읽지 않음)":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, '[data-slot="side-nav"] a')
        const nav = t.page.locator('[data-slot="side-nav"]')
        t.eq(
          await nav.locator('[aria-current="page"]').textContent(),
          "대시보드",
          "처음"
        )
        await t.page.evaluate(() => (window.__same = 1))
        await nav.getByRole("link", { name: "보고" }).click()
        await t.page.waitForURL(/\/reports$/)
        await until(
          t,
          () =>
            document.querySelector(
              '[data-slot="side-nav"] [aria-current="page"]'
            )?.textContent === "보고"
        )
        t.eq(
          await t.page.evaluate(() => window.__same),
          1,
          "같은 문서(Next 이동)"
        )
      },
    "W2 판정 7 · 11 · 3-2 — 사이드바 로고 행 60(상단 바와 같음) · 고리 24 + 14/20 600 · 접으면 고리만 · 접힌 채 하위 패널로 다른 화면 이동":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, '[data-slot="side-nav"] a')
        const side = '[data-slot="side-nav"]'
        const m = await t.$(side).evaluate((s) => {
          const r = (e) => e.getBoundingClientRect().toJSON()
          const b = s.querySelector(".kui-side-brand")
          const ring = b.querySelector('[data-slot="demo-logo"]')
          const name = b.querySelector('[data-slot="demo-brand"]')
          const cs = getComputedStyle(name)
          return [
            r(b).height,
            [r(ring).width, r(ring).height],
            [cs.fontSize, cs.lineHeight, cs.fontWeight],
            r(name).left - r(ring).right,
          ]
        })
        t.eq(m.slice(0, 3), [60, [24, 24], ["14px", "20px", "600"]], "로고 행")
        t.near(m[3], 12, 0.5, "고리↔글 12")
        await t.page
          .locator('[data-slot="side-nav-rail-toggle"] button')
          .click()
        await t.page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="side-nav"]')
              .getBoundingClientRect().width === 56
        )
        t.eq(
          await t
            .$(`${side} [data-slot="demo-brand"]`)
            .evaluate((e) => e.closest(".kui-sr-only") !== null),
          true,
          "접으면 이름은 숨은 글"
        )
        const group = t.page
          .locator(side)
          .getByRole("button", { name: "신청서", exact: true })
        await group.hover()
        const link = t.page
          .locator(`${side} [data-slot="side-nav-fly"]`)
          .getByRole("link", { name: "문서 검토", exact: true })
        await link.waitFor()
        await t.page.evaluate(() => (window.__same = 1))
        await link.click()
        await t.page.waitForURL(/\/screens\/admin\/review\/1$/)
        await until(
          t,
          () =>
            document.querySelector(
              '[data-slot="side-nav"] [data-slot="side-nav-fly-trigger"][aria-current="true"]'
            )?.textContent === "신청서"
        )
        t.ok(
          await t.$(side).evaluate((e) => e.hasAttribute("data-rail")),
          "접힌 채"
        )
        t.eq((await t.box(side)).width, 56, "56 그대로(W2 판정 3-2)")
        t.eq(
          await t.page.evaluate(() => window.__same),
          1,
          "같은 문서(Next 이동)"
        )
      },
    "주소 대조(실행) — 링크가 모두 열림": (t) => addressCheck(t),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) => destinationCheck(t),
  },
}
