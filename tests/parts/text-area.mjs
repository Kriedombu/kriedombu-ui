// 14 TextArea — 명세 14의 시험 줄과 유즈케이스 UC-14
import {
  beforeHydration,
  checkStates,
  control,
  described,
  lefts,
  liveLog,
  spyLive,
} from "../input-tools.mjs"
import { WAIT_MS } from "../lib.mjs"

/** 요소 글이 want가 될 때까지(쥔 시계를 옮긴 뒤 React가 그리기를 기다림) — 끝내 아니면 그 값으로 빨강 */
const textIs = async (t, id, want, what) => {
  await t.page
    .waitForFunction(
      ([i, w]) =>
        document.querySelector(`[data-testid="${i}"]`)?.textContent === w,
      [id, want],
      { timeout: WAIT_MS }
    )
    .catch(() => {})
  t.eq(await t.$(`@${id}`).textContent(), want, what)
}

const size = (loc) =>
  loc.evaluate((el) => ({
    h: el.getBoundingClientRect().height,
    scroll: el.scrollHeight - el.clientHeight,
  }))
/**
 * 브라우저가 스스로 거는 스크롤이 끝난 뒤의 scrollTop — 공용 t.settledScroll(그림 틀 둘 동안 같을 때 · 5초 넘으면 빨강).
 * 파이어폭스는 select() 뒤 다음 그림 틀에 선택 끝을 보이게 굴린다(잼 2026-11-29: select() 직후 0 → 첫 틀 전에 152).
 * 그 굴림보다 먼저 scrollTop을 넣으면 덮여 「스크롤: 152 ≠ 40」으로 흔들렸다
 */
const scrollTop = async (t, loc) => (await t.settledScroll(loc)).top

