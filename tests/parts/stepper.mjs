// 79 Stepper — 명세 60의 테스트 · UC-79 · 05 60-3 · 60·70-6 · 7
import { axe } from "../axe.mjs"
import { WAIT_MS, ease, holdTransition, motionS, srText } from "../lib.mjs"

const tab = (t, shift = "") =>
  t.page.keyboard.press(`${shift}${t.engine === "webkit" ? "Alt+Tab" : "Tab"}`)
const steps = (t, id) =>
  t.page.locator(`[data-testid="${id}"] > li`).evaluateAll((a) =>
    a.map((li) => {
      const bar = li.querySelector(".kui-step-bar")
      const name = li.querySelector(".kui-step-name")
      return {
        state: li.dataset.state,
        current: li.getAttribute("aria-current"),
        w: li.getBoundingClientRect().width,
        x: li.getBoundingClientRect().x,
        h: li.getBoundingClientRect().height,
        // 보이는 막대 색 — 채움(::after)이 다 찼으면 채움 색, 비었으면 바탕 색(W2 D2 79)
        bar:
          getComputedStyle(bar, "::after").scale === "1" ||
          getComputedStyle(bar, "::after").scale === "none"
            ? getComputedStyle(bar, "::after").backgroundColor
            : getComputedStyle(bar).backgroundColor,
        barH: bar.getBoundingClientRect().height,
        barR: getComputedStyle(bar).borderTopLeftRadius,
        color: getComputedStyle(name).color,
        weight: getComputedStyle(name).fontWeight,
        size: getComputedStyle(name).fontSize,
        nameH: name.getBoundingClientRect().height,
        icon: li.querySelector("svg")?.dataset.kind ?? null,
        iconW: li.querySelector("svg")?.getBoundingClientRect().width ?? 0,
        link: Boolean(li.querySelector("a")),
      }
    })
  )

/** n번째 단계 막대의 채움 비율(0-1) — 지금 그 위치(움직이는 중에도) */
const fillNow = (t, n) =>
  t
    .$(`[data-testid="move"] > li:nth-child(${n}) .kui-step-bar`)
    .evaluate((bar) => {
      const r = bar.getBoundingClientRect()
      const s = getComputedStyle(bar, "::after")
      // 가상 요소는 상자를 측정하지 못한다 — 계산된 scale의 가로 비율(움직이는 중의 값도 계산값에 나온다)
      const x = s.scale === "none" ? 1 : parseFloat(s.scale.split(" ")[0])
      return r.width > 0 ? Math.round(x * 1000) / 1000 : 0
    })
/** 채움 비율 — 막대의 모션이 끝난 뒤 */
const fill = async (t, n) => {
  await t.page.waitForFunction(
    () =>
      !document.getAnimations().some((a) => a.transitionProperty === "scale")
  )
  return fillNow(t, n)
}
/** 지연 주입 — 막대 채움 전환을 60초로. 문서가 그려지기 전에 넣는다 */
const slowBar = (t) =>
  t.page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => {
      const st = document.createElement("style")
      st.textContent =
        ".kui-step-bar::after{transition-duration:60s !important}"
      document.head.append(st)
    })
  })

