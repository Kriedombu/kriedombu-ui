// 94 SplitPane — 명세 40의 94 · 05 40-14 · 40-28-30의 시험 줄과 유즈케이스
const forced = (f) => Object.assign(f, { context: { forcedColors: "active" } })
const bar = (id) => `[data-testid="${id}"] [role="separator"]`
const w = (t, s) => t.$(s).evaluate((e) => e.getBoundingClientRect().width)
const avail = (t, id) => t.$(`@${id}`).evaluate((e) => e.clientWidth - 8)
const now = (t, id) => t.$(bar(id)).getAttribute("aria-valuenow")

export default [
  {
    slug: "split-pane",
    tests: {
      "UC-94-07 처음 반반 · 끌어 왼쪽 끝까지 — 320에서 멈춤 · 글 고르기 막음 · 놓으면 앱에 알림 · 문서 틀 위로 지나도 끌림":
        async (t) => {
          await t.open()
          const A = await avail(t, "wide")
          t.near(await w(t, "#wide-doc"), A / 2, 1, "처음 반반")
          const b = await t.rect(bar("wide"))
          const y = b.y + 200
          await t.page.mouse.move(b.x + 4, y)
          await t.page.mouse.down()
          // 오른쪽 문서 틀(iframe) 위로 지난다
          const frame = await t.rect('[data-testid="wide"] iframe')
          await t.page.mouse.move(b.x + 120, y, { steps: 4 })
          await t.page.mouse.move(frame.x + 20, y, { steps: 8 })
          t.eq(
            await t
              .$("@wide")
              .evaluate((e) => [
                e.hasAttribute("data-dragging"),
                getComputedStyle(e).userSelect,
                getComputedStyle(e.querySelector(".kui-split-pane-cell"))
                  .pointerEvents,
              ]),
            [true, "none", "none"],
            "끄는 중"
          )
          await t.page.mouse.move(0, y, { steps: 8 })
          await t.page.mouse.up()
          t.near(await w(t, "#wide-doc"), 320, 1, "최소 320")
          t.eq(await t.$("@wide").getAttribute("data-dragging"), null, "놓음")
          t.near(
            Number(await t.$("@saved").textContent()),
            320 / A,
            0.002,
            "onRatioChange"
          )
        },
      "UC-94-08 키보드 — ← 5% · → 5% · Home · End · Enter 반반 ↔ 앞 폭 · 고리":
        async (t) => {
          await t.open()
          // 막대 뒤의 첫 단추에서 Shift+Tab — 키보드로 막대에 선다
          await t.page
            .locator('[data-testid="wide"] .kui-split-pane-tools button')
            .first()
            .focus()
          await t.page.keyboard.press(
            t.engine === "webkit" ? "Shift+Alt+Tab" : "Shift+Tab"
          )
          t.eq(
            await t
              .$(bar("wide"))
              .evaluate((e) => [
                document.activeElement === e,
                getComputedStyle(e).outlineWidth,
              ]),
            [true, "2px"],
            "막대에 초점 · 고리"
          )
          await t.page.keyboard.press("ArrowLeft")
          t.eq(await now(t, "wide"), "45", "← 5%")
          await t.page.keyboard.press("ArrowRight")
          await t.page.keyboard.press("ArrowRight")
          t.eq(await now(t, "wide"), "55", "→ 두 번 10%")
          await t.page.keyboard.press("Home")
          t.near(await w(t, "#wide-doc"), 320, 1, "Home 가장 좁게")
          t.eq(
            await now(t, "wide"),
            await t.$(bar("wide")).getAttribute("aria-valuemin"),
            "Home = min"
          )
          await t.page.keyboard.press("ArrowLeft")
          t.near(await w(t, "#wide-doc"), 320, 1, "320에서 멈춤")
          await t.page.keyboard.press("End")
          t.near(
            await w(t, "#wide-panel"),
            320 - 0,
            1.5,
            "End 가장 넓게(오른쪽 320)"
          )
          await t.page.keyboard.press("Enter")
          t.eq(await now(t, "wide"), "50", "Enter 반반")
          await t.page.keyboard.press("Enter")
          t.eq(
            await now(t, "wide"),
            await t.$(bar("wide")).getAttribute("aria-valuemax"),
            "Enter 앞 폭"
          )
        },
      "UC-94-09 role separator · 이름 · 값 · aria-controls 두 칸": async (
        t
      ) => {
        await t.open()
        const m = await t.$(bar("wide")).evaluate((e) => ({
          orient: e.getAttribute("aria-orientation"),
          now: e.getAttribute("aria-valuenow"),
          min: Number(e.getAttribute("aria-valuemin")),
          max: Number(e.getAttribute("aria-valuemax")),
          controls: e
            .getAttribute("aria-controls")
            .split(" ")
            .map((id) => document.getElementById(id)?.dataset.pane),
        }))
        t.eq(
          [m.orient, m.now, m.controls],
          ["vertical", "50", ["start", "end"]],
          "값 · 칸"
        )
        t.ok(m.min > 0 && m.min < 50 && m.max > 50 && m.max < 100, "범위")
        t.ok(
          /separator "칸 너비 조절"/.test(
            await t.page.locator(bar("wide")).ariaSnapshot()
          ),
          "이름"
        )
        t.ok(
          /separator "목록과 상세 너비 조절"/.test(
            await t.page.locator(bar("controlled")).ariaSnapshot()
          ),
          "앱 이름"
        )
      },
      "UC-94-10 끌기를 대신하는 단추 셋 — 막대 위쪽 가운데 · 왼쪽 넓게 = 오른쪽 320 · 반반 · 오른쪽 넓게":
        async (t) => {
          await t.open()
          const b = await t.rect(bar("wide"))
          const tools = await t.rect(
            '[data-testid="wide"] .kui-split-pane-tools'
          )
          t.near(tools.x + tools.w / 2, b.x + b.w / 2, 1, "가운데")
          t.near(tools.y, b.y + 8, 1, "위쪽")
          const btn = (n) =>
            t.page
              .locator('[data-testid="wide"]')
              .getByRole("button", { name: n })
          await btn("왼쪽 넓게").click()
          t.near(await w(t, "#wide-panel"), 320, 1.5, "오른쪽 칸 320")
          await btn("반반").click()
          t.eq(await now(t, "wide"), "50", "반반")
          await btn("오른쪽 넓게").click()
          t.near(await w(t, "#wide-doc"), 320, 1, "왼쪽 칸 320")
          t.ok(Number(await t.$("@saved").textContent()) < 0.3, "앱에 알림")
        },
      "UC-94-11 · 05 60·70-30 부모 768 → 767 — 위아래로 · 막대 없음 · 같은 폭 이동 단추 줄 · float-h · 적던 글과 초점 그대로":
        async (t) => {
          await t.open()
          t.eq(
            await t
              .$(bar("narrow"))
              .evaluate((e) => getComputedStyle(e).display),
            "grid",
            "768 막대"
          )
          const memo = t.page.locator('[data-testid="n-panel-memo"] input')
          await memo.fill("적던 글")
          await t.$("@toggle-narrow").click()
          await t.page.waitForFunction(
            () =>
              getComputedStyle(
                document.querySelector(
                  '[data-testid="narrow"] .kui-split-pane-jump'
                )
              ).display === "grid"
          )
          t.eq(
            await t
              .$(bar("narrow"))
              .evaluate((e) => getComputedStyle(e).display),
            "none",
            "767 막대 없음"
          )
          const doc = await t.rect("#n-doc")
          const panel = await t.rect("#n-panel")
          t.ok(panel.y >= doc.bottom - 0.5, "위아래로 이어짐")
          t.eq(await memo.inputValue(), "적던 글", "적던 글 그대로")
          const jump = t.page.locator(
            '[data-testid="narrow"] .kui-split-pane-jump'
          )
          const jb = await jump.boundingBox()
          t.near(jb.y + jb.height, 900, 1, "아래에 붙음")
          t.eq(
            await jump.evaluate((e) => [e.tagName, e.getAttribute("role")]),
            ["NAV", null],
            "nav(70 2A)"
          )
          t.eq(
            await jump
              .locator("a")
              .evaluateAll((x) => x.map((e) => e.getAttribute("href"))),
            ["#n-doc", "#n-panel"],
            "앵커 링크"
          )
          t.eq(await jump.locator("button").count(), 0, "단추 아님")
          const bs = await jump
            .locator("a")
            .evaluateAll((x) => x.map((e) => e.getBoundingClientRect().width))
          t.eq(bs.length, 2, "구역 둘")
          t.near(bs[0], bs[1], 0.5, "같은 폭")
          await t.page.waitForFunction(
            (h) =>
              getComputedStyle(document.documentElement)
                .getPropertyValue("--kui-float-h")
                .trim() === `${h}px`,
            Math.round(jb.height)
          )
          const len = await t.page.evaluate(() => history.length)
          await jump.getByRole("link", { name: "검토" }).click()
          await t.wait(150)
          const p = await t.rect("#n-panel")
          t.ok(p.y >= -0.5 && p.y < 900 - jb.height, "검토 구역이 보임")
          t.eq(
            await t.page.evaluate(() => document.activeElement.id),
            "n-panel",
            "검토 구역에 초점"
          )
          t.eq(
            await t.page.evaluate(() => [history.length, location.hash]),
            [len, ""],
            "기록 · 주소 그대로"
          )
          await t.$("@toggle-narrow").click()
          await t.page.waitForFunction(
            () =>
              getComputedStyle(document.documentElement)
                .getPropertyValue("--kui-float-h")
                .trim() === "0px"
          )
          t.eq(await memo.inputValue(), "적던 글", "다시 넓어져도 글 그대로")
        },
      "UC-94-12 앱이 기억한 폭(defaultRatio) — 없으면 반반": async (t) => {
        await t.open({ ratio: "0.3" })
        const A = await avail(t, "wide")
        t.near(await w(t, "#wide-doc"), Math.max(320, 0.3 * A), 1, "기억한 폭")
        await t.open()
        t.near(await w(t, "#wide-doc"), A / 2, 1, "반반")
      },
      "UC-94-13 칸마다 따로 스크롤 · 긴 글이 막대 위로 나오지 않음": async (
        t
      ) => {
        await t.open()
        const cells = t.page.locator(
          '[data-testid="wide"] .kui-split-pane-cell'
        )
        t.ok(
          await cells.first().evaluate((e) => e.scrollHeight > e.clientHeight),
          "문서 칸은 넘침"
        )
        await cells.first().evaluate((e) => (e.scrollTop = 200))
        t.eq(
          await cells.last().evaluate((e) => e.scrollTop),
          0,
          "다른 칸은 그대로"
        )
        // 따로 스크롤하는 칸은 글쇠로 닿는다(넘칠 때만) · 이름은 구역 이동 단추의 글
        t.eq(await cells.first().getAttribute("tabindex"), "0", "넘친 칸 Tab")
        t.eq(await cells.last().getAttribute("tabindex"), null, "안 넘친 칸")
        t.ok(
          /region "문서"/.test(
            await t.page
              .locator('[data-testid="narrow"] [data-pane="start"]')
              .ariaSnapshot()
          ),
          "구역 이름"
        )
        const b = await t.rect(bar("wide"))
        const right = await cells
          .first()
          .evaluate((e) => e.getBoundingClientRect().right)
        t.ok(right <= b.x + 0.5, "막대 왼쪽에서 끝남")
        t.eq(await t.overflow(), 0, "넘침 0")
      },
      "조절됨(ratio) — 최소 320으로 자르고 · 앱이 바꾸지 않으면 그대로": async (
        t
      ) => {
        await t.open()
        const A = await avail(t, "controlled")
        const left = await t
          .$("@controlled")
          .locator(".kui-split-pane-cell")
          .first()
          .evaluate((e) => e.getBoundingClientRect().width)
        t.near(left, Math.max(320, 0.3 * A), 1, "0.3 또는 320")
        const before = await now(t, "controlled")
        await t.$(bar("controlled")).focus()
        await t.page.keyboard.press("ArrowRight")
        t.eq(await now(t, "controlled"), before, "그대로")
      },
      "UC-94-14 막대 선 border · 올림 hover · 눌리는 자리 24 — 라이트 · 다크":
        async (t) => {
          for (const mode of ["light", "dark"]) {
            await t.open({ mode })
            t.eq(
              await t.css(bar("wide"), "border-left-color"),
              await t.token(bar("wide"), "border"),
              `${mode} 선`
            )
            const b = await t.rect(bar("wide"))
            await t.page.mouse.move(b.x + 4, b.y + 300)
            await t.wait(100)
            t.eq(
              await t.css(bar("wide"), "background-color"),
              await t.token(bar("wide"), "hover"),
              `${mode} 올림`
            )
            const hit = await t.page.evaluate(
              ([x, y]) =>
                [x - 6, x + 14].every(
                  (px) =>
                    document.elementFromPoint(px, y)?.getAttribute("role") ===
                    "separator"
                ),
              [b.x, b.y + 300]
            )
            t.ok(hit, `${mode} 양옆 8까지 눌림(24)`)
            const g = await t
              .$(bar("wide"))
              .locator(".kui-split-pane-grip")
              .boundingBox()
            t.eq([g.width, g.height], [2, 24], `${mode} 손잡이 2 × 24`)
          }
        },
      "UC-94-14 강제 색 — 막대와 손잡이가 보임": forced(async (t) => {
        await t.open()
        t.eq(await t.css(bar("wide"), "border-left-style"), "solid", "선")
        t.ok(
          (await t
            .$(bar("wide"))
            .locator(".kui-split-pane-grip")
            .evaluate((e) => getComputedStyle(e).backgroundColor)) !==
            (await t.css(bar("wide"), "background-color")),
          "손잡이"
        )
      }),
    },
  },
]
