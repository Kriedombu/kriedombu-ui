// 61 LeaveGuard — 명세 50의 테스트 케이스 · UC-61
import { beforeHydration, control } from "../input-tools.mjs"
import { openAxe } from "../open-axe.mjs"
import { NEW_TAB_TIMEOUT, WAIT_MS } from "../lib.mjs"
import {
  comeFrom,
  count,
  focusIs,
  gone,
  hydrated,
  named,
  num,
  path,
  settle,
} from "../overlay-lib.mjs"

const ASK = '[data-leave="screen"]'
const STAY = `${ASK} [data-slot="confirm-cancel"]`
const GO = `${ASK} [data-slot="confirm-action"]`
const asked = async (t) => {
  await t.page.locator(ASK).waitFor({ state: "visible", timeout: WAIT_MS })
  await settle(t)
}
const noAsk = async (t, what) => {
  await t.wait(400)
  t.eq(await t.page.locator(ASK).count(), 0, `${what} 안내 0`)
}
/** 앞 화면(목차) → 이 데모. 뒤로 갈 곳이 같은 문서에 있다 */
const start = async (t) => {
  await comeFrom(t, "leave-guard")
  await hydrated(t, '[data-testid="a"] [data-testid="a-save"]')
}
const dirty = async (t, id = "a") => {
  await t.$(`@${id}-memo`).fill("요청")
  await t.wait(100)
}
const stay = async (t) => {
  await t.$(STAY).click()
  await gone(t, "confirm-dialog")
}
const back = (t) => t.page.evaluate(() => history.back())
/** 61이 더한 기록 항목을 제거하는 뒤로 가기를 0.3초 늦춘다(느린 기기 · 웹킷의 비동기 순서를 굳힘) */
const slowBack = (t) =>
  t.page.evaluate(() => {
    const real = history.back.bind(history)
    history.back = () => void setTimeout(real, 300)
  })
const forward = (t) => t.page.evaluate(() => history.forward())
const atStart = (t) => t.page.waitForURL(`${t.base}/`)
const here = (t, what) => t.eq(path(t), "/parts/leave-guard", `${what} 주소`)

