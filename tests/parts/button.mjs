// 1 Button · 2 ButtonLink · 12 BusyMark — 명세 10의 테스트 케이스
import { WAIT_MS, busyBeside } from "../lib.mjs"

const VARIANTS = ["primary", "secondary", "outline", "ghost", "danger", "text"]
const BG = {
  primary: "action",
  secondary: "default",
  outline: "surface",
  danger: "danger-fill",
}
const HOVER = {
  primary: "action-hover",
  outline: "hover",
  ghost: "hover",
  danger: "danger-fill-hover",
}
const FG = {
  primary: "action-foreground",
  secondary: "foreground",
  outline: "foreground",
  ghost: "foreground",
  danger: "danger-fill-foreground",
  text: "foreground",
}

export default [
  {
    slug: "button",
    tests: {
      "밀도마다 높이 · 글 · 여백(토큰)": async (t) => {
        for (const [d, h, fs, px, sm, xs] of [
          ["compact", 32, "14px", "12px", 28, 28],
          ["regular", 40, "16px", "16px", 32, 32],
          ["roomy", 48, "18px", "24px", 40, 40],
        ]) {
          await t.open({ density: d })
          t.eq((await t.rect("@md")).h, h, `${d} 높이`)
          t.eq((await t.rect("@sm")).h, sm, `${d} sm`)
          t.eq((await t.rect("@xs")).h, xs, `${d} xs`)
          t.eq(await t.css("@md", "font-size"), fs, `${d} 글`)
          t.eq(await t.css("@md", "padding-left"), px, `${d} 좌우`)
        }
      },
      "변형의 바탕 · 글 · 선이 역할 색": async (t) => {
        for (const mode of ["light", "dark"]) {
          await t.open({ theme: "web", mode })
          for (const v of VARIANTS) {
            if (BG[v])
              t.eq(
                await t.css(`@v-${v}`, "background-color"),
                await t.token(`@v-${v}`, BG[v]),
                `${mode} ${v} 바탕`
              )
            t.eq(
              await t.css(`@v-${v}`, "color"),
              await t.token(`@v-${v}`, FG[v]),
              `${mode} ${v} 글`
            )
          }
          t.eq(
            await t.css("@v-outline", "border-top-color"),
            await t.token("@v-outline", "control-line"),
            `${mode} 선`
          )
        }
      },
      "올림 색 · 올려도 누르고 있어도 크기 같음": async (t) => {
        await t.open({ theme: "web" })
        for (const v of VARIANTS) {
          const a = await t.rect(`@v-${v}`)
          await t.$(`@v-${v}`).hover()
          await t.wait(200)
          if (HOVER[v])
            t.eq(
              await t.css(`@v-${v}`, "background-color"),
              await t.token(`@v-${v}`, HOVER[v]),
              `${v} 올림`
            )
          t.eq(await t.size(`@v-${v}`), t.sizeOf(a), `${v} 올림 크기`)
          await t.page.mouse.down()
          await t.wait(120)
          t.eq(await t.size(`@v-${v}`), t.sizeOf(a), `${v} 누름 크기`)
          await t.page.mouse.up()
        }
      },
      "처리 중 — 너비 그대로 · 다시 눌러도 한 번 · 흐리지 않음 · 이름에 글과 처리 중":
        async (t) => {
          // 데모의 처리 중 1.5초(setTimeout) — 쥔 시계로. 실제 시간이면 부하에서 다시 클릭이 처리 중이 끝난 뒤에 와 수가 늘었다(SLOWMO=1500 옛 패턴 「3 ≠ 1」)
          await t.openHeld()
          const a = await t.rect("@pend")
          await t.$("@pend").click()
          await t.page.waitForSelector('[data-testid="pend"][data-pending]')
          await t.$("@pend").click({ force: true })
          await t.$("@pend").click({ force: true })
          t.eq(await t.$("@pend-count").textContent(), "1", "누른 수")
          t.eq(await t.rect("@pend"), a, "처리 중 상자")
          t.eq(await t.css("@pend", "opacity"), "1", "흐림")
          t.eq(
            await t.$("@pend").getAttribute("aria-disabled"),
            "true",
            "aria-disabled"
          )
          t.ok(/변경 사항 저장/.test(await t.aria("@pend")), "이름에 글이 남음")
          // 처리 중 말은 기본 「처리 중」 — 버튼 글 「저장」을 되풀이하지 않음(결정 174 C4)
          t.ok(
            /변경 사항 저장 처리 중/.test(await t.aria("@pend")),
            "읽는 글 「변경 사항 저장 처리 중」"
          )
          await t.tick(1500)
          await t.page.waitForSelector(
            '[data-testid="pend"]:not([data-pending])',
            { timeout: WAIT_MS }
          )
          t.eq(await t.rect("@pend"), a, "끝난 뒤 상자")
        },
      "처리 중 글 — 스피너가 글 앞에 나란히 · 겹침 0 · 세로 가운데(세 밀도 · W2 D2 1)":
        async (t) => {
          for (const d of ["compact", "regular", "roomy"]) {
            await t.open({ density: d })
            await busyBeside(t, "@pend-label", d)
          }
        },
      "처리 중 글 — spinnerPlacement end면 스피너가 글 뒤 · 겹침 0 · 너비 = start(세 밀도 · W2 D2 1)":
        async (t) => {
          for (const d of ["compact", "regular", "roomy"]) {
            await t.open({ density: d })
            await busyBeside(t, "@pend-label-end", `${d} end`, "end")
            // 글자 너비의 소수 끝자리(파이어폭스 1/60000)만 다를 수 있다
            t.near(
              (await t.rect("@pend-label-end")).w,
              (await t.rect("@pend-label")).w,
              0.01,
              `${d} 너비 = start`
            )
            t.eq(
              await t.aria("@pend-label-end"),
              await t.aria("@pend-label"),
              `${d} 읽는 것 = start`
            )
          }
        },
      "처리 중인 폼 — Enter로도 두 번째 제출 0": async (t) => {
        // 데모의 처리 중 1.5초(setTimeout) — 쥔 시계로. 실제 시간이면 부하에서 다시 누른 Enter가 처리 중이 끝난 뒤에 와 다시 제출됐다(SLOWMO=1500 옛 패턴)
        await t.openHeld()
        const input = t.page.locator('[data-testid="pend-form"] input')
        await input.focus()
        await t.page.keyboard.press("Enter")
        await t.page.waitForSelector(
          '[data-testid="pend-form"] button[data-pending]',
          { timeout: WAIT_MS }
        )
        await t.page.keyboard.press("Enter")
        await t.page.keyboard.press("Enter")
        t.eq(await t.$("@submits").textContent(), "1", "제출 수")
      },
      "글이 바뀌어도 너비 그대로": async (t) => {
        await t.open()
        const a = await t.rect("@stable")
        await t.$("@stable").click()
        t.eq((await t.rect("@stable")).w, a.w, "너비")
        t.ok(/담았습니다/.test(await t.$("@stable").innerText()), "글")
      },
      "꽉 채움 narrow — 480은 꽉, 481은 글 길이": async (t) => {
        await t.open()
        t.eq((await t.rect("@narrow-480")).w, 480, "480")
        t.ok((await t.rect("@narrow-481")).w < 200, "481")
      },
      "긴 글 — 360 · 320에서 넘침 0 · 자르지 않음": async (t) => {
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
        }
      },
      "값이 다른 제출 버튼 둘": async (t) => {
        await t.open()
        await t.page.getByRole("button", { name: "보내기" }).click()
        t.eq(await t.$("@posted").textContent(), "act=send", "보낸 값")
      },
      "키보드 — Enter · Space로 누름, 포커스 링 2px 사이 2": async (t) => {
        await t.open()
        await t.$("@pend").focus()
        await t.page.keyboard.press("Shift+Tab")
        await t.page.keyboard.press("Tab")
        t.eq(await t.css("@pend", "outline-width"), "2px", "고리")
        t.eq(await t.css("@pend", "outline-offset"), "2px", "띄움")
        await t.page.keyboard.press("Enter")
        await t.wait(80)
        t.eq(await t.$("@pend-count").textContent(), "1", "Enter")
      },
    },
  },
  {
    slug: "button-link",
    tests: {
      "안쪽 링크는 문서를 새로 부르지 않고 이동": async (t) => {
        await t.open()
        await t.page.evaluate(() => (window.__same = 1))
        await t.$("@inner").click()
        await t.page.waitForURL("**/parts/button")
        t.eq(await t.page.evaluate(() => window.__same), 1, "같은 문서")
      },
      "Space로는 이동하지 않음": async (t) => {
        await t.open()
        await t.$("@inner").focus()
        await t.page.keyboard.press("Space")
        await t.wait(300)
        t.ok(t.page.url().endsWith("/parts/button-link"), "주소 그대로")
      },
      "새 탭 이름 · rel": async (t) => {
        await t.open()
        t.ok(
          /새 탭에서 열기 \(새 탭\)/.test(await t.aria("@newtab")),
          "기본 글"
        )
        t.ok(
          /사업자등록증 · 새 탭/.test(await t.aria("@newtab-text")),
          "앱의 글"
        )
        t.eq(await t.$("@newtab").getAttribute("rel"), "noopener", "rel")
      },
      "내려받기 — 누를 때 이름 · 0.5초 안 두 번째는 버림 · 안내 이어짐": async (
        t
      ) => {
        await t.open()
        const dl = t.page.waitForEvent("download")
        // 0.5초 막음은 클릭 사건의 e.timeStamp(DownloadAnchor.tsx — 사건이 생긴 실제 시각)로 측정한다. 쥔 시계(page.clock)는 사건 시각을 멈추지 못해
        // 두 클릭을 페이지 안 한 번에 보낸다(사이 0 — 부하에서 Playwright 두 클릭 사이가 0.5초를 넘어 「2 ≠ 1」 · DOUBLE_GAP=600 옛 패턴 실패)
        await t.$("@download").evaluate((a) => {
          a.click()
          a.click()
        })
        const name = (await dl).suggestedFilename().normalize("NFC")
        t.ok(/^상품-\d+\.svg$/.test(name), `이름 ${name}`)
        t.eq(await t.$("@starts").textContent(), "1", "시작 알림 한 번")
        t.eq(
          await t.$("@download").getAttribute("aria-describedby"),
          "dl-note",
          "안내"
        )
      },
      "버튼과 같은 높이": async (t) => {
        for (const [d, h] of [
          ["compact", 32],
          ["regular", 40],
          ["roomy", 48],
        ]) {
          await t.open({ density: d })
          t.eq((await t.rect("@inner")).h, h, d)
        }
      },
    },
  },
  {
    slug: "busy-mark",
    tests: {
      "밖에서는 role status로 글 한 번 · 버튼 안에서는 아무것도 안 읽음":
        async (t) => {
          await t.open()
          t.eq(await t.$("@alone").getAttribute("role"), "status", "역할")
          t.eq(
            await t.page
              .locator('[data-testid="inside"] [role="status"]')
              .count(),
            0,
            "버튼 안 status"
          )
          t.ok(
            !/Loading/.test(await t.page.locator("main").ariaSnapshot()),
            "영어 Loading 없음"
          )
          const b = await t.page
            .locator('[data-testid="alone"] .kui-busy-dot')
            .boundingBox()
          t.eq([b.width, b.height], [16, 16], "크기 16")
        },
      "동작 줄이기에서 돌지 않음": Object.assign(
        async (t) => {
          await t.open()
          const d = await t.page
            .locator(
              '[data-testid="alone"] .spinner__icon, [data-testid="alone"] svg'
            )
            .first()
            .evaluate((el) => {
              const s = getComputedStyle(el)
              return [
                s.animationDuration,
                s.animationIterationCount,
                s.animationName,
              ]
            })
          t.ok(d[2] === "none" || parseFloat(d[0]) < 0.02, `애니메이션 ${d}`)
        },
        { context: { reducedMotion: "reduce" } }
      ),
    },
  },
]
