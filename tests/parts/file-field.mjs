// 20 FileField — 명세 20의 테스트 케이스와 유즈케이스 UC-20(필드) · 05 20-24 · 25
import {
  DENSITIES,
  THEMES,
  beforeHydration,
  described,
  liveLog,
  spyLive,
} from "../input-tools.mjs"
import { setLook } from "../lib.mjs"

const input = (t, id) =>
  t.page.locator(`[data-testid="${id}"] input[type="file"]`)
/**
 * 파일 창 — 테스트 내내 가로채기를 켜 둔다. waitForEvent마다 켜고 끄면 끄는 일과 켜는 일이 다음 클릭과 엇갈려
 * 창을 놓친다(부하에서 30초 기다림). by(act)는 act 뒤 창이 하나 오고 0.15초 동안 더 오지 않는지 본다
 */
const choosers = (t) => {
  let seen = 0
  t.page.on("filechooser", () => seen++)
  return {
    async by(act, what) {
      const n = seen
      await act()
      const until = Date.now() + 10000
      while (seen === n && Date.now() < until) await t.wait(20)
      await t.wait(150)
      t.eq(seen - n, 1, `${what} 창 하나`)
    },
  }
}
const zone = (t, id) => t.page.locator(`[data-testid="${id}"] .kui-file-zone`)
const status = (t, id) =>
  t.$(`[data-testid="${id}"] .kui-file-status`).textContent()
const remove = (t, id) =>
  t.page.locator(`[data-testid="${id}"] .kui-file-remove`)
const note = (t, id, kind) =>
  t.page
    .locator(`[data-testid="${id}"] .kui-field-note[data-kind="${kind}"]`)
    .allTextContents()
const pdf = (name = "사업자등록증.pdf", size = 1258291) => ({
  name,
  mimeType: "application/pdf",
  buffer: Buffer.alloc(size, 1),
})
const names = (t, id) =>
  input(t, id).evaluate((x) => [...x.files].map((f) => f.name))
const active = (loc) => loc.evaluate((x) => x === document.activeElement)
/** 파일을 끌어와 놓는다 — 사건을 만들어 세 엔진에서 같은 길로 */
const drag = (t, id, type, files = []) =>
  zone(t, id).evaluate(
    (el, [ev, list]) => {
      const dt = new DataTransfer()
      for (const f of list)
        dt.items.add(
          new File([new Uint8Array(f.size)], f.name, { type: f.type })
        )
      const e = new DragEvent(ev, {
        bubbles: true,
        cancelable: true,
        dataTransfer: dt,
      })
      if (!e.dataTransfer || e.dataTransfer.files.length !== list.length)
        Object.defineProperty(e, "dataTransfer", { value: dt })
      el.dispatchEvent(e)
      return e.defaultPrevented
    },
    [type, files]
  )
const PDF = { name: "끌어온.pdf", size: 2048, type: "application/pdf" }

