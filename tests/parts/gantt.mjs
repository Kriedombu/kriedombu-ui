// 99-2 Gantt — 명세 40의 99-2 · 결정 226(쓰는 앱 결함 후보 3)
import { axe } from "../axe.mjs"

const q = (id, s = "") => `[data-testid="${id}"] ${s}`
const noJs = (f) => Object.assign(f, { context: { javaScriptEnabled: false } })

/** 표를 글로(읽히는 글만 — aria-hidden 눈금 · 막대 뺌) — 헤더 · 행마다 [행 헤더, 칸 글…](막대 칸은 빈 글) */
const table = (t, id) =>
  t.$(q(id, "table")).evaluate((tb) => {
    const read = (c) => {
      const x = c.cloneNode(true)
      for (const h of x.querySelectorAll('[aria-hidden="true"]')) h.remove()
      return x.textContent
    }
    return {
      caption: tb.caption?.textContent,
      head: [...tb.tHead.rows[0].cells].map((c) => [
        c.tagName,
        c.getAttribute("scope"),
        read(c),
      ]),
      rows: [...tb.tBodies[0].rows].map((r) =>
        [...r.cells].map((c) =>
          c.tagName === "TH" ? `th:${read(c)}` : read(c)
        )
      ),
    }
  })

/** 막대 열 기준 위치 — 눈금 상자 왼쪽 0 · 너비 1로 나눈 막대마다 [처음, 끝](없으면 null) · 진행 채움 몫.
 *  들어옴 모션(scale)과 상관없게 변환을 무시하는 offset 값으로 잰다 — 막대의 offsetParent는 막대 칸(position: relative) */
const bars = (t, id) =>
  t.$(q(id, "table")).evaluate((tb) => {
    const s = tb.querySelector(".kui-gantt-scale").getBoundingClientRect()
    const r3 = (v) => Math.round(v * 1000) / 1000
    return [...tb.tBodies[0].rows].map((row) => {
      const b = row.querySelector('[data-slot="gantt-bar"]')
      if (!b) return null
      const left = b.offsetParent.getBoundingClientRect().left + b.offsetLeft
      const d = b.querySelector(".kui-gantt-done")
      return {
        from: r3((left - s.left) / s.width),
        to: r3((left + b.offsetWidth - s.left) / s.width),
        done: r3(d.offsetWidth / b.offsetWidth),
      }
    })
  })

/** 눈금 글 · 위치(눈금 상자 기준 몫) — 아래 줄(작은 단위) · 위 줄(큰 단위) */
const marks = (t, id, cls) =>
  t.$(q(id, ".kui-gantt-scale")).evaluate((s, c) => {
    const b = s.getBoundingClientRect()
    return [...s.querySelectorAll(c)].map((k) => [
      k.textContent,
      Math.round(((k.getBoundingClientRect().left - b.left) / b.width) * 1000) /
        1000,
    ])
  }, cls)
const ticks = (t, id) => marks(t, id, ".kui-gantt-tick")
const majors = (t, id) => marks(t, id, ".kui-gantt-major")

