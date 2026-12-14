// 13 Field · 폼 템플릿 — 명세 20의 0절 · 13의 테스트 케이스와 유즈케이스 UC-13
import { ABSENT_MS, K, WAIT_MS, setLook } from "../lib.mjs"
import {
  axName,
  beforeHydration,
  checkStates,
  control,
  described,
  lefts,
  liveLog,
  liveSaid,
  spyLive,
} from "../input-tools.mjs"

/** 데모의 저장 흉내 0.6초(setTimeout)를 쥔 시계로 옮긴 뒤 — 보낸 수 · 성공 수가 want가 될 때까지(React 그리기). 끝내 아니면 읽는 위치에서 실패 */
const outIs = (t, want) =>
  t.page
    .waitForFunction(
      (w) => document.querySelector('[data-testid="out"]')?.textContent === w,
      want,
      { timeout: WAIT_MS }
    )
    .catch(() => {})
/** 쥔 시계를 옮긴 뒤 — 그 필드 안에 포커스가 올 때까지 */
const focusIn = (t, id) =>
  t.page
    .waitForFunction(
      (i) =>
        document
          .querySelector(`[data-testid="${i}"]`)
          ?.contains(document.activeElement),
      id,
      { timeout: WAIT_MS }
    )
    .catch(() => {})

