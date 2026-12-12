// 파일r FileValue — 명세 70의 테스트 케이스 · UC-파일r · 05 60·70-16 · 35
import { hydrated } from "../overlay-lib.mjs"

const start = async (t) => {
  await t.open()
  await hydrated(t, '[data-testid="download"]')
}
const inFile = (id, sel) => `[data-testid="${id}"] ${sel}`

export default {
  slug: "file-value",
  tests: {
    "UC-파일r-01 첫 줄 아이콘 16 + 이름 + 크기(--x · muted · tabular-nums) · 아래 8 · 다음 줄 버튼":
      async (t) => {
        for (const density of ["compact", "regular", "roomy"]) {
          await t.open({ density })
          const icon = await t.rect(inFile("file", ".kui-file-value-icon svg"))
          t.eq([icon.w, icon.h], [16, 16], `${density} 아이콘 16`)
          const line = await t.rect(inFile("file", ".kui-file-value-line"))
          const name = await t.page
            .locator(inFile("file", ".kui-file-value-name"))
            .evaluate((el) => {
              const r = document.createRange()
              r.selectNodeContents(el.querySelector('[data-slot="wrap"]'))
              const first = r.getClientRects()[0]
              return { top: first.top, h: first.height }
            })
          t.near(
            icon.y + icon.h / 2,
            name.top + name.h / 2,
            1.5,
            `${density} 아이콘이 첫 줄 높이 가운데`
          )
          const size = inFile("file", ".kui-file-value-size")
          t.eq(
            await t.css(size, "font-size"),
            await t.css("@file", "--kui-x"),
            `${density} 크기 글 --x`
          )
          t.eq(
            await t.css(size, "color"),
            await t.token("@file", "muted"),
            "크기 글 muted"
          )
          t.eq(
            await t.css(size, "font-variant-numeric"),
            "tabular-nums",
            "tabular-nums"
          )
          const actions = await t.rect(
            inFile("file", ".kui-file-value-actions")
          )
          t.eq(actions.y - line.bottom, 8, `${density} 첫 줄 아래 8`)
          t.eq(
            await t.page
              .locator(inFile("file", ".kui-file-value-actions > *"))
              .count(),
            3,
            "버튼 셋"
          )
        }
      },
    "UC-파일r-02 · 07 새 탭 숨은 글 · 여러 파일이면 버튼마다 파일 이름이 앞에":
      async (t) => {
        await start(t)
        t.ok(
          /사업자등록증 · 새 탭/.test(await t.aria("@open")),
          "새 탭 숨은 글"
        )
        const names = await t.page
          .locator('[data-testid="many"] a')
          .evaluateAll((a) => a.map((x) => x.getAttribute("aria-label")))
        t.eq(
          names,
          [
            "계약서.pdf 다운로드",
            "통장 사본.png 다운로드",
            "인감 증명.pdf 다운로드",
          ],
          "이름이 앞"
        )
      },
    "UC-파일r-03 Tab은 버튼에만 · 다운로드 Enter — 받아지고 포커스가 남음 · 시작 알림은 앱":
      async (t) => {
        await start(t)
        await t.page.locator('[data-demo="base"] h2').click()
        // 웹킷은 기본 설정에서 Tab이 링크에 서지 않는다 — Option+Tab이 링크까지
        const key = t.engine === "webkit" ? "Alt+Tab" : "Tab"
        const stops = []
        for (let i = 0; i < 4; i++) {
          await t.page.keyboard.press(key)
          stops.push(await t.focused())
        }
        t.eq(
          stops,
          ["open", "download", "replace", "register"],
          "Tab 차례(이름 · 크기에 서지 않음)"
        )
        await t.$("@download").focus()
        const dl = t.page.waitForEvent("download")
        await t.page.keyboard.press("Enter")
        const file = (await dl).suggestedFilename().normalize("NFC")
        t.ok(/^사업자등록증/.test(file), `받은 파일 ${file}`)
        t.eq(await t.focused(), "download", "포커스가 남음")
        t.eq(await t.$("@starts").textContent(), "1", "앱의 시작 알림")
      },
    "UC-파일r-04 · 05 · 05-16 없음 · 권한 없음 · 둘 다": async (t) => {
      await start(t)
      t.eq(
        await t.$(inFile("none", ".kui-file-value-none")).textContent(),
        "파일 없음",
        "없음 글"
      )
      t.eq(
        await t.css(inFile("none", ".kui-file-value-none"), "color"),
        await t.token("@none", "muted"),
        "없음 muted"
      )
      t.eq(
        await t.page.locator(inFile("none", "button")).allInnerTexts(),
        ["등록증 등록"],
        "등록 버튼"
      )
      t.eq(
        await t.$(inFile("locked", ".kui-file-value-locked")).textContent(),
        "볼 권한이 없습니다",
        "권한 없음 글"
      )
      t.eq(
        await t.page.locator(inFile("locked", ":is(button, a)")).count(),
        0,
        "권한 없음 — 버튼 · 링크 0"
      )
      t.ok(
        /사업자등록증\.pdf/.test(await t.$("@locked").innerText()),
        "권한 없음에도 이름은 보임"
      )
      t.eq(
        (await t.$("@none-locked").innerText()).trim(),
        "파일 없음",
        "둘이면 「파일 없음」만"
      )
      t.eq(
        await t.page.locator(inFile("none-locked", ":is(button, a)")).count(),
        0,
        "둘이면 버튼 0"
      )
    },
    "UC-파일r-06 이름 60자 · 320 — 줄바꿈 · 크기는 이름 옆 · 넘침 0": async (
      t
    ) => {
      for (const w of [360, 320]) {
        await t.page.setViewportSize({ width: w, height: 800 })
        await t.open()
        t.eq(await t.overflow(), 0, `${w} 넘침`)
        for (const id of ["ko60", "en60"]) {
          const name = await t.rect(inFile(id, '[data-slot="wrap"]'))
          const lh = parseFloat(await t.css(`@${id}`, "line-height"))
          t.ok(name.h > lh * 1.5, `${w} ${id} 줄바꿈`)
          const box = await t.rect(`@${id}`)
          t.ok(name.right <= box.right + 0.5, `${w} ${id} 칸 안`)
          // 크기는 이름에 이어 붙음 — 마지막 줄에 자리가 없으면 그다음 줄(아이콘 밑이 아니라 이름 영역 안)
          const last = await t.page
            .locator(inFile(id, '[data-slot="wrap"]'))
            .evaluate((el) => {
              const r = document.createRange()
              r.selectNodeContents(el)
              const all = [...r.getClientRects()]
              return all[all.length - 1].bottom
            })
          const size = await t.rect(inFile(id, ".kui-file-value-size"))
          t.ok(size.x >= name.x - 0.5, `${w} ${id} 크기가 이름 칸 안`)
          t.ok(size.y < last + lh, `${w} ${id} 크기가 이름 바로 뒤`)
          t.ok(size.right <= box.right + 0.5, `${w} ${id} 크기 넘침 0`)
        }
      }
    },
    "UC-파일r-09 · 05-35 인쇄 — 이름과 크기는 남고 버튼 그룹은 감춤": async (
      t
    ) => {
      await start(t)
      await t.page.emulateMedia({ media: "print" })
      t.eq(
        await t.css(inFile("file", ".kui-file-value-actions"), "display"),
        "none",
        "버튼 그룹"
      )
      t.ok(
        /사업자등록증\.pdf\s*240KB/.test(await t.$("@file").innerText()),
        "이름 · 크기"
      )
    },
  },
}