export default [
  {
    slug: "leave-guard",
    tests: {
      "바꾼 채 링크 — 질문 다이얼로그 · 글 · 그림 · 색 · 버튼으로만(UC-61-01 · 04)":
        async (t) => {
          await t.open({ theme: "web" })
          await hydrated(t, '[data-testid="to-mark"]')
          await dirty(t)
          await t.$("@to-mark").click()
          await asked(t)
          here(t, "이동 안 함")
          const n = await named(t, ASK)
          t.eq(
            [n.role, n.name, n.description],
            [
              "alertdialog",
              "이 화면을 떠나시겠습니까?",
              "입력한 내용이 사라집니다.",
            ],
            "글"
          )
          t.eq(
            await t.page.locator(`${ASK} button`).allInnerTexts(),
            ["계속 입력", "떠나기"],
            "버튼"
          )
          t.eq(
            await t
              .$(`${ASK} [data-slot="status-icon"]`)
              .getAttribute("data-kind"),
            "warning",
            "느낌표"
          )
          t.eq((await t.rect(`${ASK} [data-slot="status-icon"]`)).w, 20, "20")
          t.eq(
            await t.css(GO, "background-color"),
            await t.token(GO, "action"),
            "action"
          )
          await t.page.keyboard.press("Escape")
          await t.page.mouse.click(4, 4)
          await t.wait(250)
          t.eq(await t.page.locator(ASK).count(), 1, "Esc · 바깥 막힘")
          await t.$(GO).click()
          await t.page.waitForURL("**/parts/mark")
        },
      "안 바꿈 · 되돌린 값 · 저장 뒤 — 0번(UC-61-02)": async (t) => {
        await t.open()
        await hydrated(t, '[data-testid="to-mark"]')
        await t.$("@to-mark").click()
        await t.page.waitForURL("**/parts/mark")
        await t.open()
        await hydrated(t, '[data-testid="to-mark"]')
        await t.$("@a-name").fill("박서준")
        await t.$("@a-name").fill("김민지")
        await t.$("@to-mark").click()
        await t.page.waitForURL("**/parts/mark")
        await t.open()
        await hydrated(t, '[data-testid="a-save"]')
        await dirty(t)
        await t.$("@a-save").click()
        await t.$("@to-mark").click()
        await t.page.waitForURL("**/parts/mark")
        await noAsk(t, "저장 뒤")
      },
      "계속 입력 — 주소와 값 그대로 · 포커스는 누른 링크(UC-61-03)": async (
        t
      ) => {
        await t.open()
        await hydrated(t, '[data-testid="to-mark"]')
        await dirty(t)
        await t.$("@to-mark").click()
        await asked(t)
        await stay(t)
        here(t, "계속")
        t.eq(await t.$("@a-memo").inputValue(), "요청", "값")
        await focusIs(t, "to-mark")
      },
      "계속 입력 뒤 포커스는 한 번만 옴 · 그사이 사람이 옮긴 포커스를 빼앗지 않음(05 56 · 102)":
        async (t) => {
          await t.open()
          await hydrated(t, '[data-testid="to-mark"]')
          for (const when of ["다이얼로그가 빠지자마자", "돌아온 바로 뒤"]) {
            await dirty(t)
            await t.$("@to-mark").click()
            await asked(t)
            // 사람이 옮기는 때를 굳힌다 — 다이얼로그가 문서에서 빠진 그 순간(되돌림 앞) · 링크에 돌아온 그 순간(다음 프레임 앞)
            await t.page.evaluate((w) => {
              const link = document.querySelector('[data-testid="to-mark"]')
              const name = document.querySelector('[data-testid="a-name"]')
              window.__arrive = 0
              window.__arriveOff?.()
              const count = () => window.__arrive++
              link.addEventListener("focus", count)
              window.__arriveOff = () =>
                link.removeEventListener("focus", count)
              if (w === "돌아온 바로 뒤")
                link.addEventListener(
                  "focus",
                  () => queueMicrotask(() => name.focus()),
                  { once: true }
                )
              else {
                const mo = new MutationObserver(() => {
                  if (document.querySelector('[data-leave="screen"]')) return
                  mo.disconnect()
                  name.focus()
                })
                mo.observe(document.body, { childList: true, subtree: true })
              }
            }, when)
            await stay(t)
            // 되돌림이 늦게 한 번 더 올 수 있는 동안(60프레임) 본다
            await t.page.evaluate(
              () =>
                new Promise((r) => {
                  let k = 0
                  requestAnimationFrame(function tick() {
                    if (++k >= 60) r()
                    else requestAnimationFrame(tick)
                  })
                })
            )
            await focusIs(t, "a-name", `${when} 옮긴 포커스`)
            t.eq(
              await t.page.evaluate(() => window.__arrive),
              when === "돌아온 바로 뒤" ? 1 : 0,
              `${when} 링크에 온 포커스 수`
            )
            here(t, when)
          }
        },
      "뒤로 → 계속 입력 → 다시 뒤로 → 떠나기 — 한 번에 앞 화면 · 헛도는 뒤로 0(UC-61-05)":
        async (t) => {
          await start(t)
          await dirty(t)
          await back(t)
          await asked(t)
          here(t, "물음")
          t.eq(await t.$("@a-memo").inputValue(), "요청", "값")
          await stay(t)
          here(t, "계속")
          await focusIs(t, "a-memo", "마지막 필드")
          await back(t)
          await asked(t)
          await t.$(GO).click()
          await atStart(t)
          await t.wait(300)
          t.eq(path(t), "/", "앞 화면에 머묾")
          await forward(t)
          await t.page.waitForURL("**/parts/leave-guard")
          await hydrated(t, '[data-testid="a-save"]')
          await noAsk(t, "앞으로 다시 들어옴")
        },
      "묻는 동안 앞으로 가기 — 다시 떠나기면 앞 화면(UC-61-06)": async (t) => {
        await start(t)
        await dirty(t)
        await back(t)
        await asked(t)
        await forward(t)
        await t.wait(300)
        here(t, "앞으로")
        t.eq(await t.page.locator(ASK).count(), 1, "안내 하나")
        await t.$(GO).click()
        await atStart(t)
      },
      "새 탭 · 보조 키 · 내려받기 · 해시 · 같은 주소 — 묻지 않음(UC-61-07)":
        async (t) => {
          await t.open()
          await hydrated(t, '[data-testid="to-mark"]')
          await dirty(t)
          const [tab] = await Promise.all([
            t.page.context().waitForEvent("page", { timeout: NEW_TAB_TIMEOUT }),
            t.$("@to-tab").click(),
          ])
          await tab.close()
          await noAsk(t, "새 탭")
          const [tab2] = await Promise.all([
            // 새 탭이 생길 때까지 — 시각 한도로 끊지 않는다(36 UC-36-06과 같음)
            t.page.context().waitForEvent("page", { timeout: NEW_TAB_TIMEOUT }),
            t.$("@to-mark").click({ modifiers: ["ControlOrMeta"] }),
          ])
          await tab2.close()
          await noAsk(t, "보조 키")
          await Promise.all([
            t.page.waitForEvent("download"),
            t.$("@to-file").click(),
          ])
          await noAsk(t, "내려받기")
          await t.$("@to-hash").click()
          await noAsk(t, "해시")
          t.eq(new URL(t.page.url()).hash, "#moves", "해시로 옮김")
          await t.$("@to-same").click()
          await noAsk(t, "같은 주소")
          here(t, "그대로")
          t.eq(await t.$("@a-memo").inputValue(), "요청", "값")
          // 해시 뒤에 링크로 떠나도 묻는다
          await t.$("@to-mark").click()
          await asked(t)
        },
      "새로고침 — 바뀐 때만 브라우저 경고(UC-61-08)": async (t) => {
        await t.open()
        await hydrated(t, '[data-testid="a-save"]')
        const seen = []
        t.page.on("dialog", (d) => {
          seen.push(d.type())
          void d.accept()
        })
        await t.page.reload()
        await hydrated(t, '[data-testid="a-save"]')
        t.eq(seen, [], "안 바꿈")
        await dirty(t)
        await t.page.reload()
        t.eq(seen, ["beforeunload"], "바꿈")
      },
      "버튼 · 메뉴 항목으로 옮김 — 같은 안내 · 메뉴가 닫힌 뒤(UC-61-09)":
        async (t) => {
          await t.open()
          await hydrated(t, '[data-testid="to-leave"]')
          await dirty(t)
          await t.$("@to-leave").click()
          await asked(t)
          t.eq(await num(t, "moved"), "0", "묻는 동안 안 옮김")
          await stay(t)
          await focusIs(t, "to-leave")
          await t.$("@menu").click()
          await t.page.getByRole("menu").waitFor()
          await t.page.getByRole("menuitem", { name: "다른 화면으로" }).click()
          await asked(t)
          t.eq(await t.page.getByRole("menu").count(), 0, "메뉴는 닫힘")
          await stay(t)
          await focusIs(t, "menu", "메뉴 버튼으로")
          here(t, "그대로")
          await t.$("@to-leave").click()
          await asked(t)
          await t.$(GO).click()
          await t.page.waitForURL("**/parts/mark")
          t.eq(await num(t, "moved").catch(() => "gone"), "gone", "옮김")
        },
      "저장하고 옮김 → 뒤로 → 앞으로 — 제자리(UC-61-10)": async (t) => {
        await start(t)
        await dirty(t)
        await t.$("@a-done").click()
        await t.page.waitForURL("**/parts/mark")
        await noAsk(t, "묻지 않음")
        await back(t)
        await t.page.waitForURL("**/parts/leave-guard")
        await forward(t)
        await t.page.waitForURL("**/parts/mark")
        await back(t)
        await t.page.waitForURL("**/parts/leave-guard")
        await back(t)
        await atStart(t)
      },
      "폼 둘 — 하나만 바뀌어도 묻고 안내는 하나 · 둘 다 저장하면 0(UC-61-11)":
        async (t) => {
          await t.open()
          await hydrated(t, '[data-testid="b-save"]')
          await dirty(t, "b")
          await t.$("@to-mark").click()
          await asked(t)
          t.eq(await count(t, "confirm-dialog"), 1, "하나")
          await stay(t)
          await dirty(t, "a")
          await t.$("@a-save").click()
          await t.$("@to-mark").click()
          await asked(t)
          await stay(t)
          await t.$("@b-save").click()
          await t.$("@to-mark").click()
          await t.page.waitForURL("**/parts/mark")
        },
      "바뀐 값이 되돌아감 · 저장하고 머묾 — 더한 칸을 제거하고 화면 전환 0 · 뒤로가 헛돌지 않음(UC-61-12)":
        async (t) => {
          await start(t)
          const len = await t.page.evaluate(() => history.length)
          await dirty(t)
          t.eq(
            await t.page.evaluate(() => history.length),
            len + 1,
            "칸을 더함"
          )
          await t.$("@a-memo").fill("")
          await t.wait(400)
          here(t, "되돌림")
          t.eq(await t.$("@a-name").inputValue(), "김민지", "화면 그대로")
          await dirty(t)
          await t.$("@a-save").click()
          await t.wait(400)
          here(t, "머묾")
          t.eq(await num(t, "a-saved"), "1", "화면 그대로")
          await back(t)
          await atStart(t)
        },
      "안내 끄기(release) — 묻지 않음 · 조절된 폼(UC-61-12)": async (t) => {
        await t.open()
        await hydrated(t, '[data-testid="a-release"]')
        await dirty(t)
        await t.$("@a-release").click()
        await t.$("@controlled").fill("제목")
        await t.$("@to-mark").click()
        await asked(t)
        await stay(t)
        await t.$("@controlled-save").click()
        await t.wait(200)
        await t.$("@to-mark").click()
        await t.page.waitForURL("**/parts/mark")
      },
      "조절된 폼 — 저장 뒤 다시 바꾸면 다시 물음": async (t) => {
        await t.open()
        await hydrated(t, '[data-testid="controlled-save"]')
        await t.$("@controlled").fill("제목")
        await t.$("@controlled-save").click()
        await t.$("@controlled").fill("다시")
        await t.$("@to-mark").click()
        await asked(t)
      },
      "체크칸을 켠 것도 바뀐 것": async (t) => {
        await t.open()
        await hydrated(t, '[data-testid="to-mark"]')
        await t.page
          .locator('[data-testid="a"] [data-slot="checkbox"]')
          .getByText("메일 받기")
          .click()
        await t.$("@to-mark").click()
        await asked(t)
      },
      "formRef 패턴 · 안에서 조절되는 필드(13 Field) — 바꾸면 묻고 · 되돌리면 0 · 저장 뒤에는 저장한 값이 처음 값":
        async (t) => {
          const name = (t) => control(t, "early")
          await t.open()
          await hydrated(t, '[data-testid="c-save"]')
          await name(t).fill("박서준")
          await t.$("@to-mark").click()
          await asked(t)
          await stay(t)
          await name(t).fill("김민지")
          await t.$("@to-mark").click()
          await t.page.waitForURL("**/parts/mark")
          await t.open()
          await hydrated(t, '[data-testid="c-save"]')
          await name(t).fill("박서준")
          await t.$("@c-save").click()
          await t.wait(100)
          t.eq(await num(t, "c-saved"), "1", "저장")
          await name(t).fill("김민지")
          await t.$("@to-mark").click()
          await asked(t)
          await stay(t)
          await name(t).fill("박서준")
          await t.$("@to-mark").click()
          await t.page.waitForURL("**/parts/mark")
        },
      "formRef 패턴 · 선택 필드(31) — 입력 사건 없이 바뀐 값도 뒤로 가기에 묻는다 · 되돌리면 칸을 제거":
        async (t) => {
          await start(t)
          const len = await t.page.evaluate(() => history.length)
          const pick = async (label) => {
            await t.page.locator('[data-testid="c-kind"] button').click()
            await t.page.getByRole("option", { name: label }).click()
            await t.page.waitForFunction(
              () => !document.querySelector('[role="listbox"]')
            )
            await t.wait(100)
          }
          await pick("봉투")
          t.eq(
            await t.page.evaluate(() => history.length),
            len + 1,
            "칸을 더함"
          )
          await back(t)
          await asked(t)
          here(t, "물음")
          await stay(t)
          await pick("상자")
          await t.wait(300)
          here(t, "되돌림")
          await back(t)
          await atStart(t)
        },
      "formRef 패턴 · 하이드레이션 전에 친 글도 바뀐 것(05 20-5)": async (
        t
      ) => {
        await beforeHydration(t, "leave-guard", async () => {
          // 웹킷은 하이드레이션 전(스크립트를 막은 동안) 클릭의 「멈춘 요소」 기다림이 끝나지 않는다 — 포커스로
          await control(t, "early").focus()
          await t.type("님")
        })
        const v = await control(t, "early").inputValue()
        t.ok(v.includes("님") && v !== "김민지", `이어받은 글 ${v}`)
        await hydrated(t, '[data-testid="to-mark"]')
        await t.$("@to-mark").click()
        await asked(t)
      },
      "저장하고 옮김(done replace) — 제거하는 뒤로 가기가 느려도(0.3초) 제거한 뒤 옮겨 폼으로 되돌아가지 않음 · 뒤로는 앞 화면":
        async (t) => {
          await start(t)
          await control(t, "early").fill("박서준")
          await t.wait(100)
          await slowBack(t)
          await t.$("@c-done").click()
          await t.page.waitForURL("**/parts/mark")
          // 제거하는 뒤로 가기(비동기)가 옮긴 뒤에 오면 폼으로 되돌아간다 — 1초(제거의 끝)를 넘겨 본다
          await t.wait(1200)
          t.eq(path(t), "/parts/mark", "옮긴 화면에 머묾")
          await noAsk(t, "묻지 않음")
          await back(t)
          await atStart(t)
        },
      "제거하는 중에 누른 링크 — 되돌린 바로 뒤 링크는 제거한 뒤에 옮김(뒤로 가기가 느려도 0.3초)":
        async (t) => {
          await start(t)
          await control(t, "early").fill("박서준")
          await t.wait(100)
          await slowBack(t)
          await control(t, "early").fill("김민지")
          await t.$("@to-mark").click()
          await t.page.waitForURL("**/parts/mark")
          await t.wait(1200)
          t.eq(path(t), "/parts/mark", "옮긴 화면에 머묾")
          t.eq(
            await t.page.locator('[data-testid="c"]').count(),
            0,
            "그린 화면도 옮긴 화면"
          )
          await noAsk(t, "묻지 않음")
        },
      "어드민 글로 덮음(UC-61-13)": async (t) => {
        await t.open({ copy: "admin" })
        await hydrated(t, '[data-testid="to-mark"]')
        await dirty(t)
        await t.$("@to-mark").click()
        await asked(t)
        t.eq(
          await t.page.locator(`${ASK} button`).allInnerTexts(),
          ["계속 작성", "나가기"],
          "버튼"
        )
        t.eq(
          await t.page.locator(ASK).getByText("떠나기").count(),
          0,
          "기본 글 없음"
        )
      },
      "입력 창 안의 바뀐 값 · 처리 중 — 뒤로는 막음": async (t) => {
        await start(t)
        await t.$("@dialog").click()
        await t.page.locator('[data-slot="form-dialog"]').waitFor()
        await t.$("@in-dialog").fill("이름")
        await t.page.keyboard.press("Enter")
        await t.wait(100)
        await back(t)
        await t.wait(300)
        here(t, "막음")
        t.eq(await t.page.locator(ASK).count(), 0, "처리 중은 묻지도 않음")
        await gone(t, "form-dialog")
        await t.wait(400)
        await back(t)
        await atStart(t)
      },
      "너비 360 · 320 — 가운데 · 넘침 0 · 두 버튼 같은 너비(UC-61-14)": async (
        t
      ) => {
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          await hydrated(t, '[data-testid="to-mark"]')
          await dirty(t)
          await t.$("@to-mark").click()
          await asked(t)
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          const d = await t.rect(ASK)
          t.near(d.x + d.w / 2, w / 2, 1, "가운데")
          t.near((await t.rect(STAY)).w, (await t.rect(GO)).w, 0.6, "같은 너비")
        }
      },
      "열린 채 axe": openAxe(async (t) => {
        await hydrated(t, '[data-testid="to-mark"]')
        await dirty(t)
        await t.$("@to-mark").click()
        await asked(t)
      }),
    },
  },
]