export default [
  {
    slug: "field",
    tests: {
      "밀도마다 필드 32 · 40 · 48 · 글 · 좌우, 버튼과 같은 높이": async (t) => {
        for (const [d, h, fs, px, x] of [
          ["compact", 32, "14px", "8px", "12px"],
          ["regular", 40, "16px", "12px", "14px"],
          ["roomy", 48, "16px", "12px", "14px"],
        ]) {
          await t.open({ density: d })
          const box = '[data-testid="who"] .kui-box'
          t.eq((await t.rect(box)).h, h, `${d} 높이`)
          t.eq(await t.css(box, "font-size"), fs, `${d} 글`)
          t.eq(await t.css(box, "padding-left"), px, `${d} 좌우`)
          t.eq(await t.css(box, "box-shadow"), "none", `${d} 그림자`)
          t.eq(
            await t.css('[data-testid="who"] label', "font-size"),
            x,
            `${d} 라벨`
          )
          t.eq(
            await t.css('[data-testid="who"] .kui-field-note', "font-size"),
            x,
            `${d} 아래 글`
          )
          t.eq((await t.rect("@kb-end")).h, h, `${d} 버튼`)
          t.eq(await t.css("@who", "row-gap"), "8px", `${d} 사이`)
        }
        await t.page.setViewportSize({ width: 360, height: 800 })
        await t.open()
        t.eq(
          await t.css('[data-testid="who"] .kui-box', "font-size"),
          "14px",
          "휴대폰에서도 14"
        )
      },
      "UC-13-01 올림 · 라벨 클릭 · 빈 영역 · 포커스 링 · 글자마다 onChange":
        async (t) => {
          await t.open({ theme: "web" })
          const box = '[data-testid="who"] .kui-box'
          await t.$(box).hover()
          t.eq(
            await t.css(box, "border-top-color"),
            await t.token("@who", "muted"),
            "올림 테두리"
          )
          const label = t.$('[data-testid="who"] label')
          const lb = await label.boundingBox()
          const rb = await t.rect("@who")
          t.ok(lb.width < rb.w / 2, "라벨 너비는 글 길이")
          await t.page.mouse.click(rb.right - 4, lb.y + lb.height / 2)
          t.ok(
            !(await control(t, "who").evaluate(
              (el) => el === document.activeElement
            )),
            "빈 영역을 눌러도 포커스 없음"
          )
          await label.click()
          t.ok(
            await control(t, "who").evaluate(
              (el) => el === document.activeElement
            ),
            "라벨을 누르면 포커스"
          )
          await t.page.evaluate(() => document.activeElement.blur())
          await t.$(box).click()
          t.eq(
            [
              await t.css(box, "outline-width"),
              await t.css(box, "outline-offset"),
              await t.css(box, "outline-style"),
              await t.css(box, "outline-color"),
              await t.css(box, "border-top-color"),
            ],
            [
              "2px",
              "-1px",
              "solid",
              await t.token("@who", "focus"),
              await t.token("@who", "field-border"),
            ],
            "마우스로 눌러도 고리"
          )
          await t.type("김담당")
          t.eq(await t.$("@calls").textContent(), "김|김담|김담당", "글자마다")
          t.eq(
            await t.css(box, "color"),
            await t.token("@who", "foreground"),
            "값 색"
          )
        },
      "UC-13-02 접근 가능한 이름에 별표 없음 · 필수는 aria-required · 한 폼에 표시 하나":
        async (t) => {
          await t.open()
          const req = control(t, "req")
          t.eq(await req.getAttribute("aria-required"), "true", "aria-required")
          t.eq(await req.getAttribute("required"), null, "브라우저 필수 없음")
          t.ok(
            await t.page
              .locator('[data-testid="req"]')
              .getByRole("textbox", { name: "받는 분", exact: true })
              .count(),
            "이름(플레이라이트)"
          )
          const name = await axName(t, req)
          if (name !== null) t.eq(name, "받는 분", "이름(브라우저)")
          const star = (id) =>
            t
              .$(`[data-testid="${id}"] label`)
              .evaluate((el) => getComputedStyle(el, "::after").content)
          t.ok(
            /^"\*"\s*\/\s*""$/.test(await star("req")),
            "별표의 대체 글 비움"
          )
          t.eq(await star("quiet"), "none", "hideRequiredMark")
          t.eq(
            await control(t, "quiet").getAttribute("aria-required"),
            "true",
            "감춰도 필수"
          )
          t.eq(
            await t.$('[data-testid="opt-star"] label').innerText(),
            "배송 요청",
            "별표 폼에서는 (선택) 감춤"
          )
          t.eq(await star("req-opt"), "none", "(선택) 폼에서는 별표 감춤")
          t.eq(
            await t.$('[data-testid="opt"] label').innerText(),
            "배송 요청 (선택)",
            "(선택)"
          )
        },
      "UC-13-03 Tab — 읽기 전용은 가고 비활성은 건너뜀 · 키 안 듦 · Enter는 폼을 한 번":
        async (t) => {
          await t.open()
          await control(t, "kb-1").focus()
          await t.page.keyboard.press("Enter")
          t.eq(await t.$("@sent").textContent(), "1", "제출 1회")
          await t.page.keyboard.press("Tab")
          t.ok(
            await control(t, "kb-2").evaluate(
              (el) => el === document.activeElement
            ),
            "읽기 전용"
          )
          t.eq(
            await t.css('[data-testid="kb-2"] .kui-box', "outline-width"),
            "2px",
            "읽기 전용의 고리"
          )
          await t.type("zzz")
          t.eq(await control(t, "kb-2").inputValue(), "A", "키 안 듦")
          await t.page.keyboard.press("Tab")
          t.eq(await t.focused(), "kb-end", "비활성을 건너뜀")
        },
      "UC-13-04 오류 → 주의 → 도움말, 라벨 색은 그대로 · 설명이 함께 바뀜 · 바로 바뀜":
        async (t) => {
          await t.open({ theme: "web" })
          const el = control(t, "sw")
          const fg = await t.token("@sw", "foreground")
          t.eq(await described(el), "오류 글입니다.", "오류 설명")
          t.eq(await el.getAttribute("aria-invalid"), "true", "aria-invalid")
          t.eq(await t.css('[data-testid="sw"] label', "color"), fg, "라벨")
          await t.$("@sw-next").click()
          t.eq(await described(el), "주의 글입니다.", "주의 설명")
          t.eq(await el.getAttribute("aria-invalid"), null, "오류 아님")
          await t.$("@sw-next").click()
          t.eq(await described(el), "도움말입니다.", "도움말 설명")
          t.eq(
            await t.css('[data-testid="sw"] .kui-field-note', "color"),
            await t.token("@sw", "muted"),
            "도움말 색"
          )
          await t.$("@sw-next").click()
          t.eq(await described(el), "오류 글입니다.", "다시 오류")
          const n = await t.rect('[data-testid="sw"] .kui-field-note')
          await t.wait(400)
          t.eq(
            await t.rect('[data-testid="sw"] .kui-field-note'),
            n,
            "전환 없음"
          )
        },
      "UC-13-05 상태 표 0-3과 겹침 — 네 테마 × 세 밀도의 값": async (t) => {
        await checkStates(t, [
          "plain",
          "invalid",
          "warning",
          "readonly",
          "disabled",
          "pending",
          "invalid-warning",
          "invalid-readonly",
          "warning-readonly",
          "invalid-warning-readonly",
          "disabled-invalid",
          "disabled-warning",
        ])
      },
      "올림은 오류 · 주의 · 읽기 전용 · 비활성의 선을 덮지 않음(05 20-4)":
        async (t) => {
          await t.open({ theme: "web" })
          for (const [n, role] of [
            ["invalid", "danger"],
            ["warning", "warning-soft-foreground"],
            ["readonly", "border"],
            ["disabled", "field-border"],
            ["warning-readonly", "warning-soft-foreground"],
          ]) {
            const box = `[data-testid="s-${n}"] .kui-box`
            await t.$(box).hover({ force: true })
            t.eq(
              await t.css(box, "border-top-color"),
              await t.token(`@s-${n}`, role),
              n
            )
          }
        },
      "aria-readonly · 비활성 · 저장 중의 속성": async (t) => {
        await t.open()
        for (const [n, ro, dis] of [
          ["readonly", true, false],
          ["warning-readonly", true, false],
          ["pending", true, false],
          ["disabled", false, true],
        ]) {
          const el = control(t, `s-${n}`)
          t.eq(await el.evaluate((x) => x.readOnly), ro, `${n} 읽기 전용`)
          t.eq(await el.isDisabled(), dis, `${n} 비활성`)
        }
      },
      "UC-13-06 첫 오류 필드로 포커스 · 한 번만 읽음(낼 때는 live 아님)":
        async (t) => {
          await t.open()
          // 앞서 들렀다 떠난 필드(b)의 오류도 낼 때 생긴 것이면 읽지 않는다
          await control(t, "b").focus()
          await t.page.keyboard.press("Tab")
          await spyLive(t, "a")
          await t.$("@save").click()
          await t.wait(500)
          t.eq(
            await t.page
              .locator('[data-testid="form"] [data-field-live]')
              .allTextContents(),
            ["", "", ""],
            "다른 필드도 읽지 않음"
          )
          t.ok(
            await control(t, "a").evaluate(
              (el) => el === document.activeElement
            ),
            "첫 필드"
          )
          t.eq(
            await described(control(t, "a")),
            "받는 분을 입력해 주십시오",
            "설명"
          )
          t.eq(await liveLog(t), [], "live로 다시 읽지 않음")
          await control(t, "a").fill("김담당")
          await t.$("@save").click()
          await t.wait(200)
          t.ok(
            await control(t, "b").evaluate(
              (el) => el === document.activeElement
            ),
            "다음 오류 필드"
          )
        },
      "필드를 떠날 때 생긴 오류는 한 번 읽음(05 20-2)": async (t) => {
        // 읽기는 SETTLE 150(setTimeout) 뒤 — 쥔 시계로
        await t.openHeld()
        await spyLive(t, "email")
        await control(t, "email").focus()
        await t.type("abc")
        await t.page.keyboard.press("Tab")
        await t.tick(500)
        t.eq(await liveSaid(t), ["이메일 형식이 아닙니다."], "읽은 글")
        t.eq(
          await described(control(t, "email")),
          "이메일 형식이 아닙니다.",
          "설명"
        )
      },
      "UC-13-09 오류 안 링크 — Tab으로 닿고 설명에 이어짐 · 고리 · 24": async (
        t
      ) => {
        await t.open()
        await control(t, "taken").focus()
        t.ok(
          /이미 가입된 이메일입니다\..*로그인 · 비밀번호 재설정/.test(
            await described(control(t, "taken"))
          ),
          "설명에 링크 글"
        )
        await t.page.keyboard.press("Tab")
        // 웹킷은 기본으로 링크를 Tab으로 건너뛴다(맥 설정) — 포커스는 줄 수 있다
        const link = t.$('[data-testid="taken"] a')
        if (t.engine === "webkit") await link.focus()
        // 포커스가 건 스크롤이 멈출 때까지(웹킷 · 파이어폭스는 다음 프레임에 굴림 — check:test-waits ⑪)
        await t.still(":focus", { frames: 3 })
        t.eq(await t.focused(), "로그인", "링크")
        t.eq(
          await t.css('[data-testid="taken"] a', "outline-width"),
          "2px",
          "고리"
        )
        t.eq(
          await t.css('[data-testid="taken"] a', "font-weight"),
          "600",
          "굵기"
        )
        t.eq(
          await t.css('[data-testid="taken"] a', "text-underline-offset"),
          "4px",
          "밑줄 띄움"
        )
        t.ok((await link.boundingBox()).height >= 24, "터치 영역")
        const [a, b] = await t.page
          .locator('[data-testid="taken"] a')
          .evaluateAll((x) => x.map((y) => y.getBoundingClientRect().top))
        t.eq(a, b, "링크끼리 한 줄")
      },
      "UC-13-10 전화 — 자판 · 20자에서 막힘 · 하이픈 없이 지나감 · 오류로 바뀌어도 위치 그대로":
        async (t) => {
          await t.open()
          const el = control(t, "phone")
          t.eq(
            [await el.getAttribute("type"), await el.getAttribute("inputmode")],
            ["tel", "tel"],
            "자판"
          )
          await el.click()
          await t.type("0123456789012345678901")
          t.eq((await el.inputValue()).length, 20, "20자")
          const before = await t.rect("@phone")
          await t.$("@phone-go").click()
          await t.wait(150)
          t.eq((await t.rect("@phone")).h, before.h, "오류로 바뀌어도 높이")
          t.ok(
            await el.evaluate((x) => x === document.activeElement),
            "오류 필드 포커스"
          )
          await el.fill("01000000000")
          await t.$("@phone-go").click()
          t.eq(
            await t.$("@phone-ok").textContent(),
            "접수할 수 있는 번호입니다.",
            "지나감"
          )
        },
      "UC-13-11 긴 글 — 360 · 320 넘침 0 · 오류 아이콘은 첫 줄 · 아래 글 맞춤":
        async (t) => {
          for (const w of [360, 320]) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open()
            t.eq(await t.overflow(), 0, `${w} 넘침`)
          }
          for (const [d, inset] of [
            ["compact", 9],
            ["regular", 13],
            ["roomy", 13],
          ]) {
            await t.open({ density: d })
            const l = await lefts(t, "who")
            t.eq(l.text, l.note, `${d} 왼쪽 차 0`)
            t.eq(l.note - (await t.rect("@who")).x, inset, `${d} 들여쓰기`)
            const m = await t
              .$('[data-testid="long-err"] .kui-field-note')
              .evaluate((n) => {
                const i = n.querySelector("svg").getBoundingClientRect()
                const s = n.querySelector(".kui-field-note-text")
                const r = document.createRange()
                r.selectNodeContents(s)
                const lines = [...r.getClientRects()]
                const lh = parseFloat(getComputedStyle(n).lineHeight)
                return {
                  w: i.width,
                  mid: i.top + i.height / 2 - n.getBoundingClientRect().top,
                  lh,
                  lines: lines.length,
                  same: new Set(lines.map((x) => x.left)).size,
                  gap: lines[0].left - i.right,
                }
              })
            t.eq(
              [m.w, m.mid, m.same, m.gap],
              [14, m.lh / 2, 1, 4],
              `${d} 아이콘`
            )
            t.ok(m.lines > 1, `${d} 여러 줄`)
          }
        },
      "UC-13-12 하이드레이션 전에 친 글이 남고 onChange 한 번": Object.assign(
        async (t) => {
          await beforeHydration(t, "field", async () => {
            await control(t, "early").click()
            await t.type("서울")
          })
          t.eq(await control(t, "early").inputValue(), "서울", "글")
          t.eq(await t.$("@early-out").textContent(), "서울|1", "알림")
          t.eq(await t.$("@calls").textContent(), "", "치지 않은 필드는 0회")
        }
      ),
      "UC-13-13 한글 조합 — 끊기지 않음 · 한도는 조합이 끝날 때": async (t) => {
        await t.open()
        const el = control(t, "limit")
        if (t.engine === "chromium") {
          await el.focus()
          const cdp = await t.page.context().newCDPSession(t.page)
          for (const s of ["ㅇ", "아", "안"])
            await cdp.send("Input.imeSetComposition", {
              text: s,
              selectionStart: s.length,
              selectionEnd: s.length,
            })
          t.eq(await el.inputValue(), "안", "조합 중 글")
          await cdp.send("Input.insertText", { text: "안녕" })
          t.eq(await el.inputValue(), "안녕", "확정")
          await cdp.send("Input.insertText", { text: "하세요요요" })
          t.eq(await el.inputValue(), "안녕하세요", "한도에서 막힘")
        } else {
          await el.fill("안녕하세")
          // 조합 중에는 막지 않고 끝날 때 자른다
          await el.evaluate((x) => {
            const set = Object.getOwnPropertyDescriptor(
              HTMLInputElement.prototype,
              "value"
            ).set
            x.dispatchEvent(
              new CompositionEvent("compositionstart", { bubbles: true })
            )
            set.call(x, "안녕하세요요요")
            x.dispatchEvent(new InputEvent("input", { bubbles: true }))
          })
          t.eq(await el.inputValue(), "안녕하세요요요", "조합 중")
          await el.evaluate((x) =>
            x.dispatchEvent(
              new CompositionEvent("compositionend", { bubbles: true })
            )
          )
          await t.wait(50)
          t.eq(await el.inputValue(), "안녕하세요", "끝나면 자름")
        }
        // 막힌 글자 때문에 글자 위치가 끝으로 튀지 않음
        await el.evaluate((x) => {
          x.focus()
          x.setSelectionRange(2, 2)
        })
        await t.type("z")
        await t.wait(30)
        t.eq(
          await el.evaluate((x) => [x.value, x.selectionStart]),
          ["안녕하세요", 2],
          "막힌 뒤 글자 위치"
        )
      },
      "UC-13-14 포커스가 있는 채 밀도 · 다크를 바꿔도 값과 포커스가 남음":
        async (t) => {
          await t.open()
          await control(t, "who").click()
          await t.type("김담당")
          for (const [d, h] of [
            ["roomy", 48],
            ["regular", 40],
          ]) {
            await setLook(
              t.page,
              { density: d, theme: "dark" },
              { on: ".kui-scope" }
            )
            t.eq((await t.rect('[data-testid="who"] .kui-box')).h, h, d)
            t.eq(await control(t, "who").inputValue(), "김담당", "값")
            t.ok(
              await control(t, "who").evaluate(
                (el) => el === document.activeElement
              ),
              "포커스"
            )
          }
        },
      "강제 색상 — 테두리와 포커스 링이 보이고 오류는 × + 글": Object.assign(
        async (t) => {
          if (t.engine === "webkit") return // 웹킷은 강제 색상을 흉내 내지 못한다
          await t.open()
          const box = '[data-testid="who"] .kui-box'
          t.eq(await t.css(box, "border-top-width"), "1px", "테두리")
          await t.$(box).click()
          t.eq(await t.css(box, "outline-style"), "solid", "고리")
          t.ok(
            await t
              .$('[data-testid="s-invalid"] .kui-field-note svg')
              .isVisible(),
            "×"
          )
        },
        { context: { forcedColors: "active" } }
      ),
      "루트에 id · data-slot, 오류의 첫 포커스 위치는 입력": async (t) => {
        await t.open()
        t.eq(await t.$("@who").getAttribute("data-slot"), "field", "slot")
        t.eq(
          await t.page
            .locator('[data-testid="who"] [data-focus-target]')
            .evaluate((el) => el.tagName),
          "INPUT",
          "포커스 위치"
        )
        t.ok(
          await t.page
            .getByRole("textbox", { name: "메모", exact: true })
            .count(),
          "aria-label만 있는 필드의 이름"
        )
      },
      "W2 판정 5-1 필드 너비 — full 1/1 · half (부모 − --k) ÷ 2 · quarter (부모 − 3 --k) ÷ 4 · 필드 상자도 같은 너비 · 부모 400 아래 1/1 · 세 밀도":
        async (t) => {
          // 부모 안쪽 너비 대비 — 틈 --k를 넣고 계산한 비율(20 0-1). 부모가 400 아래면 1/1
          const want = (box, k, w) =>
            box < 400
              ? box
              : w === "half"
                ? (box - k) / 2
                : w === "quarter"
                  ? (box - 3 * k) / 4
                  : box
          for (const [vw, d] of [
            [1280, "compact"],
            [1280, "regular"],
            [1280, "roomy"],
            [360, "compact"],
          ]) {
            await t.page.setViewportSize({ width: vw, height: 900 })
            await t.open({ density: d })
            const k = K[d]
            const box = (await t.rect("@width-box")).w
            t.eq((await t.rect("@w-full")).w, box, `${vw} ${d} 기본 1/1`)
            for (const [id, w] of [
              ["w-half", "half"],
              ["w-quarter", "quarter"],
              ["w-textarea", "half"],
              ["w-amount", "quarter"],
              ["w-password", "half"],
              ["w-select", "quarter"],
            ]) {
              t.eq(
                await t.$(`@${id}`).getAttribute("data-width"),
                w,
                `${id} 속성`
              )
              const at = `${vw} ${d} ${id}`
              t.near((await t.rect(`@${id}`)).w, want(box, k, w), 0.5, at)
              // 필드 상자도 루트를 따라 줄어든다(라벨 · 아래 글과 같은 너비)
              const inner = await t
                .$(`@${id}`)
                .evaluate(
                  (el) =>
                    el
                      .querySelector(
                        ".kui-input-group, .kui-select-trigger, .kui-grow, .kui-box"
                      )
                      .getBoundingClientRect().width
                )
              t.near(inner, want(box, k, w), 0.5, `${at} 필드 상자`)
            }
            t.eq((await t.rect("@w-narrow")).w, 200, `${vw} ${d} 좁은 부모 1/1`)
            // 임계값 — 부모 399는 1/1 · 400은 비율
            for (const p of [399, 400]) {
              const half = (await t.rect(`@w-${p}-half`)).w
              const quarter = (await t.rect(`@w-${p}-quarter`)).w
              t.near(half, want(p, k, "half"), 0.5, `${d} 부모 ${p} 1/2`)
              t.near(quarter, want(p, k, "quarter"), 0.5, `${d} 부모 ${p} 1/4`)
            }
          }
        },
      "W2 판정 5-1 폼 필드 그룹 — 이어진 1/2 둘 · 1/2 + 1/4 둘 · 1/4 넷이 한 줄(틈 --k 포함 끝이 맞음) · 1/1은 한 줄 · 그룹 400 아래 모두 1/1":
        async (t) => {
          for (const d of ["compact", "roomy"]) {
            await t.open({ density: d })
            const k = K[d]
            const m = await t.page.evaluate(() => {
              const r = (id) =>
                document
                  .querySelector(`[data-testid="${id}"]`)
                  .getBoundingClientRect()
              const g = r("width-grid")
              const ids = [
                "g-h1",
                "g-h2",
                "g-h3",
                "g-q1",
                "g-q2",
                "g-q3",
                "g-q4",
                "g-q5",
                "g-q6",
                "g-full",
                "n-h1",
                "n-h2",
                "n-q1",
              ]
              return {
                g: { left: g.left, right: g.right, w: g.width },
                n: r("width-grid-399").width,
                f: Object.fromEntries(
                  ids.map((id) => {
                    const b = r(id)
                    return [
                      id,
                      { top: b.top, left: b.left, right: b.right, w: b.width },
                    ]
                  })
                ),
              }
            })
            const { g, f } = m
            const rows = [
              ["g-h1", "g-h2"],
              ["g-h3", "g-q1", "g-q2"],
              ["g-q3", "g-q4", "g-q5", "g-q6"],
              ["g-full"],
            ]
            for (const [i, row] of rows.entries()) {
              const at = `${d} 행 ${i + 1}`
              for (const id of row)
                t.near(f[id].top, f[row[0]].top, 0.5, `${at} ${id} 같은 행`)
              t.near(f[row[0]].left, g.left, 0.5, `${at} 왼쪽 끝`)
              t.near(
                f[row.at(-1)].right,
                g.right,
                0.5,
                `${at} 오른쪽 끝(틈 포함)`
              )
              for (const [j, id] of row.entries())
                if (j)
                  t.near(
                    f[id].left - f[row[j - 1]].right,
                    k,
                    0.5,
                    `${at} ${id} 앞 틈 --k`
                  )
              if (i)
                t.ok(f[row[0]].top > f[rows[i - 1][0]].top, `${at} 다음 행`)
            }
            t.near(f["g-h1"].w, (g.w - k) / 2, 0.5, `${d} 1/2 너비`)
            t.near(f["g-q3"].w, (g.w - 3 * k) / 4, 0.5, `${d} 1/4 너비`)
            t.near(f["g-full"].w, g.w, 0.5, `${d} 1/1 너비`)
            // 그룹 399 — 모두 한 줄씩 1/1
            t.near(m.n, 399, 0.5, `${d} 좁은 그룹 399`)
            for (const id of ["n-h1", "n-h2", "n-q1"])
              t.near(f[id].w, 399, 0.5, `${d} 좁은 ${id} 1/1`)
            t.ok(
              f["n-h2"].top > f["n-h1"].top && f["n-q1"].top > f["n-h2"].top,
              `${d} 좁은 그룹 세로로`
            )
          }
        },
    },
  },
  {
    slug: "form-frame",
    tests: {
      "결정 198 ③ 자바스크립트 끔 · action 없는 폼 — 눌러도 · Enter도 보내지 않음 · 주소 그대로 · 값 그대로 · 버튼은 aria-disabled(모양 그대로)":
        async (t, { ctx }) => {
          // 하이드레이션 전(끝내 붙지 않음): 자바스크립트 끔 — 서버 그림의 method="dialog"가 브라우저 기본 제출(지금 주소로 GET)을 막는가
          const off = await ctx.browser().newContext({
            javaScriptEnabled: false,
            locale: "ko-KR",
          })
          try {
            const page = await off.newPage()
            // 하이드레이션 전: 자바스크립트 끔 — 끝내 하이드레이션되지 않는 페이지의 서버 그림 · 브라우저 기본 제출을 검사한다
            await page.goto(`${t.base}/parts/form-frame`, { waitUntil: "load" })
            const frame = page.locator('[data-testid="frame"]')
            t.eq(
              await frame.getAttribute("method"),
              "dialog",
              "하이드레이션 전 method"
            )
            const save = page.locator('[data-testid="save"]')
            t.eq(
              await save.getAttribute("aria-disabled"),
              "true",
              "aria-disabled"
            )
            t.eq(
              await save.evaluate((el) => getComputedStyle(el).opacity),
              "1",
              "흐리지 않음"
            )
            const who = page.locator('[data-testid="who"] input')
            await who.fill("김담당")
            // 「없음」을 보는 기다림 — 일어나지 않아야 하는 이동을 ABSENT_MS 동안 기다려 본다
            const moved = page
              .waitForRequest((r) => r.isNavigationRequest(), {
                timeout: ABSENT_MS,
              })
              .then(
                (r) => `${r.method()} ${r.url()}`,
                () => null
              )
            await save.click({ force: true })
            await who.press("Enter")
            t.eq(await moved, null, "보낸 것 0(이동 없음)")
            t.eq(new URL(page.url()).search, "", "주소 그대로")
            t.eq(await who.inputValue(), "김담당", "값 그대로")
          } finally {
            await off.close()
          }
        },
      "UC-13-08 성공 — 폼 높이 변화 0 · 값 그대로": async (t) => {
        // 데모의 저장 흉내 0.6초(setTimeout) — 쥔 시계로(실제 0.9초로 기다리면 부하에서 타이머가 늦어 성공이 아직 없었다)
        await t.openHeld()
        await control(t, "who").fill("김담당")
        await control(t, "phone").fill("01000000000")
        const a = await t.rect("@frame")
        await t.$("@save").click()
        await t.tick(150)
        t.eq((await t.rect("@frame")).h, a.h, "저장 중 높이")
        await t.tick(900)
        await outIs(t, "1|1")
        t.eq((await t.rect("@frame")).h, a.h, "성공 뒤 높이")
        t.eq(await t.$("@out").textContent(), "1|1", "보냄 · 성공")
        t.eq(await control(t, "who").inputValue(), "김담당", "값")
      },
      "빈 폼 — 첫 오류 필드 포커스 · 브라우저 기본 검증 메시지 없음(noValidate) · 버튼은 막지 않음":
        async (t) => {
          await t.open()
          t.eq(await t.$("@frame").getAttribute("novalidate"), "", "noValidate")
          await t.$("@save").click()
          await t.wait(150)
          t.ok(
            await control(t, "who").evaluate(
              (el) => el === document.activeElement
            ),
            "첫 필드"
          )
          t.eq(await t.$("@out").textContent(), "0|0", "보내지 않음")
        },
      "일부만 채운 날짜 — 보내지 않고 그 필드에 포커스 · 다 지우면 보냄 · 앞 시도의 필드 오류는 막지 않음":
        async (t) => {
          // 데모의 저장 흉내 0.6초(setTimeout) — 쥔 시계로
          await t.openHeld()
          await control(t, "who").fill("김담당")
          await control(t, "phone").fill("01000000000")
          await t.$("@kind-칸 오류").click()
          await t.$("@save").click()
          await t.tick(900)
          t.eq(await t.$("@out").textContent(), "1|0", "칸 오류")
          await t.$("@kind-성공").click()
          const year = t.$('[data-testid="wish"] [role="spinbutton"] >> nth=0')
          await year.click()
          await t.type("2026", { delay: 10 })
          await t.$("@save").click()
          await t.tick(900)
          await focusIn(t, "wish")
          t.eq(await t.$("@out").textContent(), "1|0", "보내지 않음")
          t.ok(
            await t
              .$("@wish")
              .evaluate((el) => el.contains(document.activeElement)),
            "날짜 필드의 포커스"
          )
          t.eq(await t.$("@wish").getAttribute("data-invalid"), "true", "오류")
          await year.click()
          for (let k = 0; k < 4; k++) await t.page.keyboard.press("Backspace")
          await t.$("@save").click()
          await t.tick(900)
          await outIs(t, "2|1")
          t.eq(await t.$("@out").textContent(), "2|1", "보냄")
        },
      "거절 · 오류 · 성공 + 경고 — 늘 있는 라이브 리전에 알림 · 값 그대로":
        async (t) => {
          // 데모의 저장 흉내 0.6초(setTimeout) — 쥔 시계로(실제 0.9초로 기다리면 부하에서 타이머가 늦어 알림이 아직 없었다)
          await t.openHeld()
          const live = t.$('[data-testid="frame"] .kui-form-notice')
          t.eq(await live.getAttribute("aria-live"), "polite", "live")
          t.eq((await live.boundingBox())?.height ?? 0, 0, "비면 높이 0")
          await control(t, "who").fill("김담당")
          await control(t, "phone").fill("01000000000")
          for (const [k, text] of [
            ["거절", "저장하지 못했습니다"],
            ["오류", "연결이 끊겼습니다"],
            ["성공 + 경고", "알림은 보내지 못했습니다."],
          ]) {
            await t.$(`@kind-${k}`).click()
            await t.$("@save").click()
            await t.tick(900)
            await t.page
              .locator('[data-testid="frame"] .kui-form-notice', {
                hasText: text,
              })
              .waitFor({ timeout: WAIT_MS })
              .catch(() => {})
            t.ok((await live.textContent()).includes(text), `${k} 알림`)
            t.eq(await control(t, "who").inputValue(), "김담당", `${k} 값`)
          }
          await t.$("@kind-칸 오류").click()
          await t.$("@save").click()
          await t.tick(900)
          await focusIn(t, "who")
          t.ok(
            await control(t, "who").evaluate(
              (el) => el === document.activeElement
            ),
            "필드 오류의 포커스"
          )
        },
      "UC-13-07 저장 중 — 필드는 읽기 전용 · 모양 그대로 · 다시 내도 요청 1회":
        async (t) => {
          // 데모의 저장 흉내 0.6초(setTimeout) — 쥔 시계로. 다시 낸 Enter 둘이 저장 안에 드는지를 실제 시간에 맡기면 부하에서 저장 밖으로 나가 요청이 둘이 된다
          await t.openHeld({ theme: "web" })
          await control(t, "who").fill("김담당")
          await control(t, "phone").fill("01000000000")
          await control(t, "phone").press("Enter")
          await t.tick(100)
          t.eq(
            await control(t, "who").evaluate((x) => [x.readOnly, x.disabled]),
            [true, false],
            "읽기 전용"
          )
          t.eq(
            await t.css('[data-testid="who"] .kui-box', "background-color"),
            await t.token("@who", "surface"),
            "바탕 그대로"
          )
          await control(t, "phone").press("Enter")
          await control(t, "phone").press("Enter")
          await t.tick(1200)
          await outIs(t, "1|1")
          t.eq(await t.$("@out").textContent(), "1|1", "요청 1회")
        },
      "버튼 — 480은 꽉, 481은 글 길이 · 필드 사이 --k": async (t) => {
        await t.open()
        t.eq((await t.rect("@w-480")).w, 480, "480")
        t.ok((await t.rect("@w-481")).w < 200, "481")
        for (const [d, k] of Object.entries(K).map(([n, v]) => [n, `${v}px`])) {
          await t.open({ density: d })
          t.eq(await t.css("@frame", "row-gap"), k, `${d} 폼`)
          t.eq(await t.css("@sec", "row-gap"), k, `${d} 그룹`)
        }
      },
      "그룹의 필수 표시 — 폼에서 물려받고 그룹이 바꿈": async (t) => {
        await t.open()
        const star = (id) =>
          t
            .$(`[data-testid="${id}"] label`)
            .evaluate((el) => getComputedStyle(el, "::after").content)
        t.eq(await star("f1"), "none", "물려받음")
        t.eq(
          await t.$('[data-testid="f2"] label').innerText(),
          "부서 (선택)",
          "(선택)"
        )
        t.ok((await star("f3")).startsWith('"*"'), "그룹의 별표")
      },
    },
  },
]
