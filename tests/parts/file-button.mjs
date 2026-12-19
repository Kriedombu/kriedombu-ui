// 20 FileButton · FileList — 명세 20의 테스트 케이스와 유즈케이스 UC-20(버튼 · 목록) · 05 20-26
import { WAIT_MS } from "../lib.mjs"

const input = (t, id) =>
  t.page.locator(`[data-testid="${id}"] input[type="file"]`)
const button = (t, id) => t.page.locator(`[data-testid="${id}"] .kui-button`)
const side = (t, id) =>
  t.$(`[data-testid="${id}"] .kui-file-side`).textContent()
const alert = (t, id) =>
  t.$(`[data-testid="${id}"] [role="alert"]`).textContent()
const row = (t, name) =>
  t.page.locator(".kui-file-item").filter({ hasText: name })
const csv = (name = "상품.csv", size = 100) => ({
  name,
  mimeType: "text/csv",
  buffer: Buffer.alloc(size, 49),
})

export default {
  slug: "file-button",
  tests: {
    "UC-20-08 고름 — 옆 글 · 읽는 중 status · 잠김(흐리지 않음 · 창 안 열림) · 같은 파일 다시":
      async (t) => {
        // 데모의 읽기 흉내 2초(setTimeout) — 쥔 시계로(실제 2.4초로 기다리면 부하에서 타이머가 늦어 결과가 아직 없었다)
        await t.openHeld()
        t.eq(await side(t, "csv"), "선택한 파일 없음 · CSV · 1MB까지", "빈 글")
        const c = t.page.waitForEvent("filechooser")
        await button(t, "csv").click()
        await (await c).setFiles(csv())
        await t.tick(100)
        const w = (await button(t, "csv").boundingBox()).width
        t.eq(
          await side(t, "csv"),
          "선택한 파일: 상품.csv (100B) · CSV · 1MB까지",
          "옆 글"
        )
        t.eq(
          await t.$('[data-testid="csv"] [role="status"]').textContent(),
          "상품.csv 읽는 중…",
          "읽는 중"
        )
        t.eq(
          await button(t, "csv").getAttribute("aria-disabled"),
          "true",
          "잠김"
        )
        t.eq(
          await button(t, "csv").evaluate((x) => getComputedStyle(x).opacity),
          "1",
          "흐리지 않음"
        )
        let opened = 0
        t.page.on("filechooser", () => opened++)
        await button(t, "csv").click({ force: true })
        await button(t, "csv").click({ force: true })
        await t.tick(100)
        t.eq(opened, 0, "창 0")
        await t.tick(2200)
        await t.page
          .locator('[data-testid="csv"] [role="status"]', {
            hasText: "3줄을 읽었습니다",
          })
          .waitFor({ timeout: WAIT_MS })
          .catch(() => {})
        t.eq(
          await t.$('[data-testid="csv"] [role="status"]').textContent(),
          "3줄을 읽었습니다",
          "결과"
        )
        t.eq((await button(t, "csv").boundingBox()).width, w, "버튼 너비")
        await input(t, "csv").setInputFiles(csv())
        await t.wait(60)
        // 값이 남으면 브라우저는 같은 파일에 change를 내지 않는다
        t.eq(await input(t, "csv").inputValue(), "", "입력 값을 비움")
        t.eq(
          await t.$("@log").textContent(),
          "상품.csv|상품.csv",
          "같은 파일 다시"
        )
      },
    "거절 — role alert · 앞 파일 유지 · 들여쓰기 0 · 여럿": async (t) => {
      await t.open()
      await input(t, "csv").setInputFiles(csv())
      await t.wait(2300)
      for (const [f, m] of [
        [
          { name: "글.txt", mimeType: "text/plain", buffer: Buffer.from("a") },
          "CSV 파일만 첨부할 수 있습니다 — 「글.txt」",
        ],
        [
          csv("큰.csv", 2 * 1024 * 1024),
          "1.0MB보다 큰 파일은 첨부할 수 없습니다 — 「큰.csv」 2.0MB",
        ],
      ]) {
        await input(t, "csv").setInputFiles(f)
        await t.wait(60)
        t.eq(await alert(t, "csv"), m, m)
        t.ok((await side(t, "csv")).includes("상품.csv"), "앞 파일 유지")
      }
      t.eq(await t.$("@log").textContent(), "상품.csv", "알리지 않음")
      t.eq(
        (await t.rect('[data-testid="csv"] .kui-field-note')).x,
        (await t.rect("@csv")).x,
        "들여쓰기 0"
      )
      await input(t, "many").setInputFiles([
        {
          name: "하나.pdf",
          mimeType: "application/pdf",
          buffer: Buffer.from("a"),
        },
        { name: "글.txt", mimeType: "text/plain", buffer: Buffer.from("a") },
      ])
      await t.wait(60)
      t.ok((await side(t, "many")).includes("하나.pdf"), "받은 것")
      t.ok((await alert(t, "many")).includes("글.txt"), "거절")
    },
    "이름 = 라벨 + 버튼 · 설명 = 옆 글 + 오류 · 비활성 · 처리 중 + 오류":
      async (t) => {
        await t.open()
        t.ok(
          await t.page
            .getByRole("button", { name: /^상품 일괄 등록 CSV 파일 업로드/ })
            .count(),
          "이름"
        )
        t.ok(
          await t.page
            .getByRole("button", {
              name: "라벨 없는 파일 파일 선택",
              exact: true,
            })
            .count(),
          "aria-label + 보이는 글(이름이 보이는 글을 담음 — WCAG 2.5.3)"
        )
        const d = await button(t, "error").evaluate((x) =>
          x
            .getAttribute("aria-describedby")
            .split(" ")
            .map((i) => document.getElementById(i)?.textContent ?? "")
            .join("/")
        )
        t.eq(d, "선택한 파일 없음/파일을 선택해 주십시오", "설명")
        t.ok(await button(t, "disabled").isDisabled(), "비활성")
        t.eq(await t.css("@disabled-error", "opacity"), "0.5", "흐림")
        t.eq(
          await button(t, "disabled").evaluate(
            (x) => getComputedStyle(x).opacity
          ),
          "1",
          "두 번 흐리지 않음"
        )
        t.eq(await alert(t, "disabled-error"), "오류 글입니다.", "오류 글 남음")
        t.eq(
          await t
            .$('[data-testid="pending-error"] [role="status"]')
            .textContent(),
          "업로드 중",
          "처리 중 글"
        )
        t.eq(await t.css("@pending-error", "opacity"), "1", "흐리지 않음")
      },
    "UC-20-09 목록 — 업로드 중 0 · 42 · 100 · 정해지지 않음 · 끝남 · 거절 · 실패":
      async (t) => {
        await t.open({ theme: "web" })
        for (const [name, v] of [
          ["견적서.pdf", 0],
          ["상업송장.pdf", 42],
          ["원산지증명.pdf", 100],
        ]) {
          const r = row(t, name)
          const b = r.getByRole("progressbar", { name: `${name} 업로드 중` })
          t.eq(await b.getAttribute("aria-valuenow"), String(v), `${name} 값`)
          t.eq(
            (await r.locator(".kui-file-meta").textContent()).trim(),
            `업로드 중 ${v}%`,
            `${name} 글`
          )
          const box = await b.boundingBox()
          t.eq(box.height, 4, `${name} 진행 바`)
          t.near(
            await b
              .locator("i")
              .evaluate((x) => x.getBoundingClientRect().width),
            (box.width * v) / 100,
            0.5,
            `${name} 채움`
          )
          t.eq(
            await b.evaluate((x) => [
              getComputedStyle(x).backgroundColor,
              getComputedStyle(x.firstElementChild).backgroundColor,
            ]),
            [
              await t.token("@list", "lite"),
              await t.token("@list", "foreground"),
            ],
            `${name} 색`
          )
          t.ok(
            await r
              .getByRole("button", { name: `${name} 업로드 취소` })
              .count(),
            `${name} 취소`
          )
        }
        const any = row(t, "크기를 모르는").getByRole("progressbar")
        t.eq(await any.getAttribute("aria-valuenow"), null, "정해지지 않음")
        t.eq(
          (
            await row(t, "포장명세서").locator(".kui-file-meta").textContent()
          ).trim(),
          "1.2MB · 4페이지",
          "끝남"
        )
        t.eq(
          (await row(t, "포장명세서").getByRole("button").allInnerTexts()).map(
            (x) => x.split("\n")[0]
          ),
          ["미리보기", "교체"],
          "끝남 버튼"
        )
        const rej = row(t, "사진.heic")
        t.ok(
          await rej.getByRole("button", { name: "사진.heic 삭제" }).count(),
          "거절 삭제"
        )
        t.eq(
          await rej
            .locator(".kui-file-meta")
            .evaluate((x) => getComputedStyle(x).color),
          await t.token("@list", "danger"),
          "거절 글"
        )
        t.ok(
          await row(t, "계획서")
            .getByRole("button", { name: /다시 시도/ })
            .count(),
          "실패 다시 시도"
        )
      },
    "UC-20-10 다시 시도 — 빠르게 두 번 눌러도 1회 · 크기 그대로": async (t) => {
      // 데모의 다시 시도 0.9초(setTimeout) — 쥔 시계로. 실제 시간이면 부하에서 두 번째 · 세 번째 클릭이 일이 끝난 뒤에 와 다시 시도가 늘었다(SLOWMO=1500 옛 패턴)
      await t.openHeld()
      const b = row(t, "계획서").getByRole("button")
      const w = (await b.boundingBox()).width
      await t.dbl(b)
      await b.click({ force: true })
      t.eq(await t.$("@retries").textContent(), "1", "1회")
      t.eq((await b.boundingBox()).width, w, "너비")
      // 일을 끝내고 — 도는 화살표의 바퀴 끝(CSS 모션 · 시계 밖)에 처리 중이 풀린다
      await t.tick(900)
      await b
        .and(t.page.locator(":not([data-pending])"))
        .waitFor({ timeout: WAIT_MS })
      await b.click()
      t.eq(await t.$("@retries").textContent(), "2", "끝나면 다시")
    },
    "05 20-26 삭제한 뒤 포커스 — 다음 항목의 같은 버튼, 없으면 올리기 버튼":
      async (t) => {
        await t.open()
        const del = (name) =>
          t.page.getByRole("button", { name: `${name} 삭제`, exact: true })
        const now = () =>
          t.page.evaluate(
            () =>
              document.activeElement?.getAttribute("aria-label") ??
              document.activeElement?.getAttribute("data-testid") ??
              document.activeElement?.tagName
          )
        await del("하나.pdf").focus()
        await t.page.keyboard.press("Enter")
        await t.wait(150)
        t.eq(await now(), "둘.pdf 삭제", "다음 항목")
        await del("셋.pdf").focus()
        await t.page.keyboard.press("Enter")
        await t.wait(150)
        t.eq(await now(), "upload", "다음 항목이 없으면 올리기 버튼")
        await del("둘.pdf").focus()
        await t.page.keyboard.press("Enter")
        await t.wait(150)
        t.eq(await now(), "upload", "모두 지움")
      },
    "05 20-26 끝남 · 실패는 role status로 한 번": async (t) => {
      await t.open()
      const said = () =>
        t.$('[data-testid="spoken"] [data-file-spoken]').textContent()
      t.eq(await said(), "", "처음에는 읽지 않음")
      await t.$("@to-done").click()
      t.eq(await said(), "보고서.pdf 업로드를 마쳤습니다", "끝남")
      await t.$("@to-uploading").click()
      await t.$("@to-error").click()
      t.eq(await said(), "보고서.pdf — 연결이 끊겼습니다.", "실패")
      t.eq(
        await t
          .$('[data-testid="spoken"] [data-file-spoken]')
          .getAttribute("role"),
        "status",
        "역할"
      )
    },
    "UC-20-11 긴 이름 — 말줄임 + 툴팁 · 360 · 320 넘침 0 · 버튼이 밀리지 않음":
      async (t) => {
        for (const w of [360, 320]) {
          await t.page.setViewportSize({ width: w, height: 800 })
          await t.open()
          t.eq(await t.overflow(), 0, `${w} 넘침`)
          const list = await t.rect("@long")
          for (const b of await t.page
            .locator('[data-testid="long"] .kui-button')
            .all()) {
            const r = await b.boundingBox()
            t.ok(r.x + r.width <= list.right + 0.5, `${w} 버튼`)
          }
        }
        await t.page.setViewportSize({ width: 1280, height: 900 })
        // 툴팁 지연 200은 앱의 setTimeout — 쥔 시계로(실제 0.5초 뒤 한 번 보면 부하에서 지연 앞을 본다)
        await t.openHeld()
        await t.page
          .locator('[data-testid="long"] .kui-truncate')
          .first()
          .hover()
        await t.tick(200)
        await t.page
          .locator('[data-slot="tooltip"]')
          .waitFor({ timeout: WAIT_MS })
        t.ok(await t.page.locator('[data-slot="tooltip"]').isVisible(), "툴팁")
        t.eq(
          await t.page.locator('[data-testid="none"] li').count(),
          0,
          "빈 목록"
        )
      },
    "동작 줄이기 — 정해지지 않은 진행 바가 움직이지 않음": Object.assign(
      async (t) => {
        await t.open()
        t.eq(
          await row(t, "크기를 모르는")
            .locator(".kui-file-bar > i")
            .evaluate((x) => getComputedStyle(x).animationName),
          "none",
          "모션"
        )
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "강제 색상 — 진행 바 채움이 테두리로 보임": Object.assign(
      async (t) => {
        if (t.engine === "webkit") return
        await t.open()
        t.eq(
          await row(t, "상업송장")
            .locator(".kui-file-bar > i")
            .evaluate((x) => getComputedStyle(x).borderTopWidth),
          "4px",
          "채움"
        )
      },
      { context: { forcedColors: "active" } }
    ),
  },
}
