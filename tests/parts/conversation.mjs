// 122 Conversation — 명세 60의 테스트 · 대화(질문 · 답 버블)
import { axe } from "../axe.mjs"

const bubble = (id) => `[data-testid="${id}"] .kui-msg-bubble`

export default {
  slug: "conversation",
  tests: {
    "목록 — role log · 이름 · 말마다 보낸 이가 말 앞에 읽힘": async (t) => {
      await t.open()
      t.eq(await t.$("@basic").getAttribute("role"), "log", "역할")
      t.eq(
        await t.$("@basic").getAttribute("aria-label"),
        "AI에게 묻기",
        "이름"
      )
      const snap = await t.$("@basic").ariaSnapshot()
      t.ok(
        snap.indexOf("나") <
          snap.indexOf("지난달 가장 많이 팔린 상품은 무엇") &&
          snap.indexOf("도우미") < snap.indexOf("사과 5kg"),
        `보낸 이가 앞 ${snap}`
      )
      t.eq(
        await t.page
          .locator('[data-testid="q"] .kui-sr-only')
          .evaluate((e) => getComputedStyle(e).position),
        "absolute",
        "보낸 이는 숨은 글"
      )
    },
    "자리 — 내 말은 끝 쪽 · 상대 말은 시작 쪽 · 버블 최대 80%": async (t) => {
      await t.open()
      const box = await t.rect("@basic")
      const q = await t.rect(bubble("q"))
      const a = await t.rect(bubble("a"))
      t.ok(Math.abs(q.x + q.w - (box.x + box.w)) <= 1, "질문 끝 쪽")
      t.ok(Math.abs(a.x - box.x) <= 1, "답 시작 쪽")
      t.eq(await t.css(bubble("q"), "max-width"), "80%", "최대 너비")
      const lq = await t.rect(bubble("long-q"))
      const lb = await t.rect("@long")
      t.ok(lq.w <= lb.w * 0.8 + 1, `긴 말 ${lq.w} ≤ ${lb.w * 0.8}`)
    },
    "모양 — 상대 말 surface-secondary · 내 말 accent-soft · 말하는 쪽 위 radius만 0 · 안 여백 8 × 12":
      async (t) => {
        await t.open()
        t.eq(
          await t.css(bubble("a"), "background-color"),
          await t.token("@basic", "surface-secondary"),
          "답 바탕"
        )
        t.eq(
          await t.css(bubble("q"), "background-color"),
          await t.token("@basic", "accent-soft"),
          "질문 바탕"
        )
        t.eq(
          await t.css(bubble("q"), "color"),
          await t.token("@basic", "accent-soft-foreground"),
          "질문 글"
        )
        t.eq(
          await t.css(bubble("a"), "border-top-left-radius"),
          "0px",
          "답 왼쪽 위"
        )
        t.ok(
          (await t.css(bubble("a"), "border-top-right-radius")) !== "0px",
          "답 오른쪽 위"
        )
        t.eq(
          await t.css(bubble("q"), "border-top-right-radius"),
          "0px",
          "질문 오른쪽 위"
        )
        t.ok(
          (await t.css(bubble("q"), "border-top-left-radius")) !== "0px",
          "질문 왼쪽 위"
        )
        t.eq(await t.css(bubble("q"), "padding-top"), "8px", "위아래")
        t.eq(await t.css(bubble("q"), "padding-left"), "12px", "좌우")
      },
    "보낸 이를 보임 — 버블 위 보조 글 · 숨은 글 없음": async (t) => {
      await t.open()
      const p = '[data-testid="shown-q"] .kui-msg-author'
      t.eq(await t.page.locator(p).textContent(), "김지은", "글")
      t.eq(await t.css(p, "color"), await t.token("@shown", "muted"), "보조 글")
      t.ok((await t.rect(p)).y < (await t.rect(bubble("shown-q"))).y, "위")
      t.eq(
        await t.page.locator('[data-testid="shown-q"] .kui-sr-only').count(),
        0,
        "숨은 글 없음"
      )
    },
    "답을 만드는 중 — aria-busy · 기본 글 · 앱 글": async (t) => {
      await t.open()
      t.eq(await t.$("@wait").getAttribute("aria-busy"), "true", "busy")
      t.eq(await t.$("@q").getAttribute("aria-busy"), null, "다른 말은 아님")
      t.ok(
        (await t.$("@wait").textContent()).includes("답을 만드는 중입니다"),
        "기본 글"
      )
      t.ok(
        (await t.$("@own-wait").textContent()).includes(
          "상담원이 답을 쓰는 중입니다"
        ),
        "앱 글"
      )
    },
    "320 · 영문 60자 — 넘침 0 · 짧은 말은 글 너비만": async (t) => {
      await t.page.setViewportSize({ width: 320, height: 800 })
      await t.open()
      t.eq(await t.overflow(), 0, "넘침")
      const s = await t.rect(bubble("short"))
      t.ok(s.w < 80, `짧은 말 ${s.w}`)
    },
    "강제 색상 — 버블 테두리가 보임": Object.assign(
      async (t) => {
        if (t.engine !== "chromium") return
        await t.open()
        t.eq(await t.css(bubble("a"), "border-top-style"), "solid", "테두리")
        t.eq(await t.css(bubble("a"), "border-top-width"), "1px", "1px")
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