export default {
  slug: "text-area",
  tests: {
    "UC-14-01 최소 높이 96 · 112 · 112 · 네 줄이 스크롤 없이 · 위아래 8(테두리까지) · 좌우":
      async (t) => {
        for (const [d, h, px, two] of [
          ["compact", 96, "8px", 56],
          ["regular", 112, "12px", 64],
          ["roomy", 112, "12px", 64],
        ]) {
          await t.open({ density: d })
          const el = control(t, "memo")
          await el.fill("하나\n둘\n셋\n넷")
          t.eq(await size(el), { h, scroll: 0 }, `${d} 네 줄`)
          t.eq((await size(control(t, "two"))).h, two, `${d} 두 줄`)
          const box = '[data-testid="memo"] .kui-box'
          t.eq(
            [
              await t.css(box, "padding-top"),
              await t.css(box, "padding-bottom"),
              await t.css(box, "border-top-width"),
              await t.css(box, "padding-left"),
            ],
            ["7px", "7px", "1px", px],
            `${d} 여백`
          )
          await el.click()
          t.eq(await t.css(box, "outline-width"), "2px", "고리")
          t.eq(await t.css(box, "outline-offset"), "-1px", "띄움")
        }
        t.eq(
          await t.$("@memo-out").textContent(),
          JSON.stringify("하나\n둘\n셋\n넷"),
          "줄바꿈이 든 값"
        )
      },
    "UC-14-02 Enter는 줄을 바꾸고 폼을 내지 않음 · Tab은 다음 칸": async (
      t
    ) => {
      await t.open()
      await control(t, "memo").click()
      await t.page.keyboard.type("가")
      await t.page.keyboard.press("Enter")
      await t.page.keyboard.type("나")
      await t.page.keyboard.press("Tab")
      t.eq(await control(t, "memo").inputValue(), "가\n나", "값")
      t.eq(await t.$("@sent").textContent(), "0", "제출 0")
      t.ok(
        await control(t, "two").evaluate((x) => x === document.activeElement),
        "다음 칸"
      )
    },
    "UC-14-03 손잡이 — 세로로만 · 자라는 칸에는 없음 · 360에서 글을 가리지 않음":
      async (t) => {
        await t.page.setViewportSize({ width: 360, height: 800 })
        for (const d of ["compact", "regular", "roomy"]) {
          await t.open({ density: d })
          t.eq(
            await t.css('[data-testid="memo"] textarea', "resize"),
            "vertical",
            "세로"
          )
          t.eq(
            await t.css('[data-testid="grow"] textarea', "resize"),
            "none",
            "자람"
          )
          // 손잡이는 오른쪽 아래 15의 세모 — 글 상자 끝의 글자(줄 아래 빈자리까지)가 그 밖에 있다
          const m = await control(t, "memo").evaluate((el) => {
            const s = getComputedStyle(el)
            return (
              parseFloat(s.paddingRight) +
              1 +
              parseFloat(s.paddingBottom) +
              1 +
              (parseFloat(s.lineHeight) - parseFloat(s.fontSize)) / 2
            )
          })
          t.ok(m >= 16, `${d} 손잡이 ${m}`)
        }
        const el = control(t, "memo")
        const a = await el.boundingBox()
        if (t.engine === "chromium") {
          await el.scrollIntoViewIfNeeded()
          const b = await el.boundingBox()
          await t.page.mouse.move(b.x + b.width - 4, b.y + b.height - 4)
          await t.page.mouse.down()
          await t.page.mouse.move(b.x + b.width - 60, b.y + b.height + 60, {
            steps: 4,
          })
          await t.page.mouse.up()
          const c = await el.boundingBox()
          t.ok(c.height > a.height + 30, "늘어남")
          t.eq(c.width, a.width, "폭 그대로")
        }
      },
    "UC-14-04 자람 — 줄 추가 · 끝 줄바꿈 · 붙여 넣기 · 삭제, 안쪽 스크롤 0 · 보기 값과 높이 차 0":
      async (t) => {
        for (const [d, h, lh] of [
          ["compact", 32, 20],
          ["regular", 40, 24],
          ["roomy", 48, 24],
        ]) {
          await t.open({ density: d })
          const el = control(t, "grow")
          const same = async (what, want) => {
            const s = await size(el)
            t.eq(s, { h: want, scroll: 0 }, `${d} ${what}`)
            t.eq((await t.rect("@read")).h, want, `${d} ${what} 보기 값`)
          }
          await same("빈 값", h)
          await el.fill("경기도 성남시 분당구 판교로 1")
          await same("한 줄", h)
          await el.fill("하나\n둘")
          await same("두 줄", h + lh)
          await el.press("End")
          await el.focus()
          await t.page.keyboard.press("ControlOrMeta+ArrowDown")
          await t.page.keyboard.press("ControlOrMeta+End")
          await t.page.keyboard.press("Enter")
          t.eq((await size(el)).h, h + lh * 2, `${d} 끝 줄바꿈`)
          t.eq((await size(el)).scroll, 0, `${d} 끝 줄바꿈 스크롤`)
          await el.fill("1\n2\n3\n4\n5")
          await same("다섯 줄", h + lh * 4)
          await el.fill("")
          await same("모두 지움", h)
          const s3 = await size(control(t, "grow3"))
          t.eq(s3.h, lh * 4 + 16, `${d} 세 줄에서 자람`)
          t.eq(s3.scroll, 0, `${d} 세 줄 스크롤`)
        }
      },
    "UC-14-05 읽기 전용 — 글을 선택하고 스크롤할 수 있고 글쇠는 안 듦": async (
      t
    ) => {
      await t.open()
      const el = control(t, "s-readonly")
      const before = await el.inputValue()
      await el.click()
      t.ok(
        await el.evaluate((x) => x === document.activeElement),
        "초점을 받음"
      )
      await t.page.keyboard.type("z")
      t.eq(await el.inputValue(), before, "값 그대로")
      await el.evaluate((x) => x.select())
      t.ok(
        await el.evaluate((x) => x.selectionEnd - x.selectionStart > 20),
        "선택"
      )
      // 선택이 건 스크롤이 끝난 뒤에 굴리고, 굴린 자리가 그림 틀이 지나도 남는지 잰다
      await scrollTop(t, el)
      await el.evaluate((x) => (x.scrollTop = 40))
      t.eq(await scrollTop(t, el), 40, "스크롤")
      // 사람이 하는 스크롤(UC-14-05 마우스 사용자) — 맨 위에서 칸 위의 휠 120. 굴기 시작하기를 기다린 뒤(최대 2초 · 안 굴면 아래 단언이 빨강) 멈춘 자리를 잰다
      await el.evaluate((x) => (x.scrollTop = 0))
      t.eq(await scrollTop(t, el), 0, "휠 앞 맨 위")
      await el.hover()
      await t.page.mouse.wheel(0, 120)
      await t.page
        .waitForFunction((x) => x.scrollTop > 0, await el.elementHandle(), {
          timeout: WAIT_MS,
        })
        .catch(() => {})
      const wheeled = await scrollTop(t, el)
      t.ok(wheeled > 0, `휠 스크롤: ${wheeled}`)
    },
    "UC-14-06 상태와 겹침 — 네 테마 × 세 밀도": async (t) => {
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
        "disabled-invalid",
      ])
    },
    "UC-14-07 · 08 필수를 비우고 냄 — 초점 · 한 번 · 저장 중 읽기 전용 · 거절 뒤 글 그대로":
      async (t) => {
        // 견본의 저장 흉내 0.5초(setTimeout) · 첫 오류 칸 초점(requestAnimationFrame) — 쥔 시계로
        await t.openHeld()
        await spyLive(t, "reason")
        await t.$("@save").click()
        await t.tick(400)
        // 읽는 자리에 들어갈 글이 있으면 그려지도록
        await t.frames(2)
        const el = control(t, "reason")
        t.ok(await el.evaluate((x) => x === document.activeElement), "초점")
        t.eq(await described(el), "사유를 입력해 주십시오", "설명")
        t.eq(await el.getAttribute("aria-required"), "true", "필수")
        t.eq(await liveLog(t), [], "live 없음")
        await el.fill("첫 줄\n둘째 줄")
        // 저장 중은 잠깐이라 누르기 전에 지켜본다(기계가 바쁘면 100을 기다려 보는 사이 놓친다)
        await el.evaluate((x) => {
          new MutationObserver(() => {
            if (x.readOnly) window.__pending = [x.readOnly, x.disabled]
          }).observe(x, { attributes: true })
        })
        await t.$("@save").click()
        await t.page.waitForFunction(() => window.__pending, null, {
          timeout: WAIT_MS,
        })
        t.eq(
          await t.page.evaluate(() => window.__pending),
          [true, false],
          "저장 중 읽기 전용"
        )
        await t.tick(800)
        await textIs(t, "reject", "저장하지 못했습니다", "거절")
        t.eq(await el.inputValue(), "첫 줄\n둘째 줄", "글 그대로")
        await el.press("End")
        await t.page.keyboard.type("!")
        t.ok((await el.inputValue()).includes("!"), "다시 고칠 수 있음")
      },
    "UC-14-09 붙기 전에 친 두 줄이 남고 onChange 한 번 · 자란 높이": async (
      t
    ) => {
      await beforeHydration(t, "text-area", async () => {
        await control(t, "early").click()
        await t.page.keyboard.type("가나")
        await t.page.keyboard.press("Enter")
        await t.page.keyboard.type("다라")
      })
      t.eq(
        await t.$("@early-out").textContent(),
        JSON.stringify(["가나\n다라", 1]),
        "값과 알림"
      )
      t.eq(await size(control(t, "early")), { h: 52, scroll: 0 }, "두 줄 높이")
    },
    "UC-14-10 긴 글 — 360 · 320 넘침 0 · 영문 낱말이 칸 안에서 줄을 바꿈 · 아래 글 맞춤":
      async (t) => {
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          const el = control(t, "long-en")
          t.eq(
            await el.evaluate((x) => x.scrollWidth - x.clientWidth),
            0,
            `${w} 칸 안 가로 스크롤`
          )
          t.eq(
            await t.css('[data-testid="memo"] textarea', "font-size"),
            "14px",
            "휴대폰 14"
          )
        }
        for (const d of ["compact", "regular", "roomy"]) {
          await t.open({ density: d })
          const l = await lefts(t, "memo")
          t.eq(l.text, l.note, `${d} 왼쪽 차 0`)
        }
      },
    "UC-14-11 조합 중 자람 · 밀도와 다크를 바꿔도 글과 초점이 남음 · 움직임 없음":
      async (t) => {
        await t.open()
        const el = control(t, "grow")
        await el.focus()
        if (t.engine === "chromium") {
          const cdp = await t.page.context().newCDPSession(t.page)
          for (const s of ["ㅇ", "아", "안"])
            await cdp.send("Input.imeSetComposition", {
              text: s,
              selectionStart: s.length,
              selectionEnd: s.length,
            })
          t.eq(await el.inputValue(), "안", "조합")
          await cdp.send("Input.insertText", { text: "안녕\n하세요" })
        } else await el.fill("안녕\n하세요")
        t.eq((await size(el)).h, 52, "두 줄")
        await t.page.evaluate(() => {
          document.querySelector(".kui-scope").dataset.density = "roomy"
          document.querySelector(".kui-scope").dataset.theme = "dark"
        })
        t.eq((await size(el)).h, 72, "넉넉 두 줄")
        t.eq(await el.inputValue(), "안녕\n하세요", "글")
        t.ok(await el.evaluate((x) => x === document.activeElement), "초점")
        t.ok(
          ["0s", "all"].includes(
            await t.css('[data-testid="grow"] textarea', "transition-duration")
          ) ||
            (await t.css(
              '[data-testid="grow"] textarea',
              "transition-property"
            )) === "none",
          "움직임 없음"
        )
      },
    "자라는 칸과 글자 수 — 자라도 칸 아래 오른쪽(UC-23-10)": async (t) => {
      await t.open()
      const el = control(t, "grow-count")
      await el.fill("하나\n둘\n셋")
      const a = await el.boundingBox()
      const c = await t.rect('[data-testid="grow-count"] .kui-char-count')
      t.ok(c.y >= a.y + a.height, "칸 아래")
      t.near(c.right, a.x + a.width - 9, 0.5, "오른쪽 여백 --i-px + 1")
    },
  },
}