export default {
  slug: "gantt",
  tests: {
    "일 단위 — 진짜 표(작업 · 시작 · 종료 · 진행 · 일정) · 두 줄 눈금(달 · 날) · 막대 위치 · 진행 채움 · 색":
      async (t) => {
        await t.open()
        const id = "gantt-day"
        t.eq(
          await t.$(q(id, '[data-slot="gantt"]')).getAttribute("data-unit"),
          "day",
          "14일 → 일 단위"
        )
        const tb = await table(t, id)
        t.eq(tb.caption, "12월 출시 일정", "표 이름 = 차트 제목")
        t.eq(
          tb.head,
          [
            ["TH", "col", "작업"],
            ["TH", "col", "시작"],
            ["TH", "col", "종료"],
            ["TH", "col", "진행"],
            ["TH", "col", "일정"],
          ],
          "열 헤더 — 일정은 숨은 글"
        )
        t.eq(
          tb.rows,
          [
            ["th:기획", "12.01", "12.03", "100%", ""],
            ["th:디자인", "12.03", "12.08", "60%", ""],
            ["th:개발", "12.07", "12.12", "20%", ""],
            ["th:검수", "12.13", "12.13", "값 없음", ""],
            ["th:공개", "12.14", "12.14", "값 없음", ""],
          ],
          "행 — 작업 이름은 행 헤더 · 날 · 진행은 글"
        )
        t.eq(
          await t
            .$(q(id, "tbody tr >> nth=0"))
            .locator("time")
            .evaluateAll((els) => els.map((e) => e.getAttribute("datetime"))),
          ["2026-12-01", "2026-12-03"],
          "기계가 읽는 날"
        )
        const k = await ticks(t, id)
        t.eq(k.length, 14, "눈금 14")
        t.eq(
          k.slice(0, 3).map(([s]) => s),
          ["1", "2", "3"],
          "아래 줄은 날"
        )
        t.eq(await majors(t, id), [["2026.12", 0]], "위 줄은 달 — 처음에")
        t.near(k[13][1], 13 / 14, 0.002, "마지막 눈금 13/14")
        const b = await bars(t, id)
        t.near(b[1].from, 2 / 14, 0.003, "디자인 12.03 시작")
        t.near(b[1].to, 8 / 14, 0.003, "디자인 12.08 끝(그날까지)")
        t.near(b[3].to - b[3].from, 1 / 14, 0.003, "하루짜리 = 한 칸")
        t.near(b[4].to, 1, 0.003, "마지막 날이 오른쪽 끝")
        for (const [i, want] of [1, 0.6, 0.2, 1, 1].entries())
          t.near(b[i].done, want, 0.01, `진행 채움 ${i} — 진행 없으면 다 채움`)
        const tone = (i, prop) =>
          t.css(q(id, `tbody tr >> nth=${i} >> .kui-gantt-done`), prop)
        t.eq(
          await tone(0, "background-color"),
          await t.token(`@${id}`, "accent"),
          "기본 강조색"
        )
        t.eq(
          await tone(2, "background-color"),
          await t.token(`@${id}`, "warning-soft-foreground"),
          "warning"
        )
        t.eq(
          await tone(4, "background-color"),
          await t.token(`@${id}`, "success-soft-foreground"),
          "success"
        )
        t.ok(
          (
            await t.css(
              q(id, "tbody tr >> nth=1 >> .kui-gantt-bar"),
              "box-shadow"
            )
          ).includes(await t.token(`@${id}`, "accent")),
          "남은 몫은 tone 테두리"
        )
        t.eq(
          await t.css(
            q(id, "tbody tr >> nth=1 >> .kui-gantt-bar"),
            "background-color"
          ),
          await t.token(`@${id}`, "surface"),
          "남은 몫 바탕 surface"
        )
      },
    "주 단위 — 진행 열 없음 · 눈금은 월요일 · 위 줄은 해 · 기본 기간은 주의 처음 · 끝으로":
      async (t) => {
        await t.open()
        const id = "gantt-week"
        t.eq(
          await t.$(q(id, '[data-slot="gantt"]')).getAttribute("data-unit"),
          "week",
          "10.05 - 2027.01.08 → 주 단위"
        )
        const tb = await table(t, id)
        t.eq(
          tb.head.map(([, , s]) => s),
          ["작업", "시작", "종료", "일정"],
          "진행이 없으면 진행 열 없음"
        )
        t.eq(tb.rows[3], ["th:입주", "12.28", "2027.01.08", ""], "다른 해 글")
        const k = await ticks(t, id)
        // 10.05(월) - 2027.01.10(일) = 14주 · 월요일마다
        t.eq(k.length, 14, "눈금 14")
        t.eq(k[0], ["10.05", 0], "처음 눈금 = 기간 처음(월요일)")
        t.eq(k[1][0], "10.12", "다음 월요일")
        t.eq(k[13][0], "01.04", "아래 줄은 월요일 날")
        const m = await majors(t, id)
        t.eq(
          m.map(([s]) => s),
          ["2026", "2027"],
          "위 줄은 해 — 처음 · 해가 바뀐 첫 월요일"
        )
        t.near(m[1][1], 13 / 14, 0.002, "2027은 01.04 눈금에")
        const b = await bars(t, id)
        t.near(b[0].from, 0, 0.002, "첫 작업이 왼쪽 끝")
        // 끝은 2027.01.08(금) — 기간 끝은 그 주 일요일(01.10)이라 이틀이 남음
        t.near(b[3].to, 96 / 98, 0.003, "기간 끝 = 주의 끝(일요일)")
      },
    "달 단위 · from · to — 기간 밖으로 나간 막대는 잘림 · 기간 밖 작업은 막대 없음 · 진행 0":
      async (t) => {
        await t.open()
        const id = "gantt-month"
        t.eq(
          await t.$(q(id, '[data-slot="gantt"]')).getAttribute("data-unit"),
          "month",
          "한 해 → 달 단위"
        )
        const k = await ticks(t, id)
        t.eq(k.length, 12, "눈금 12")
        t.eq([k[0][0], k[11][0]], ["1월", "12월"], "아래 줄은 달")
        t.eq(await majors(t, id), [["2026", 0]], "위 줄은 해")
        const b = await bars(t, id)
        t.near(b[0].from, 0, 0.002, "앞에서 잘림 — 왼쪽 끝부터")
        t.near(b[2].to, 1, 0.002, "뒤에서 잘림 — 오른쪽 끝까지")
        t.eq(b[3], null, "기간 밖 작업은 막대 없음")
        t.eq(b[2].done, 0, "진행 0 — 채움 없음")
        const tb = await table(t, id)
        t.eq(
          tb.rows[3],
          ["th:다음 해 일(기간 밖)", "2027.03.01", "2027.03.31", "값 없음", ""],
          "막대가 없어도 글 칸은 있음"
        )
        t.eq(tb.rows[2][3], "0%", "진행 0%")
      },
    "좁은 부모(320) — 가로 스크롤 영역(넘칠 때만 Tab · 이름 = 제목) · 눈금 한 칸 최소 32 · 문서 넘침 0":
      async (t) => {
        await t.open()
        const region = t.$(q("gantt-narrow", '[role="region"]'))
        t.eq(await region.getAttribute("aria-label"), "좁은 일정", "영역 이름")
        await t.page.waitForFunction(
          () =>
            document
              .querySelector('[data-testid="gantt-narrow"] [role="region"]')
              ?.getAttribute("tabindex") === "0"
        )
        const [sw, cw] = await region.evaluate((e) => [
          e.scrollWidth,
          e.clientWidth,
        ])
        t.ok(sw > cw, `넘침 ${sw} > ${cw}`)
        // 12.01 - 12.10 = 10일 × 32
        t.ok(
          (await t.size(q("gantt-narrow", ".kui-gantt-scale"))).w >= 320,
          "눈금 최소 너비 10 × 32"
        )
        t.eq(
          await t.$(q("gantt-day", '[role="region"]')).getAttribute("tabindex"),
          null,
          "넘치지 않으면 Tab 없음"
        )
        t.eq(await t.overflow(), 0, "문서 넘침 0")
      },
    "읽기 — 눈금 · 막대는 장식 · 포커스 위치 없음 · axe 라이트 · 다크": async (
      t
    ) => {
      for (const mode of ["light", "dark"]) {
        await t.page.emulateMedia({ colorScheme: mode })
        await t.open()
        t.eq(
          await t.page
            .locator(q("gantt-day", ":is(.kui-gantt-scale, .kui-gantt-track)"))
            .evaluateAll((els) =>
              els.every((e) => e.getAttribute("aria-hidden") === "true")
            ),
          true,
          `${mode} 장식`
        )
        t.eq(
          await t.page
            .locator(q("gantt-day", "[tabindex], a, button, input"))
            .count(),
          0,
          `${mode} 포커스 위치 없음`
        )
        t.eq(
          await t.$(q("gantt-day", "table")).getAttribute("aria-describedby"),
          await t.$(q("gantt-day", ".kui-chart-summary")).getAttribute("id"),
          `${mode} 요약이 설명`
        )
        t.eq(await axe(t.page, '[data-demo="day"]'), "", `${mode} axe 일`)
        t.eq(await axe(t.page, '[data-demo="narrow"]'), "", `${mode} axe 좁음`)
      }
    },
    "강제 색상 — 막대 테두리 · 채움 · 눈금 선이 보임": async (t) => {
      await t.page.emulateMedia({
        colorScheme: "light",
        forcedColors: "active",
      })
      await t.open()
      const [ring, done, grid] = await t.page.evaluate(() => {
        const row = document.querySelectorAll(
          '[data-testid="gantt-day"] tbody tr'
        )[1]
        const cs = (s) => getComputedStyle(row.querySelector(s))
        return [
          cs(".kui-gantt-bar").boxShadow,
          cs(".kui-gantt-done").backgroundColor,
          cs(".kui-gantt-grid").borderInlineStartStyle,
        ]
      })
      t.ok(ring !== "none", `테두리 ${ring}`)
      t.ok(done !== "rgba(0, 0, 0, 0)", `채움 ${done}`)
      t.eq(grid, "solid", "눈금 선")
    },
    "들어옴 — 막대가 왼쪽에서 자람(0.42초 · --ease-enter)": async (t) => {
      await t.open()
      const B = q("gantt-day", ".kui-gantt-bar >> nth=0")
      t.eq(
        [
          await t.css(B, "animation-name"),
          await t.css(B, "animation-duration"),
        ],
        ["kui-axis-grow", "0.42s"],
        "모션"
      )
    },
    "동작 줄이기 — 들어오는 모션 0": Object.assign(
      async (t) => {
        await t.open()
        t.eq(
          await t.css(
            q("gantt-day", ".kui-gantt-bar >> nth=0"),
            "animation-name"
          ),
          "none",
          "모션 없음"
        )
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "작업 없음 — ChartFrame empty를 그림 · 표 없음": async (t) => {
      await t.open()
      t.eq(await t.$(q("gantt-empty", "table")).count(), 0, "표 없음")
      t.ok(
        (await t.$("@gantt-empty").textContent()).includes(
          "등록된 작업이 없습니다"
        ),
        "빈 상태"
      )
    },
    "자바스크립트 꺼짐 — 표 · 막대가 서버 HTML에 그대로": noJs(async (t) => {
      // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML을 검사한다
      await t.page.goto(`${t.base}/parts/gantt`, { waitUntil: "load" })
      t.eq(
        await t.page.locator(q("gantt-day", "tbody tr")).count(),
        5,
        "행 다섯"
      )
      t.eq(
        await t.page.locator(q("gantt-day", '[data-slot="gantt-bar"]')).count(),
        5,
        "막대 다섯"
      )
    }),
  },
}