export default {
  slug: "stepper",
  tests: {
    "끝남 · 지금 · 아직 — 같은 너비 칸 · 사이 8 · 막대 4 radius 2 · 색과 굵기 · 강조색 0":
      async (t) => {
        await t.open({ theme: "web" })
        const s = await steps(t, "basic")
        const fg = await t.token("@basic", "foreground")
        const lite = await t.token("@basic", "lite")
        const muted = await t.token("@basic", "muted")
        const accent = await t.token("@basic", "accent")
        t.eq(
          s.map((x) => x.state),
          ["done", "done", "now", "todo", "todo"],
          "상태"
        )
        t.ok(
          s.every((x) => x.barH === 4 && x.barR === "2px"),
          "막대"
        )
        t.eq(
          s.map((x) => x.bar),
          [fg, fg, fg, lite, lite],
          "막대 색"
        )
        t.eq(
          s.map((x) => x.color),
          [fg, fg, fg, muted, muted],
          "글 색"
        )
        t.eq(
          s.map((x) => x.weight),
          ["400", "400", "600", "400", "400"],
          "굵기"
        )
        t.ok(
          ![...s.map((x) => x.bar), ...s.map((x) => x.color)].includes(accent),
          "강조색 없음"
        )
        const ws = s.map((x) => x.w)
        t.ok(Math.max(...ws) - Math.min(...ws) < 1, `같은 너비 ${ws}`)
        t.near(s[1].x - (s[0].x + s[0].w), 8, 0.5, "사이")
        t.ok(
          s.every((x) => x.nameH >= 24),
          "이름 높이 24"
        )
      },
    "읽기 — 목록 이름 · 이름 뒤 숨은 상태 글 · 지금 aria-current=step · 막대는 읽지 않음":
      async (t) => {
        await t.open()
        t.eq(
          await t.$("@basic").getAttribute("aria-label"),
          "진행 단계",
          "기본 이름"
        )
        const snap = await t.$("@basic").ariaSnapshot()
        for (const w of ["동의 완료", "대관 유형과 일정 지금", "프로젝트 아직"])
          t.ok(snap.includes(w), `${w} — ${snap}`)
        const s = await steps(t, "basic")
        t.eq(
          s.map((x) => x.current),
          [null, null, "step", null, null],
          "aria-current"
        )
        t.eq(
          await t.page
            .locator('[data-testid="basic"] .kui-step-bar[aria-hidden="true"]')
            .count(),
          5,
          "막대 감춤"
        )
        const e = await t.$("@error").ariaSnapshot()
        t.ok(e.includes("검토 확인 필요"), `확인 필요 ${e}`)
      },
    "오른쪽에서 왼쪽(dir rtl) — 막대가 오른쪽에서 차오름(dir 속성 · lang과 무관)":
      async (t) => {
        await t.open()
        const origin = () =>
          t.page.evaluate(
            () =>
              getComputedStyle(
                document.querySelector('[data-testid="basic"] .kui-step-bar'),
                "::after"
              ).transformOrigin
          )
        const ltr = await origin()
        t.ok(ltr.startsWith("0px"), `왼쪽에서 왼쪽 기준 ${ltr}`)
        await t.page.evaluate(() => {
          document.querySelector('[data-testid="basic"]').dir = "rtl"
        })
        const rtl = await origin()
        t.ok(!rtl.startsWith("0px"), `오른쪽 기준 ${rtl}`)
      },
    "확인 필요 — 막대 --danger · 원 없는 × 14 · 끝남은 체크 14 · 글 본문색":
      async (t) => {
        await t.open()
        const s = await steps(t, "error")
        t.eq(s[1].bar, await t.token("@error", "danger"), "막대")
        t.eq([s[1].icon, s[1].iconW], ["danger", 14], "×")
        t.eq([s[0].icon, s[0].iconW], ["success", 14], "체크")
        t.eq(s[1].color, await t.token("@error", "foreground"), "글")
      },
    "링크 — href가 있는 끝남 · 확인 필요만 · Tab은 그 단계만 · 고리 바깥 2px · 올리면 밑줄":
      async (t) => {
        await t.open()
        const s = await steps(t, "basic")
        t.eq(
          s.map((x) => x.link),
          [true, true, false, false, false],
          "링크"
        )
        const first = t.page.locator('[data-testid="basic"] a').first()
        await first.focus()
        await tab(t)
        t.eq(
          await t.page.locator(":focus").evaluate(srText),
          "신청자 정보 완료",
          "둘째 링크"
        )
        t.eq(
          await t.page.evaluate(() => {
            const s = getComputedStyle(document.activeElement)
            return [s.outlineWidth, s.outlineOffset]
          }),
          ["2px", "2px"],
          "고리"
        )
        await tab(t)
        t.ok(
          !(await t.page.evaluate(
            () =>
              document.activeElement?.closest('[data-testid="basic"]') !== null
          )),
          "지금 · 아직에는 서지 않음"
        )
        await first.hover()
        t.eq(
          await t.css(
            '[data-testid="basic"] a .kui-truncate >> nth=0',
            "text-decoration-line"
          ),
          "underline",
          "밑줄"
        )
      },
    "지금 위치 — isCurrent가 앞섬(오류 단계) · 없으면 없음 · 둘이면 첫 것만":
      async (t) => {
        await t.open()
        t.eq(
          (await steps(t, "current-error")).map((x) => x.current),
          [null, "step", null],
          "오류 단계"
        )
        t.eq(
          (await steps(t, "no-now")).map((x) => x.current),
          [null, null],
          "없음"
        )
        t.eq(
          (await steps(t, "two-now")).map((x) => x.current),
          ["step", null],
          "첫 것"
        )
      },
    "부모 328 · 다섯 단계 — 넘침 0 · 이름 한 줄 말줄임 · 잘린 이름은 툴팁 · 지금 단계는 자르지 않음":
      async (t) => {
        await t.open()
        const box = await t.rect("@w328")
        const s = await steps(t, "narrow")
        t.ok(s.at(-1).x + s.at(-1).w <= box.right + 0.5, "넘침 0")
        const now = await t
          .$('[data-testid="narrow"] .kui-step-now')
          .evaluate((el) => [
            el.scrollWidth <= el.clientWidth + 1,
            el.getBoundingClientRect().height,
          ])
        t.ok(now[0], "지금 단계 안 잘림")
        t.ok(now[1] <= 16.5, `지금 단계 한 줄 ${now[1]}`)
        const cut = t.page
          .locator('[data-testid="narrow"] .kui-truncate[data-cut]')
          .first()
        t.ok((await cut.count()) > 0, "잘린 이름 있음")
        t.eq(
          await cut.evaluate((e) => getComputedStyle(e).textOverflow),
          "ellipsis",
          "말줄임"
        )
        await cut.hover()
        await t.page.waitForSelector('[role="tooltip"]', { timeout: WAIT_MS })
        t.eq(await t.page.locator("[title]").count(), 0, "title 없음")
      },
    "링크가 아닌 잘린 단계는 Tab으로 닿고 툴팁": async (t) => {
      await t.open()
      const cut = t.page.locator(
        '[data-testid="narrow-long"] li[data-state="todo"] .kui-truncate[data-cut]'
      )
      t.ok((await cut.count()) > 0, "잘린 아직 단계")
      // 포커스가 가며 스크롤되면 툴팁(63)이 닫힌다 — 화면 안에 둔 채 측정한다
      await cut.first().scrollIntoViewIfNeeded()
      await cut.first().focus()
      await t.page.keyboard.press("Shift+Tab")
      await t.page.keyboard.press("Tab")
      t.eq(
        await cut.first().evaluate((e) => document.activeElement === e),
        true,
        "Tab"
      )
      // 뜨고 닫히는 것을 조건으로 기다린다 — 3초 한도는 부하의 파이어폭스에서 시각에 매였다(재현 못 함 · 추정)
      // Esc 뒤 「닫힘」을 30초 기다려도 안 닫히던 불안정(크로미움 부하 40벌에 1)은 테스트가 아니라 툴팁 탓 — focus()와 Tab의 두 포커스가 미뤄 둔 열기 둘 중
      // 늦은 것이 Esc 뒤 다시 열었다. 닫힘이 미뤄 둔 열기를 지우게 고침(D10 ⑤ · tooltip 「뜨기 전에 닫음」이 지연 주입으로 검사한다)
      await t.page.waitForSelector('[role="tooltip"]')
      await t.page.keyboard.press("Escape")
      await t.page.waitForSelector('[role="tooltip"]', { state: "detached" })
    },
    "지금 단계가 옮겨도 칸 너비 · 높이 변화 0": async (t) => {
      await t.open()
      const a = await steps(t, "move")
      await t.$("@next").click()
      const b = await steps(t, "move")
      t.eq(
        b.map((x) => x.current),
        [null, null, null, "step", null],
        "옮김"
      )
      for (let i = 0; i < a.length; i++) {
        t.near(b[i].w, a[i].w, 0.5, `너비 ${i}`)
        t.near(b[i].h, a[i].h, 0.5, `높이 ${i}`)
      }
    },
    "다음 · 이전 — 막대 채움이 늘고 줆 0.3초(73 Meter와 같은 값 · --ease-out) · 처음 그림은 움직이지 않음(W2 D2 79)":
      async (t) => {
        await t.open()
        const F = '[data-testid="move"] > li:nth-child(4) .kui-step-bar'
        t.eq(
          await t.$(F).evaluate((e) => {
            const s = getComputedStyle(e, "::after")
            return [
              s.transitionProperty,
              s.transitionDuration,
              s.transitionTimingFunction,
            ]
          }),
          ["scale", motionS("slow-01"), ease("out")],
          "전환"
        )
        t.eq(
          await t.page.evaluate(
            () =>
              document
                .getAnimations()
                .filter((a) => a.effect?.target?.closest(".kui-stepper")).length
          ),
          0,
          "처음 그림 — 도는 모션 없음"
        )
        await t.$("@next").click()
        t.eq(await fill(t, 4), 1, "다음 — 다 참")
        await t.$("@prev").click()
        t.eq(await fill(t, 4), 0, "이전 — 다 빔")
      },
    "지연 주입 — 다음 · 이전으로 갈 때 채움이 0과 1 사이(W2 D2 79)": async (
      t
    ) => {
      await slowBar(t)
      await t.open()
      t.eq(await fillNow(t, 4), 0, "처음 — 빔")
      // 모션 붙잡기 — 다음 · 이전을 한 일감 안에서 누르고 전환을 길이의 비율 지점에 둬 읽는다. 예전에는 몇 프레임 뒤 읽은 「늘어남」과 「줄어듦」을
      // 여유 0.01로 견줬는데 두 클릭 사이의 실제 시간만큼 더 차 있어 부하(크로미움 동시 4)에서 실패였다(0.029 · 2026-12-04 — tests/lib.mjs holdTransition)
      const [next, prev] = await holdTransition(t.page, {
        target: '[data-testid="move"] > li:nth-child(4) .kui-step-bar',
        pseudo: "::after",
        prop: "scale",
        // 늘어남은 5% 지점 · 줄어듦은 그 값에서 시작해 제 길이의 가운데
        steps: [
          { press: '[data-testid="next"]', at: 0.05 },
          { press: '[data-testid="prev"]', at: 0.5 },
        ],
      })
      t.eq([next.n, prev.n], [1, 1], "누를 때마다 전환 하나")
      const up = parseFloat(next.value)
      t.ok(up > 0 && up < 1, `다음 — 늘어나는 중(${up})`)
      const down = await fillNow(t, 4)
      t.ok(down > 0 && down < up, `이전 — 줄어드는 중(${down} < ${up})`)
    },
    "동작 줄이기 — 채움이 바로(W2 D2 79)": Object.assign(
      async (t) => {
        await t.open()
        t.eq(
          await t
            .$('[data-testid="move"] > li:nth-child(4) .kui-step-bar')
            .evaluate((e) => getComputedStyle(e, "::after").transitionProperty),
          "none",
          "전환 없음"
        )
        await t.$("@next").click()
        await t.frames(2)
        t.eq(await fillNow(t, 4), 1, "다음 — 바로 참")
        await t.$("@prev").click()
        await t.frames(2)
        t.eq(await fillNow(t, 4), 0, "이전 — 바로 빔")
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "밀도 — 이름 --x · 최소 24 · 막대 4와 아이콘 14 그대로": async (t) => {
      for (const [d, fs] of [
        ["compact", "12px"],
        ["regular", "14px"],
        ["roomy", "14px"],
      ]) {
        await t.open({ density: d })
        const s = await steps(t, "error")
        t.eq(s[0].size, fs, `${d} 글`)
        t.ok(
          s.every((x) => x.barH === 4 && x.nameH >= 24),
          `${d} 막대 · 높이`
        )
        t.eq(s[1].iconW, 14, `${d} 아이콘`)
      }
    },
    "자바스크립트 없이 같은 그림(서버 HTML)": async (t) => {
      const res = await t.page.request.get(`${t.base}/parts/stepper`)
      const html = await res.text()
      t.ok(html.includes('aria-current="step"'), "지금 위치")
      t.ok(html.includes('data-state="error"'), "상태")
    },
    "긴 이름 — 320 넘침 0": async (t) => {
      await t.page.setViewportSize({ width: 320, height: 800 })
      await t.open()
      t.eq(await t.overflow(), 0, "넘침")
    },
    "강제 색상 — 오류 단계가 색 없이도 갈림(× + 글) · 막대가 보임":
      Object.assign(
        async (t) => {
          if (t.engine !== "chromium") return
          await t.open()
          const s = await steps(t, "error")
          t.eq(s[1].icon, "danger", "×")
          const bw = await t.css(
            '[data-testid="error"] .kui-step-bar >> nth=0',
            "border-top-width"
          )
          t.eq(bw, "4px", "막대 테두리")
        },
        { context: { forcedColors: "active" } }
      ),
    "axe — 네 테마": async (t) => {
      if (t.engine !== "chromium") return
      for (const theme of ["web", "admin"])
        for (const mode of ["light", "dark"]) {
          await t.page.emulateMedia({ colorScheme: mode })
          await t.open({ theme, mode })
          t.eq(await axe(t.page), "", `${theme} ${mode}`)
        }
    },
  },
}
