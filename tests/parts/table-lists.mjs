// 42 List · 44 DetailList · 45 TotalsList · 46 Timeline — 명세 30의 테스트 · UC-42 · 44 · 45 · 46
import { K, avatarInitials } from "../lib.mjs"
const css = (t, sel, p) =>
  t.page
    .locator(sel)
    .first()
    .evaluate((e, q) => getComputedStyle(e)[q], p)
const noJs = (f) => Object.assign(f, { context: { javaScriptEnabled: false } })

export default [
  {
    slug: "list",
    tests: {
      "줄 끝 화살표 chevron — 줄 끝 = 줄 안 여백 끝 · 세로 가운데 · 부모 400에서 meta가 다음 줄이어도 줄 끝 · 16 · muted · 읽지 않음 · href 없으면 없음 · 오른쪽에서 왼쪽이면 시작 끝 · 뒤집음(쓰는 앱 요청 K-35)":
        async (t) => {
          for (const d of ["compact", "regular", "roomy"]) {
            await t.open({ density: d })
            for (const id of [
              "chev-a",
              "chev-b",
              "chev-c",
              "chev-d",
              "chev-e",
            ]) {
              const m = await t.$(`@${id}`).evaluate((li) => {
                const row = li.querySelector(".kui-rows-row")
                const ch = row.querySelector(".kui-rows-chevron")
                if (!ch) return null
                const cs = getComputedStyle(row)
                const rr = row.getBoundingClientRect()
                const c = ch.getBoundingClientRect()
                const meta = row.querySelector(".kui-rows-meta")
                const title = row.querySelector(".kui-rows-title")
                return {
                  rtl: getComputedStyle(li).direction === "rtl",
                  end: rr.right - parseFloat(cs.paddingRight) - c.right,
                  start: c.left - (rr.left + parseFloat(cs.paddingLeft)),
                  mid: c.top + c.height / 2 - (rr.top + rr.height / 2),
                  size: [c.width, c.height],
                  hidden: ch.getAttribute("aria-hidden"),
                  color: getComputedStyle(ch).color,
                  scale: getComputedStyle(ch).scale,
                  metaBelow: meta
                    ? meta.getBoundingClientRect().top >=
                      title.getBoundingClientRect().bottom - 0.5
                    : null,
                  clear: meta
                    ? c.left >= meta.getBoundingClientRect().right - 0.5
                    : true,
                }
              })
              t.ok(m, `${d} ${id} 화살표 있음`)
              if (m.rtl) {
                t.near(m.start, 0, 0.5, `${d} ${id} 시작 끝(오른쪽에서 왼쪽)`)
                t.eq(m.scale, "-1 1", `${d} ${id} 뒤집음`)
              } else {
                t.near(m.end, 0, 0.5, `${d} ${id} 줄 끝 = 안 여백 끝`)
                t.ok(m.clear, `${d} ${id} meta와 겹치지 않음`)
              }
              t.near(m.mid, 0, 0.5, `${d} ${id} 세로 가운데`)
              t.eq(m.size, [16, 16], `${d} ${id} 16`)
              t.eq(m.hidden, "true", `${d} ${id} 장식`)
              t.eq(
                m.color,
                await t.token(`@${id}`, "muted"),
                `${d} ${id} muted`
              )
              if (id === "chev-a" || id === "chev-c")
                t.ok(m.metaBelow, `${d} ${id} 부모 400 — meta는 다음 줄`)
              if (id === "chev-d")
                t.eq(m.metaBelow, false, `${d} ${id} 부모 640 — meta는 같은 줄`)
            }
            t.eq(
              await t.page
                .locator('[data-testid="chev-read"] .kui-rows-chevron')
                .count(),
              0,
              `${d} href 없는 줄은 화살표 없음`
            )
          }
          const snap = await t.$("@chev-flush").ariaSnapshot()
          t.ok(
            /link "입주 안내 출입 · 주차 · 우편 2026\.12\.01"/.test(snap),
            `링크 이름 그대로 ${snap}`
          )
        },
      "이름 앞 표시 marker — BulletList와 같은 그림 · 크기 · 이름 첫 줄과 세로 가운데 · 이름 시작 24 · 배지보다 앞 · 읽지 않음(쓰는 앱 요청 K-33)":
        async (t) => {
          for (const d of ["compact", "regular", "roomy"]) {
            await t.open({ density: d })
            for (const id of ["mk-check", "mk-disc", "mk-badge", "mk-two"]) {
              const m = await t.$(`@${id}`).evaluate((li) => {
                const mk = li.querySelector(".kui-rows-marker")
                const title = li.querySelector(".kui-rows-title")
                const head = li.querySelector(".kui-rows-head")
                const s = getComputedStyle(mk, "::before")
                const r = mk.getBoundingClientRect()
                const tr = title.getBoundingClientRect()
                const lh = parseFloat(getComputedStyle(title).lineHeight)
                return {
                  hidden: mk.getAttribute("aria-hidden"),
                  first: head.firstElementChild === mk,
                  mark: mk.dataset.mark,
                  shape: [
                    s.width,
                    s.height,
                    s.borderRightWidth,
                    s.rotate,
                    s.left,
                    s.borderTopLeftRadius,
                  ],
                  bg: s.backgroundColor,
                  color: s.borderRightColor,
                  // 점 목록과 같은 식 — 점은 6의 반 · 체크는 돌린 상자(11)의 반에 1 위(점 목록 (1lh - 11) / 2 - 1)
                  drawn:
                    parseFloat(s.top) +
                    (mk.dataset.mark === "disc" ? 3 : 11 / 2 + 1),
                  box: r.height,
                  markCenter: r.top + r.height / 2,
                  lineCenter: tr.top + lh / 2,
                  start: tr.left - head.getBoundingClientRect().left,
                }
              })
              t.eq(m.hidden, "true", `${d} ${id} 장식`)
              t.ok(m.first, `${d} ${id} 이름 · 배지보다 앞`)
              t.near(
                m.markCenter,
                m.lineCenter,
                0.5,
                `${d} ${id} 이름 첫 줄과 세로 가운데`
              )
              t.near(
                m.drawn,
                m.box / 2,
                0.5,
                `${d} ${id} 그림이 표시 칸 가운데`
              )
              if (id !== "mk-badge")
                t.near(
                  m.start,
                  24,
                  0.5,
                  `${d} ${id} 이름 시작 24(BulletList 글 시작과 같음)`
                )
              if (m.mark === "check") {
                t.eq(
                  m.shape.slice(0, 5),
                  ["5px", "9px", "2px", "45deg", "5px"],
                  `${d} ${id} 체크 꼴`
                )
                t.eq(
                  m.color,
                  await t.token(`@${id}`, "accent"),
                  `${d} ${id} 강조색`
                )
              } else {
                t.eq(
                  [m.shape[0], m.shape[1], m.shape[4], m.shape[5]],
                  ["6px", "6px", "5px", "50%"],
                  `${d} ${id} 점 꼴`
                )
                t.eq(
                  m.bg,
                  await t.token(`@${id}`, "foreground"),
                  `${d} ${id} 글 색`
                )
              }
            }
            t.ok((await t.rect("@mk-two")).h > 50, `${d} 두 줄 이름`)
          }
          const snap = await t.$("@marker").ariaSnapshot()
          t.ok(
            /link "회의실 예약 규칙 읽지 않음"/.test(snap),
            `이름 그대로 ${snap}`
          )
          t.ok(
            /link "새 글 보안 출입 카드 발급"/.test(snap),
            `배지 + 이름 ${snap}`
          )
        },
      "variant 셋 — plain 위 선 + 행 아래 선 · card 테두리 + radius · flush 테두리 없음 · 글 크기(UC-42-01)":
        async (t) => {
          for (const [d, py, cp] of [
            ["compact", "8px", "12px"],
            ["regular", "12px", "16px"],
            ["roomy", "12px", "24px"],
          ]) {
            await t.open({ density: d })
            t.eq(
              await css(t, '[data-testid="plain"] .kui-rows', "borderTopWidth"),
              "1px",
              "plain 위 선"
            )
            t.eq(
              await css(
                t,
                '[data-testid="plain"] .kui-rows-item',
                "borderBottomWidth"
              ),
              "1px",
              "plain 행 아래"
            )
            t.eq(
              await css(t, '[data-testid="plain"] .kui-rows-row', "paddingTop"),
              py,
              `${d} 행 여백`
            )
            t.eq(
              await css(
                t,
                '[data-testid="plain"] .kui-rows-row',
                "paddingLeft"
              ),
              "0px",
              "plain 좌우 0"
            )
            t.eq(
              await css(t, '[data-testid="card"] .kui-rows', "borderTopWidth"),
              "1px",
              "card 테두리"
            )
            t.eq(
              await css(t, '[data-testid="card"] .kui-rows-row', "paddingLeft"),
              cp,
              `${d} card 여백`
            )
            t.eq(
              await css(t, '[data-testid="flush"] .kui-rows', "borderTopWidth"),
              "0px",
              "flush 테두리 없음"
            )
            t.eq(
              await css(
                t,
                '[data-testid="flush"] .kui-rows-row',
                "paddingLeft"
              ),
              "0px",
              "flush 좌우 0"
            )
            t.eq(
              await css(
                t,
                '[data-testid="one"] .kui-rows-item',
                "borderTopWidth"
              ),
              "0px",
              "한 행이면 행 사이 선 없음"
            )
          }
          t.eq(
            await css(t, '[data-testid="plain"] .kui-rows-title', "fontWeight"),
            "500",
            "이름 500"
          )
          t.eq(
            await css(
              t,
              '[data-testid="plain"] .kui-rows-meta[data-strong]',
              "fontWeight"
            ),
            "600",
            "열쇠 금액 600"
          )
          t.eq(
            await css(t, '[data-testid="plain"] .kui-rows-desc', "fontSize"),
            "14px",
            "보조 --x(넉넉 14)"
          )
        },
      "누르는 행 — 클릭 영역 = 행 전체 · plain 올림 row-hover · card 바탕 press · 올림 sel · 읽는 card 행 surface(UC-42-02)":
        async (t) => {
          await t.open({ theme: "web" })
          const row = '[data-testid="card"] a.kui-rows-row'
          t.eq(
            await css(t, row, "backgroundColor"),
            await t.token(row, "press"),
            "card press"
          )
          const item = await t.rect('[data-testid="card"] .kui-rows-item')
          const link = await t.rect(row)
          t.eq([link.w, link.h], [item.w, item.h], "링크 = 행 전체")
          await t.page.locator(row).first().hover()
          await t.wait(150)
          t.eq(
            await css(t, row, "backgroundColor"),
            await t.token(row, "sel"),
            "card 올림 sel"
          )
          const plain = '[data-testid="plain"] a.kui-rows-row'
          await t.page.locator(plain).first().hover()
          await t.wait(150)
          t.eq(
            await css(t, plain, "backgroundColor"),
            await t.token(plain, "row-hover"),
            "plain 올림"
          )
          const read = '[data-testid="read-card"] .kui-rows-row'
          t.eq(
            await css(t, read, "backgroundColor"),
            await t.token(read, "surface"),
            "읽는 행 surface"
          )
          await t.page.locator(plain).first().hover()
          await t.page.mouse.down()
          await t.wait(100)
          t.eq(
            await css(t, plain, "backgroundColor"),
            await t.token(plain, "sel"),
            "누름 sel(05 30-13)"
          )
          await t.page.mouse.up()
          await t.page.waitForURL(/o=1/)
        },
      "키보드 — 링크 행마다 멈춤 · 포커스 2 안쪽 -2 · Enter 이동(UC-42-03)":
        async (t) => {
          await t.open()
          // 웹킷은 기본 설정에서 Tab이 링크에 서지 않는다 — 포커스와 Enter만 검사한다
          if (t.engine === "webkit") {
            await t.page
              .locator('[data-testid="card"] a.kui-rows-row')
              .nth(1)
              .focus()
            await t.page.keyboard.press("Enter")
            await t.page.waitForURL(/o=2/)
            return
          }
          await t.page
            .locator('[data-testid="card"] a.kui-rows-row')
            .first()
            .focus()
          await t.page.keyboard.press("Shift+Tab")
          await t.page.keyboard.press("Tab")
          const sel = '[data-testid="card"] a.kui-rows-row'
          t.eq(await css(t, sel, "outlineWidth"), "2px", "고리")
          t.eq(await css(t, sel, "outlineOffset"), "-2px", "안쪽")
          await t.page.keyboard.press("Tab")
          t.eq(
            await t.page.evaluate(() =>
              document.activeElement?.getAttribute("href")
            ),
            "/parts/list?o=2",
            "다음 행"
          )
          await t.page.keyboard.press("Enter")
          await t.page.waitForURL(/o=2/)
        },
      "공지 — 이름 있는 목록 · 안 읽음 점 6px · 600 · 숨은 글 · 이름만 링크(UC-42-04 · 07)":
        async (t) => {
          await t.open()
          const snap = await t.page
            .locator('[data-testid="notice"]')
            .ariaSnapshot()
          t.ok(/list "공지사항"/.test(snap), `이름 ${snap.split("\n")[0]}`)
          t.ok(
            /안 읽음/.test(snap) && /설 연휴 배송 일정 안내/.test(snap),
            "안 읽음이 읽힘"
          )
          const title = '[data-testid="unread"] .kui-rows-title'
          t.eq(await css(t, title, "fontWeight"), "600", "안 읽음 600")
          t.eq(
            await t.page
              .locator(title)
              .evaluate((e) => [
                getComputedStyle(e, "::before").width,
                getComputedStyle(e, "::before").backgroundColor,
              ]),
            ["6px", await t.token(title, "foreground")],
            "점"
          )
          const link = '[data-testid="read"] .kui-rows-title-link'
          t.eq(
            await css(t, link, "textDecorationLine"),
            "none",
            "평소 밑줄 없음"
          )
          await t.page.locator(link).hover()
          t.eq(
            await css(t, link, "textDecorationLine"),
            "underline",
            "올리면 밑줄"
          )
          t.eq(await css(t, link, "textUnderlineOffset"), "4px", "띄움 4")
          t.eq(
            await t.page.locator('[data-testid="read"] a').count(),
            1,
            "이름만 링크"
          )
          t.ok(
            (await t.rect('[data-testid="unread"] .kui-rows-badge')).x <
              (await t.rect(title)).x,
            "배지는 이름 앞"
          )
        },
      "상태 글 · 빈 자리 · 색만이 아닌 글과 아이콘(UC-42-05 · 09)": async (
        t
      ) => {
        await t.open()
        t.eq(
          await css(t, '[data-testid="full"] .kui-rows-note', "color"),
          await t.token('[data-testid="full"]', "warning-soft-foreground"),
          "주의 색"
        )
        t.eq(
          await t.page
            .locator(
              '[data-testid="danger"] .kui-rows-note svg[data-kind="danger"]'
            )
            .count(),
          1,
          "위험 ×"
        )
        t.eq(
          await t.page
            .locator('[data-testid="bare"] .kui-rows-main > *')
            .count(),
          1,
          "없는 슬롯은 그리지 않음"
        )
        t.eq(
          await t.page.locator('[data-testid="bare"] .kui-rows-meta').count(),
          0,
          "값 없음"
        )
      },
      "부모 561 · 560은 한 줄, 559 · 360은 값이 다음 줄(사이 4) · 긴 글 넘침 0(UC-42-06)":
        async (t) => {
          await t.open()
          for (const [w, wrap] of [
            [561, false],
            [560, false],
            [559, true],
            [360, true],
          ]) {
            const title = await t.rect(`[data-testid="w-${w}"] .kui-rows-main`)
            const meta = await t.rect(`[data-testid="w-${w}"] .kui-rows-meta`)
            t.eq(meta.y >= title.bottom - 0.5, wrap, `${w} 다음 줄`)
            if (wrap) t.near(meta.y - title.bottom, 4, 0.5, `${w} 사이 4`)
          }
          for (const w of [360, 320]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open()
            t.eq(await t.overflow(), 0, `${w} 넘침`)
          }
        },
      "행 0개 — 기본 빈 글 · 앱의 글(05 30-14 · UC-42-08)": async (t) => {
        await t.open()
        t.eq(
          await t.page
            .locator('[data-testid="empty"] .kui-empty-title')
            .textContent(),
          "표시할 항목이 없습니다",
          "기본"
        )
        t.eq(
          await t.page.locator('[data-testid="empty"] ul').count(),
          0,
          "빈 ul 없음"
        )
        t.eq(
          await t.page.locator('[data-testid="empty-app"] p').textContent(),
          "담은 상품이 없습니다.",
          "앱의 글"
        )
      },
      "자바스크립트 끔 — 서버가 그린 링크로 이동(UC-42-10)": noJs(async (t) => {
        // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
        await t.page.goto(`${t.base}/parts/list`, { waitUntil: "load" })
        await t.page
          .locator('[data-testid="card"] a.kui-rows-row')
          .first()
          .click()
        await t.page.waitForURL(/o=1/)
      }),
    },
  },
  {
    slug: "detail-list",
    tests: {
      "auto — 패널 밖 boxed · 패널 안 lined(서버에서 CSS로 · UC-44-02)": async (
        t
      ) => {
        await t.open({ theme: "web" })
        const out = '[data-testid="auto-out"]'
        const inn = '[data-testid="auto-in"]'
        t.eq(await css(t, out, "borderTopWidth"), "1px", "밖 테두리")
        t.eq(
          await css(t, `${out} dt`, "backgroundColor"),
          await t.token(out, "surface-secondary"),
          "밖 이름 셀 회색"
        )
        t.eq(await css(t, `${out} dt`, "paddingLeft"), "12px", "밖 셀 여백 12")
        t.eq(await css(t, `${out} dt`, "paddingTop"), "8px", "밖 위아래 8")
        t.eq(await css(t, inn, "borderTopWidth"), "0px", "안 테두리 없음")
        t.eq(
          await css(t, `${inn} dt`, "backgroundColor"),
          "rgba(0, 0, 0, 0)",
          "안 회색 셀 없음"
        )
        t.eq(await css(t, `${inn} dt`, "paddingLeft"), "0px", "안 이름 좌 0")
        t.eq(
          await css(t, `${inn} dt`, "borderBottomColor"),
          await t.token(inn, "separator"),
          "안 행 사이 separator"
        )
        t.eq(
          await css(
            t,
            `${inn} .kui-detail-row:last-child dd`,
            "borderBottomWidth"
          ),
          "0px",
          "마지막 행 선 없음"
        )
        t.eq(
          await css(t, '[data-testid="one"] dd', "borderBottomWidth"),
          "0px",
          "한 행 lined 선 없음"
        )
      },
      "이름 끝에서 값까지 lined 12 · boxed 24 이하 · 긴 이름은 40% 이하(UC-44-03 · 명세 테스트)":
        async (t) => {
          await t.open()
          const gap = async (id) => {
            const r = t.page
              .locator(`[data-testid="${id}"] .kui-detail-row`)
              .first()
            return r.evaluate((row) => {
              const dt = row.querySelector("dt")
              const range = document.createRange()
              range.selectNodeContents(dt)
              const end = range.getBoundingClientRect().right
              const dd = row.querySelector(".kui-detail-text")
              const r2 = document.createRange()
              r2.selectNodeContents(dd)
              return r2.getBoundingClientRect().left - end
            })
          }
          t.near(await gap("lined"), 12, 0.6, "lined 12")
          t.ok((await gap("boxed")) <= 24.6, `boxed ${await gap("boxed")}`)
          for (const id of ["long-boxed", "long-lined"]) {
            const all = (await t.rect(`[data-testid="${id}"]`)).w
            const dt = (await t.rect(`[data-testid="${id}"] dt`)).w
            t.ok(dt <= all * 0.4 + 0.5, `${id} 이름 셀 ${dt} / ${all}`)
          }
          t.ok(
            (await t.rect('[data-testid="long-boxed"] dt')).w <= 160.5,
            "boxed 160 이하"
          )
        },
      "빈 값 「—」 · 0 · 「없음」 · 설명 · 행 끝 동작 · 버튼은 다음 줄(UC-44-04 · 06)":
        async (t) => {
          await t.open()
          for (const id of ["v-null", "v-undef", "v-empty"])
            t.eq(
              await t.page
                .locator(
                  `[data-testid="${id}"] .kui-detail-text [aria-hidden="true"]`
                )
                .textContent(),
              // 보이는 「—」 — 빈 값은 EmptyValue(숨긴 「값 없음」과 함께 · 결정 174 C6)
              "—",
              id
            )
          t.eq(
            await t.page
              .locator('[data-testid="v-zero"] .kui-detail-text')
              .textContent(),
            "0",
            "0"
          )
          t.eq(
            await t.page
              .locator('[data-testid="v-none"] .kui-detail-text')
              .textContent(),
            "없음",
            "없음"
          )
          t.eq(
            await css(t, '[data-testid="v-note"] .kui-detail-note', "color"),
            await t.token('[data-testid="v-note"]', "muted"),
            "설명 muted"
          )
          for (const id of ["v-action", "v-action-btn"]) {
            const val = await t.rect(`[data-testid="${id}"] .kui-detail-value`)
            const act = await t.rect(`[data-testid="${id}"] .kui-detail-action`)
            t.near(act.right, val.right - 12, 0.6, `${id} 동작은 값 오른쪽 끝`)
          }
          // 행 끝 동작 — 글 링크(75 sub)
          const link = '[data-testid="v-action"] .kui-detail-action a'
          t.eq(
            await t.page.locator(link).getAttribute("data-slot"),
            "text-link",
            "75 TextLink"
          )
          t.eq(
            await t.page.locator(link).getAttribute("data-variant"),
            "sub",
            "작은 링크"
          )
          t.ok(
            /link "배송지 수정"/.test(
              await t.page.locator('[data-testid="v-action"]').ariaSnapshot()
            ),
            "이름에 항목"
          )
          t.eq(await css(t, link, "fontSize"), "12px", "글 --x")
          t.eq(
            await css(t, link, "color"),
            await t.token(link, "link"),
            "링크색"
          )
          const lr = await t.rect(link)
          t.ok(lr.h >= 24 && lr.w >= 24, `터치 영역 24 — ${lr.w}×${lr.h}`)
          t.eq(
            await t.page.locator(link).getAttribute("title"),
            null,
            "title 없음"
          )
          const text = await t.page
            .locator('[data-testid="v-button"] .kui-detail-text')
            .evaluate((e) => {
              // 첫 줄 상자의 아래 = 글 칸 위 + 줄 높이
              return (
                e.getBoundingClientRect().top +
                parseFloat(getComputedStyle(e).lineHeight)
              )
            })
          const btn = await t.rect('[data-testid="v-button"] .kui-button')
          t.near(btn.y - text, 8, 0.6, "버튼은 다음 줄 사이 8")
          const dt = await t.rect('[data-testid="v-button"] dt')
          const dd = await t.rect('[data-testid="v-button"] .kui-detail-text')
          // 이름 셀과 값 셀은 같은 여백(8) 안에서 첫 줄이 시작한다
          t.near(dt.y + 8, dd.y, 0.6, "이름과 첫 줄이 같은 높이")
        },
      "행 끝 글 링크(75)는 이동 — 자바스크립트 없이도 · 포커스 링(UC-44-06)":
        noJs(async (t) => {
          // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
          await t.page.goto(`${t.base}/parts/detail-list`, {
            waitUntil: "load",
          })
          const link = t.page.locator(
            '[data-testid="v-action"] .kui-detail-action a'
          )
          await link.focus()
          t.eq(
            await link.evaluate((e) => getComputedStyle(e).outlineWidth),
            "2px",
            "고리"
          )
          await link.click()
          await t.page.waitForURL(/edit=address/)
        }),
      "긴 값 줄바꿈 · 넘침 0 · 360 · 320(UC-44-05)": async (t) => {
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w}`)
        }
      },
      "stack은 639에서 한 열 · 640에서 두 열 · two는 639에서도 두 열(UC-44-07)":
        async (t) => {
          await t.open()
          const cols = (id) =>
            t.page
              .locator(`[data-testid="${id}"]`)
              .evaluate(
                (e) => getComputedStyle(e).gridTemplateColumns.split(" ").length
              )
          t.eq(await cols("stack-639"), 1, "stack 639")
          t.eq(await cols("stack-640"), 2, "stack 640")
          t.eq(await cols("two-639"), 2, "two 639")
          const dt = await t.rect('[data-testid="stack-639"] dt')
          const dd = await t.rect('[data-testid="stack-639"] dd')
          t.ok(dd.y >= dt.bottom - 0.5, "이름 아래 값")
        },
      "columns — 640부터 세 열 · 639는 한 열씩 · 넷은 900부터 네 열 · 899는 둘(05 30-21 · UC-44-08)":
        async (t) => {
          await t.open()
          const cols = (id) =>
            t.page
              .locator(`[data-testid="${id}"]`)
              .evaluate(
                (e) => getComputedStyle(e).gridTemplateColumns.split(" ").length
              )
          t.eq(await cols("col-640"), 3, "640")
          t.eq(await cols("col-639"), 1, "639")
          t.eq(await cols("col-900"), 4, "900")
          t.eq(await cols("col-899"), 2, "899")
          t.eq(
            await css(
              t,
              '[data-testid="col-640"] .kui-detail-row',
              "paddingTop"
            ),
            "12px",
            "셀 여백 12"
          )
          t.eq(
            await css(t, '[data-testid="col-640"] .kui-detail-row', "rowGap"),
            "4px",
            "이름과 값 사이 4"
          )
        },
      "bare 사이 16 · 6 · nameWidth가 같으면 값의 시작이 같은 세로줄(UC-44-09)":
        async (t) => {
          await t.open()
          t.eq(await css(t, '[data-testid="bare"]', "columnGap"), "16px", "16")
          t.eq(await css(t, '[data-testid="bare"]', "rowGap"), "6px", "6")
          const a = await t.rect('[data-testid="fixed-a"] dd')
          const b = await t.rect('[data-testid="fixed-b"] dd')
          const ab = await t.rect('[data-testid="fixed-a"]')
          const bb = await t.rect('[data-testid="fixed-b"]')
          t.near(a.x - ab.x, b.x - bb.x, 0.5, "값 시작")
        },
      "dl · dt · dd로 읽힘 · 자식 DetailRow도 같음 · 0행 · 인쇄에서 숨기는 행(UC-44-01 · 10 · 11)":
        async (t) => {
          await t.open()
          t.eq(
            await t.page
              .locator('[data-testid="values"]')
              .evaluate((e) => e.tagName),
            "DL",
            "dl"
          )
          t.eq(
            await t.page.locator('[data-testid="values"] dt').count(),
            9,
            "자식 행"
          )
          t.eq(
            await t.page
              .locator('[data-testid="empty"] .kui-empty-title')
              .textContent(),
            "표시할 항목이 없습니다",
            "0줄"
          )
          await t.page.emulateMedia({ media: "print" })
          const memo = t.page
            .locator('[data-testid="auto-out"] .kui-detail-row')
            .nth(4)
          t.eq(
            await memo.evaluate((e) => getComputedStyle(e).display),
            "none",
            "배송 메모 감춤"
          )
          t.ok(
            await t.page
              .locator('[data-testid="auto-out"] .kui-detail-row')
              .nth(3)
              .isVisible(),
            "나머지는 있음"
          )
        },
    },
  },
  {
    slug: "totals-list",
    tests: {
      "값 오른쪽 끝이 같음 · 고른 너비 · 합계 크기 · 선 위아래 8(UC-45-01 · 07)":
        async (t) => {
          for (const [d, b, s] of [
            ["compact", "14px", "16px"],
            ["regular", "16px", "18px"],
            ["roomy", "16px", "20px"],
          ]) {
            await t.open({ density: d })
            const rights = await t.page
              .locator('[data-testid="basic"] .kui-totals-value')
              .evaluateAll((a) =>
                a
                  .slice(0, 4)
                  .map((e) => Math.round(e.getBoundingClientRect().right))
              )
            t.eq(new Set(rights).size, 1, `${d} 오른쪽 끝`)
            t.eq(
              await css(
                t,
                '[data-testid="basic"] .kui-totals-value',
                "fontVariantNumeric"
              ),
              "tabular-nums",
              "고른 너비"
            )
            t.eq(
              await css(
                t,
                '[data-testid="basic"] .kui-totals-value',
                "fontSize"
              ),
              b,
              `${d} 값 --b`
            )
            const tot = '[data-testid="basic"] [data-total] .kui-totals-value'
            t.eq(await css(t, tot, "fontSize"), s, `${d} 합계 --s`)
            t.eq(await css(t, tot, "fontWeight"), "600", "600")
            t.eq(
              await css(t, '[data-testid="basic"] [data-total]', "paddingTop"),
              "8px",
              "선 아래 8"
            )
            t.eq(
              await css(t, '[data-testid="basic"]', "rowGap"),
              "8px",
              "행 사이 · 선 위 8"
            )
          }
          const r = await t.page
            .locator('[data-testid="basic"]')
            .evaluate((e) => [
              e.tagName,
              e.querySelectorAll("dt").length,
              e.lastElementChild.querySelector("dt").textContent,
            ])
          t.eq(r, ["DL", 4, "합계"], "dl · 합계가 마지막 짝(UC-45-02)")
          t.ok(
            (await t.rect('[data-testid="basic"] .kui-totals-note')).y >
              (
                await t.rect(
                  '[data-testid="basic"] [data-total] .kui-totals-name'
                )
              ).y,
            "보조 행은 합계 아래"
          )
        },
      "360 · 320 — 큰 금액 넘침 0 · 이름과 겹치면 값이 다음 줄 오른쪽 · 금액 안에서 끊기지 않음(UC-45-04)":
        async (t) => {
          await t.open()
          for (const w of [360, 320]) {
            const box = await t.rect(`[data-testid="big-${w}"]`)
            const vals = t.page.locator(
              `[data-testid="big-${w}"] .kui-totals-value`
            )
            for (let i = 0; i < 3; i++) {
              const v = await vals.nth(i).boundingBox()
              t.ok(v.x + v.width <= box.right + 0.5, `${w} ${i} 넘침`)
              t.near(v.x + v.width, box.right, 0.6, `${w} ${i} 오른쪽 끝`)
              t.ok(v.height < 30, `${w} ${i} 한 줄`)
            }
          }
          const name = await t.rect('[data-testid="big-320"] .kui-totals-name')
          const val = await t.rect('[data-testid="big-320"] .kui-totals-value')
          t.ok(val.y >= name.bottom - 0.5, "긴 이름이면 값이 다음 줄")
        },
      "합계만이면 위 선 없음 · 다시 세는 중 높이 변화 0 · 행도 합계도 없으면 빈 글(UC-45-05 · 06 · 05 30-14)":
        async (t) => {
          await t.open()
          t.eq(
            await css(
              t,
              '[data-testid="alone"] [data-total]',
              "borderTopWidth"
            ),
            "0px",
            "선 없음"
          )
          const busy = await t.rect('[data-testid="busy"] [data-total]')
          const alone = await t.rect('[data-testid="alone"] [data-total]')
          t.ok(
            Math.abs(busy.h - 9 - alone.h) <= 0.5, // 선 위 여백 8 + 선 1
            `스피너로 행이 높아지지 않음 ${busy.h}`
          )
          t.eq(
            await t.page
              .locator('[data-testid="empty"] .kui-empty-title')
              .textContent(),
            "표시할 항목이 없습니다",
            "빈 글"
          )
        },
    },
  },
  {
    slug: "timeline",
    tests: {
      "점 8 강조색 · 잇는 선 2 border · 마지막 뒤 선 없음 · 때 --x muted 고른 너비(UC-46-01)":
        async (t) => {
          for (const [d, k] of Object.entries(K).map(([n, v]) => [
            n,
            `${v}px`,
          ])) {
            await t.open({ density: d, theme: "web" })
            const dot = '[data-testid="dots"] .kui-timeline-dot'
            t.eq((await t.rect(dot)).w, 8, "점 8")
            t.eq(
              await css(t, dot, "backgroundColor"),
              await t.token(dot, "accent"),
              "강조색(05 30-2)"
            )
            t.eq(
              await css(
                t,
                '[data-testid="dots"] .kui-timeline-item',
                "paddingBottom"
              ),
              k,
              `${d} 행 사이`
            )
          }
          const line = await t.page
            .locator('[data-testid="dots"] .kui-timeline-item')
            .first()
            .evaluate((e) => [
              getComputedStyle(e, "::after").borderLeftWidth,
              getComputedStyle(e, "::after").borderLeftColor,
            ])
          t.eq(
            line,
            ["2px", await t.token('[data-testid="dots"]', "border")],
            "잇는 선"
          )
          t.eq(
            await t.page
              .locator('[data-testid="dots"] .kui-timeline-item')
              .last()
              .evaluate((e) => getComputedStyle(e, "::after").content),
            "none",
            "마지막 뒤 없음"
          )
          t.eq(
            await t.page
              .locator('[data-testid="one"] .kui-timeline-item')
              .evaluate((e) => getComputedStyle(e, "::after").content),
            "none",
            "하나면 선 없음"
          )
          const when = '[data-testid="dots"] time'
          t.eq(
            await css(t, when, "color"),
            await t.token(when, "muted"),
            "때 muted"
          )
          t.eq(
            await css(t, when, "fontVariantNumeric"),
            "tabular-nums",
            "고른 너비"
          )
        },
      "넘긴 차례 그대로 · ol · 점과 선은 읽지 않음 · time dateTime · 되돌아감은 글로(UC-46-02 · 03 · 08)":
        async (t) => {
          await t.open()
          const a = await t.page
            .locator('[data-testid="dots"] .kui-timeline-text')
            .allTextContents()
          const b = await t.page
            .locator('[data-testid="reverse"] .kui-timeline-text')
            .allTextContents()
          t.eq(b, [...a].reverse(), "컴포넌트가 뒤집지 않음")
          const snap = await t.page
            .locator('[data-testid="dots"]')
            .ariaSnapshot()
          t.ok(/list "주문 진행 이력"/.test(snap), "이름 있는 목록")
          t.eq(
            await t.page
              .locator('[data-testid="dots"]')
              .evaluate((e) => e.tagName),
            "OL",
            "ol"
          )
          t.eq(
            await t.page
              .locator('[data-testid="dots"] .kui-timeline-mark')
              .first()
              .getAttribute("aria-hidden"),
            "true",
            "표시 감춤"
          )
          t.eq(
            await t.page
              .locator('[data-testid="dots"] time')
              .first()
              .getAttribute("datetime"),
            "2026-11-21T09:12:00+09:00",
            "ISO"
          )
          t.eq(
            await t.page
              .locator('[data-testid="dots"] time')
              .first()
              .textContent(),
            "2026.11.21 09:12",
            "보이는 날짜"
          )
          t.ok(
            /되돌아갔습니다 담당자 정정/.test(snap.replace(/\s+/g, " ")),
            "되돌아감 + 정정은 글로"
          )
        },
      "글 세 줄에서도 점이 첫 줄 가운데 · 넘침 0(UC-46-05)": async (t) => {
        await t.open()
        const dot = await t.rect('[data-testid="long"] .kui-timeline-dot')
        const text = await t.page
          .locator('[data-testid="long"] .kui-timeline-text')
          .first()
          .evaluate((e) => {
            const lh = parseFloat(getComputedStyle(e).lineHeight)
            return {
              top: e.getBoundingClientRect().top,
              lh,
              h: e.getBoundingClientRect().height,
            }
          })
        t.ok(text.h >= text.lh * 3 - 1, "세 줄 이상")
        t.near(dot.y + dot.h / 2, text.top + text.lh / 2, 0.6, "첫 줄 가운데")
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w}`)
        }
      },
      "활동 — 얼굴 = 88 Avatar text 정사각 · radius 8 · 바탕 accent-soft · 첫 글자 · 사람 이름 500 · 「누가」 없으면 점 · 빈 이름은 사람 그림(UC-46-06 · 05 30-22 · 05 잇기 둘째 54)":
        async (t) => {
          const FACE = '[data-testid="activity"] [data-slot="avatar"]'
          for (const [d, size] of [
            ["compact", 36],
            ["regular", 44],
            ["roomy", 44],
          ]) {
            await t.open({ density: d })
            const f = await t.rect(FACE)
            t.eq([f.w, f.h], [size, size], `${d} 얼굴`)
          }
          t.eq(
            await t.page.locator(FACE).first().getAttribute("data-size"),
            "text",
            "88 text"
          )
          t.eq(
            await t.page.locator(FACE).first().getAttribute("aria-hidden"),
            "true",
            "장식"
          )
          t.eq(
            await css(t, FACE, "backgroundColor"),
            await t.token('[data-testid="activity"]', "accent-soft"),
            "바탕 accent-soft"
          )
          t.eq(
            await css(t, FACE, "color"),
            await t.token('[data-testid="activity"]', "accent-soft-foreground"),
            "글 accent-soft-foreground"
          )
          t.eq(await css(t, FACE, "borderTopLeftRadius"), "8px", "radius 8")
          const faces = await avatarInitials(t.page.locator(FACE))
          t.eq(faces.slice(0, 2), ["김", "박"], "빈칸을 뗀 첫 글자")
          t.eq(
            await t.page
              .locator('[data-testid="activity"] .kui-timeline-item')
              .nth(2)
              .locator(".kui-timeline-dot")
              .count(),
            1,
            "「누가」 없으면 점"
          )
          t.eq(
            await t.page
              .locator('[data-testid="activity"] .kui-timeline-item')
              .nth(3)
              .locator('[data-slot="avatar"] svg')
              .count(),
            1,
            "빈 이름은 사람 그림"
          )
          t.eq(
            await css(
              t,
              '[data-testid="activity"] .kui-timeline-who',
              "fontWeight"
            ),
            "500",
            "이름 500"
          )
          t.ok(
            /list "활동"/.test(
              await t.page.locator('[data-testid="activity"]').ariaSnapshot()
            ),
            "aria-labelledby"
          )
        },
      "0개는 기본 글 · 100개 모두(UC-46-04)": async (t) => {
        await t.open()
        t.eq(
          await t.page
            .locator('[data-testid="empty"] .kui-empty-title')
            .textContent(),
          "아직 기록이 없습니다.",
          "빈 글"
        )
        t.eq(
          await t.page.locator('[data-testid="many"] li').count(),
          100,
          "100"
        )
      },
      "자바스크립트 끔 — 글 · 때가 있음(UC-46-10)": noJs(async (t) => {
        // 하이드레이션 전: 자바스크립트 끔 — 서버 HTML · 브라우저 기본 동작을 검사한다
        await t.page.goto(`${t.base}/parts/timeline`, { waitUntil: "load" })
        t.eq(await t.page.locator('[data-testid="dots"] li').count(), 4, "줄")
        t.eq(
          await t.page
            .locator('[data-testid="empty"] .kui-empty-title')
            .textContent(),
          "아직 기록이 없습니다.",
          "서버의 기본 글"
        )
      }),
    },
  },
]