export default {
  slug: "file-field",
  tests: {
    "UC-20-01 필드 어디를 눌러도 파일 창 하나 · 고른 앞뒤 필드 너비 · 최소 높이 58 · 66 · 74 · 버튼 너비 그대로":
      async (t) => {
        const files = choosers(t)
        for (const [d, h] of [
          ["compact", 58],
          ["regular", 66],
          ["roomy", 74],
        ]) {
          await t.open({ density: d })
          const z = await zone(t, "a").boundingBox()
          t.eq(z.height, h, `${d} 높이`)
          t.eq(await status(t, "a"), "선택한 파일 없음", `${d} 빈 글`)
          t.eq(
            await t.css('[data-testid="a"] .kui-file-status', "color"),
            await t.token("@a", "muted"),
            `${d} 보조 텍스트`
          )
          const b = await t.rect('[data-testid="a"] .kui-file-button')
          for (const [x, y] of [
            [z.x + 4, z.y + 4],
            [z.x + z.width / 2, z.y + h / 2],
            [b.x + b.w / 2, b.y + b.h / 2],
          ]) {
            await files.by(() => t.page.mouse.click(x, y), d)
          }
          await input(t, "a").setInputFiles(pdf())
          await t.wait(60)
          t.eq(await status(t, "a"), "사업자등록증.pdf (1.2MB)", `${d} 고른 글`)
          const z2 = await zone(t, "a").boundingBox()
          t.eq(
            [z2.x, z2.width, z2.height],
            [z.x, z.width, z.height],
            `${d} 필드 그대로`
          )
          const b2 = await t.rect('[data-testid="a"] .kui-file-button')
          t.eq(b2.w, b.w, `${d} 버튼 너비`)
          t.ok(
            (
              await t.$('[data-testid="a"] .kui-file-button').innerText()
            ).startsWith("변경"),
            `${d} 변경`
          )
          t.eq(
            await t.$("@log").textContent(),
            "[사업자등록증.pdf]",
            `${d} 알림 1회`
          )
          const r = await remove(t, "a").boundingBox()
          t.eq([r.width, r.height], [24, 24], `${d} × 24`)
          t.ok(r.x >= b2.right, `${d} ×가 버튼을 덮지 않음`)
        }
      },
    "UC-20-02 × — 창이 열리지 않고 값과 오류를 지우고 포커스는 파일 입력(고리는 필드)":
      async (t) => {
        await t.open()
        await input(t, "a").setInputFiles(pdf())
        let opened = 0
        t.page.on("filechooser", () => opened++)
        await remove(t, "a").click()
        await t.wait(150)
        t.eq(opened, 0, "창 0")
        t.eq(await status(t, "a"), "선택한 파일 없음", "비움")
        t.eq(await names(t, "a"), [], "입력 값")
        t.ok((await t.$("@log").textContent()).endsWith("[]"), "알림")
        t.ok(await active(input(t, "a")), "포커스")
        // 키보드로 지우면 고리가 필드에 보인다
        await input(t, "a").setInputFiles(pdf())
        await remove(t, "a").focus()
        await t.page.keyboard.press("Enter")
        await t.wait(60)
        t.eq(
          await zone(t, "a").evaluate((x) => [
            getComputedStyle(x).outlineWidth,
            getComputedStyle(x).outlineOffset,
            getComputedStyle(x).outlineStyle,
          ]),
          ["2px", "2px", "solid"],
          "고리"
        )
      },
    "UC-20-03 형식 → 크기 · 빈 파일 — 글 · 선 · setCustomValidity · 폼이 안 나감 · 한 번 읽음 · 앞 파일 유지":
      async (t) => {
        await t.open({ theme: "web" })
        await spyLive(t, "a")
        const bad = (name, mimeType, size) => ({
          name,
          mimeType,
          buffer: Buffer.alloc(size, 1),
        })
        for (const [f, m] of [
          [
            bad("큰글.txt", "text/plain", 3 * 1024 * 1024),
            "JPG · PNG · PDF 파일만 첨부할 수 있습니다 — 「큰글.txt」",
          ],
          [
            pdf("큰.pdf", 3 * 1024 * 1024),
            "2.0MB보다 큰 파일은 첨부할 수 없습니다 — 「큰.pdf」 3.0MB",
          ],
          [pdf("빈.pdf", 0), "빈 파일은 첨부할 수 없습니다 — 「빈.pdf」"],
        ]) {
          await input(t, "a").setInputFiles(f)
          await t.wait(80)
          t.eq(await note(t, "a", "error"), [m], m)
          t.eq(
            await input(t, "a").evaluate((x) => x.validationMessage),
            m,
            "setCustomValidity"
          )
          t.eq((await liveLog(t)).at(-1), m, "읽음")
          t.eq(
            await zone(t, "a").evaluate(
              (x) => getComputedStyle(x).borderTopColor
            ),
            await t.token("@a", "danger"),
            "선"
          )
          t.eq(
            await t.$("@a").getAttribute("data-invalid"),
            "true",
            "data-invalid"
          )
          await t.$("@save").click()
          t.eq(await t.$("@sent").textContent(), "", "폼이 안 나감")
        }
        t.eq((await liveLog(t)).length, 3, "한 번씩")
        t.eq(await t.$("@log").textContent(), "", "받지 않은 것은 알리지 않음")
        await input(t, "a").setInputFiles(pdf("맞는.pdf"))
        t.eq(await note(t, "a", "error"), [], "맞는 파일이면 풀림")
        await input(t, "a").setInputFiles(bad("틀린.txt", "text/plain", 10))
        await t.wait(60)
        t.eq(await names(t, "a"), ["맞는.pdf"], "앞 파일 유지")
        t.eq(
          await note(t, "a", "error"),
          ["JPG · PNG · PDF 파일만 첨부할 수 있습니다 — 「틀린.txt」"],
          "오류"
        )
      },
    "05 20-24 취소하면 앞 파일 유지 · 초기화하면 비움": async (t) => {
      await t.open()
      await input(t, "a").setInputFiles(pdf())
      // 취소는 빈 선택으로 온다
      await input(t, "a").setInputFiles([])
      await t.wait(60)
      t.eq(await names(t, "a"), ["사업자등록증.pdf"], "유지")
      t.eq(await note(t, "a", "error"), [], "오류 없음")
      await t.$("@reset").click()
      await t.wait(60)
      t.eq(await status(t, "a"), "선택한 파일 없음", "초기화")
    },
    "UC-20-04 필수 — 두 폼 다 popover 없이 글과 포커스 · current면 오류 없이 나감 · 앱의 오류보다 안쪽 오류":
      async (t) => {
        await t.open()
        await t.$("@save").click()
        await t.wait(80)
        t.eq(
          await note(t, "a", "error"),
          ["파일을 선택해 주십시오"],
          "브라우저 검증 폼"
        )
        t.ok(await active(input(t, "a")), "포커스")
        t.eq(await t.$("@sent").textContent(), "", "안 나감")
        await t.$("@many-save").click()
        await t.wait(80)
        t.eq(
          await note(t, "many", "error"),
          ["파일을 선택해 주십시오"],
          "noValidate 폼"
        )
        t.ok(await active(input(t, "many")), "noValidate 포커스")
        await input(t, "many").setInputFiles({
          name: "글.txt",
          mimeType: "text/plain",
          buffer: Buffer.from("a"),
        })
        await t.wait(60)
        t.eq(
          await note(t, "many", "error"),
          ["JPG · PNG · PDF 파일만 첨부할 수 있습니다 — 「글.txt」"],
          "안쪽 오류가 앞섬"
        )
        t.eq(
          await input(t, "s-current").getAttribute("required"),
          null,
          "current"
        )
        t.eq(
          await status(t, "s-current"),
          "업로드한 파일: 사업자등록증_나란상사_2026.pdf (1.2MB)",
          "current 글"
        )
        t.eq(await remove(t, "s-current").count(), 0, "current에는 × 없음")
      },
    "UC-20-05 · 06 Tab → 입력 → × · Space와 Enter로 창 · 이름은 라벨만 · 설명":
      async (t) => {
        await t.open()
        await input(t, "a").setInputFiles(pdf())
        await input(t, "a").focus()
        const tab = t.engine === "webkit" ? "Alt+Tab" : "Tab"
        await t.page.keyboard.press(tab)
        t.ok(await active(remove(t, "a")), "×")
        await t.page.keyboard.press(`Shift+${tab}`)
        t.ok(await active(input(t, "a")), "입력으로")
        const files = choosers(t)
        for (const k of ["Space", "Enter"]) {
          // 웹킷 · 파이어폭스의 Enter는 엔진마다 다르다 — 브라우저 기본 그대로
          if (k === "Enter" && t.engine !== "chromium") continue
          await input(t, "a").focus()
          await files.by(() => t.page.keyboard.press(k), k)
        }
        t.eq(
          await input(t, "a").evaluate((x) =>
            x
              .getAttribute("aria-labelledby")
              .split(" ")
              .map((i) => {
                const c = document.getElementById(i).cloneNode(true)
                c.querySelectorAll("[aria-hidden]").forEach((y) => y.remove())
                return c.textContent
              })
              .join("")
          ),
          "사업자등록증",
          "이름"
        )
        t.eq(
          await described(input(t, "a")),
          "사업자등록증.pdf (1.2MB) / JPG · PNG · PDF · 2MB까지",
          "설명"
        )
        t.eq(
          await remove(t, "a").getAttribute("aria-label"),
          "선택한 파일 삭제 — 사업자등록증",
          "×의 이름"
        )
        t.eq(
          await input(t, "aria").getAttribute("aria-label"),
          "라벨 없는 파일",
          "aria-label"
        )
      },
    "UC-20-07 끌어옴 — 2px 선 · 바탕 sel · 글 · 크기 그대로, 나가면 원래대로, 놓으면 폼 데이터에 실림":
      async (t) => {
        await t.open({ theme: "web" })
        const z = await zone(t, "a").boundingBox()
        await drag(t, "a", "dragenter", [PDF])
        await t.wait(60)
        t.eq(
          await zone(t, "a").evaluate((x) => [
            getComputedStyle(x).borderTopWidth,
            getComputedStyle(x).borderTopColor,
            getComputedStyle(x).backgroundColor,
          ]),
          [
            "2px",
            await t.token("@a", "foreground"),
            await t.token("@a", "sel"),
          ],
          "끌어온 때"
        )
        t.eq(await status(t, "a"), "여기에 놓으면 선택합니다", "글")
        const z2 = await zone(t, "a").boundingBox()
        t.eq([z2.width, z2.height], [z.width, z.height], "크기")
        await drag(t, "a", "dragleave")
        await t.wait(60)
        t.eq(await status(t, "a"), "선택한 파일 없음", "나감")
        await drag(t, "a", "dragenter", [PDF])
        t.ok(await drag(t, "a", "drop", [PDF]), "기본 동작 막음")
        await t.wait(80)
        t.eq(await status(t, "a"), "끌어온.pdf (2.0KB)", "놓음")
        t.eq(await names(t, "a"), ["끌어온.pdf"], "입력에 실림")
        await t.$("@save").click()
        t.eq(await t.$("@sent").textContent(), "끌어온.pdf:2048", "폼 데이터")
        t.eq(
          await drag(t, "s-nodrop", "dragenter", [PDF]),
          false,
          "acceptsDrop=false"
        )
        t.eq(await status(t, "s-nodrop"), "선택한 파일 없음", "바뀌지 않음")
      },
    "05 20-24 여럿 — 어긴 것만 거절 · 하나 필드에 여럿이면 첫 파일 + 글 · 폴더":
      async (t) => {
        await t.open()
        await drag(t, "many", "drop", [
          PDF,
          { name: "글.txt", size: 10, type: "text/plain" },
          { name: "둘.pdf", size: 10, type: "application/pdf" },
        ])
        await t.wait(80)
        t.eq(await names(t, "many"), ["끌어온.pdf", "둘.pdf"], "받은 것")
        t.eq(
          await note(t, "many", "warning"),
          ["JPG · PNG · PDF 파일만 첨부할 수 있습니다 — 「글.txt」"],
          "거절 글"
        )
        t.eq(
          await input(t, "many").evaluate((x) => x.validity.valid),
          true,
          "받은 것이 있으면 막지 않음"
        )
        await drag(t, "a", "drop", [PDF, { ...PDF, name: "둘째.pdf" }])
        await t.wait(80)
        t.eq(await names(t, "a"), ["끌어온.pdf"], "첫 파일")
        t.eq(
          await note(t, "a", "warning"),
          ["파일은 하나만 첨부할 수 있어 첫 파일을 선택했습니다."],
          "글"
        )
        // 폴더 — 항목을 흉내 낸다
        await zone(t, "s-plain").evaluate((el) => {
          const e = new DragEvent("drop", { bubbles: true, cancelable: true })
          Object.defineProperty(e, "dataTransfer", {
            value: {
              files: [],
              items: [
                {
                  kind: "file",
                  webkitGetAsEntry: () => ({
                    isDirectory: true,
                    name: "서류함",
                  }),
                  getAsFile: () => null,
                },
              ],
            },
          })
          el.dispatchEvent(e)
        })
        await t.wait(60)
        t.eq(
          await note(t, "s-plain", "error"),
          ["폴더는 첨부할 수 없습니다 — 「서류함」"],
          "폴더"
        )
      },
    "UC-20-11 긴 이름 — 360 · 320 넘침 0 · 줄을 바꾸고 ×를 덮지 않음": async (
      t
    ) => {
      for (const name of [`${"가".repeat(60)}.pdf`, `${"a".repeat(60)}.pdf`])
        for (const w of [360, 320])
          for (const density of DENSITIES) {
            await t.page.setViewportSize({ width: w, height: 800 })
            await t.open({ density })
            await input(t, "long").setInputFiles(pdf(name, 100))
            await t.wait(60)
            t.eq(await t.overflow(), 0, `${w} ${density} 넘침`)
            const r = await remove(t, "long").boundingBox()
            const b = await t.rect('[data-testid="long"] .kui-file-button')
            const z = await zone(t, "long").boundingBox()
            t.ok(r.x >= b.right - 0.5, `${w} ${density} × 덮음`)
            t.ok(r.x + r.width <= z.x + z.width, `${w} ${density} 필드 안`)
          }
    },
    "UC-20-12 상태 — 네 테마의 선 · 바탕, 올림, 비활성(누름 · 놓기 안 됨), 저장 중(모양 그대로)":
      async (t) => {
        for (const th of THEMES) {
          await t.open(th)
          for (const [n, bg, line] of [
            ["plain", "surface", "field-border"],
            ["invalid", "surface", "danger"],
            ["warning", "warning-soft", "warning-soft-foreground"],
            ["disabled", "surface", "field-border"],
            ["disabled-invalid", "surface", "danger"],
            ["pending", "surface", "field-border"],
          ])
            t.eq(
              await zone(t, `s-${n}`).evaluate((x) => [
                getComputedStyle(x).backgroundColor,
                getComputedStyle(x).borderTopColor,
                getComputedStyle(x).borderTopStyle,
              ]),
              [
                await t.token(`@s-${n}`, bg),
                await t.token(`@s-${n}`, line),
                "dashed",
              ],
              `${th.theme}-${th.mode} ${n}`
            )
        }
        await zone(t, "s-plain").hover()
        t.eq(
          await zone(t, "s-plain").evaluate(
            (x) => getComputedStyle(x).borderTopColor
          ),
          await t.token("@s-plain", "muted"),
          "올림"
        )
        let opened = 0
        t.page.on("filechooser", () => opened++)
        for (const id of ["s-disabled", "s-pending"]) {
          await zone(t, id).click({ force: true })
          await drag(t, id, "drop", [PDF])
          await t.wait(150)
          t.eq(await status(t, id), "선택한 파일 없음", `${id} 놓기`)
        }
        t.eq(opened, 0, "창 0")
        t.eq(await t.css("@s-disabled-invalid", "opacity"), "0.5", "흐림")
        t.eq(
          await note(t, "s-disabled-invalid", "error"),
          ["오류 글입니다."],
          "오류 글 남음"
        )
        t.eq(await t.css("@s-pending", "opacity"), "1", "저장 중 모양")
      },
    "UC-20-13 밀도 · 다크를 바꿔도 고른 파일 · 아래 글의 왼쪽 = 필드 안 글의 왼쪽(아이콘) · 강제 색상":
      async (t) => {
        for (const density of DENSITIES) {
          await t.open({ density })
          const n = await t.rect('[data-testid="a"] .kui-field-note')
          const i = await t.rect('[data-testid="a"] .kui-file-icon')
          t.near(n.x, i.x, 0.01, `${density} 시작`)
        }
        await input(t, "a").setInputFiles(pdf())
        await setLook(
          t.page,
          { density: "compact", theme: "dark" },
          { on: ".kui-scope" }
        )
        t.eq(await names(t, "a"), ["사업자등록증.pdf"], "남음")
        if (t.engine === "webkit") return
        await t.page.emulateMedia({ forcedColors: "active" })
        t.eq(
          await zone(t, "a").evaluate(
            (x) => getComputedStyle(x).borderTopStyle
          ),
          "dashed",
          "점선"
        )
      },
    "05 20-5 하이드레이션 전에 고른 파일의 이름을 읽어 보임": async (t) => {
      await beforeHydration(t, "file-field", async () => {
        await input(t, "early").setInputFiles(pdf("먼저.pdf", 2048))
      })
      t.eq(await status(t, "early"), "먼저.pdf (2.0KB)", "이름")
      t.eq(await names(t, "early"), ["먼저.pdf"], "값")
    },
  },
}
