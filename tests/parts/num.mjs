// 86 Num · EmptyValue — 명세 60의 테스트 케이스 · UC-86
import { axe } from "../axe.mjs"

export default {
  slug: "num",
  tests: {
    "숫자 넷이 같은 열에서 세로로 맞음(tabular-nums · 오른쪽 맞춤)": async (
      t
    ) => {
      await t.open()
      const r = await t.page
        .locator('[data-testid^="n-"]')
        .evaluateAll((a) =>
          a.map((x) => [
            x.getBoundingClientRect().right,
            getComputedStyle(x).fontVariantNumeric,
          ])
        )
      t.ok(
        r.every((x) => x[1] === "tabular-nums"),
        "숫자 너비"
      )
      const rs = r.map((x) => x[0])
      t.ok(Math.max(...rs) - Math.min(...rs) < 0.5, `오른쪽 끝 ${rs}`)
      // 같은 자릿수는 너비도 같다
      t.near(
        (await t.rect("@n-0")).w,
        (await t.rect("@n-1")).w,
        0.1,
        "1,111 = 2,888"
      )
    },
    "isStrong만 600 · 그 밖은 둘레 굵기": async (t) => {
      await t.open()
      t.eq(await t.css("@strong", "font-weight"), "600", "열쇠 값")
      t.eq(await t.css("@n-0", "font-weight"), "400", "평소")
    },
    "빈 값 — 「—」 하나 · 읽는 글 「값 없음」 · 「—」는 읽지 않음 · 역할 없는 span에 aria-label 없음":
      async (t) => {
        await t.open()
        t.eq(
          await t.$('[data-testid="empty"] [aria-hidden="true"]').textContent(),
          "—",
          "보이는 글"
        )
        const snap = (await t.$("@empty").ariaSnapshot()).trim()
        t.ok(snap.includes("값 없음") && !snap.includes("—"), `읽기 ${snap}`)
        t.eq(
          await t.page
            .locator(
              '[data-slot="empty-value"][aria-label], [data-slot="empty-value"] [aria-label]'
            )
            .count(),
          0,
          "aria-label 없음"
        )
      },
    "값 0은 「0」 · 「해당 없음」은 그대로 · 앱의 읽는 글 · 앱이 글을 영어로 바꾸면 그 글":
      async (t) => {
        await t.open()
        t.eq(await t.$("@zero").textContent(), "0", "0")
        t.eq(await t.$("@na").textContent(), "해당 없음", "뜻 있는 빈 값")
        t.ok(
          (await t.$("@own").ariaSnapshot()).includes("입금일 없음"),
          "앱의 글"
        )
        t.ok((await t.$("@en").ariaSnapshot()).includes("No value"), "영어")
      },
    "서버 HTML 그대로 · 인쇄에 남음 · 320 넘침 0": async (t) => {
      const res = await t.page.request.get(`${t.base}/parts/num`)
      t.ok((await res.text()).includes("값 없음"), "서버 HTML")
      await t.page.setViewportSize({ width: 320, height: 800 })
      await t.open()
      t.eq(await t.overflow(), 0, "넘침")
      await t.page.emulateMedia({ media: "print" })
      t.ok(await t.$("@n-0").isVisible(), "인쇄")
    },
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
