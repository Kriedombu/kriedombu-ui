// 동작 시험 — 돌아온 화면 다시 받기(이월 C-030 「다른 사람이 바꾸는 값을 보이는 화면은 뒤로 · 앞으로로 돌아오면 다시 받는다 · 흐름 검사 기본 줄」)
// 103 BackForwardRefresh는 견본 셸 둘(app/(sample)/_sample/web-shell.tsx · admin-shell.tsx)에 하나씩 있다. 셸마다 목록 → 상세 → 뒤로 → 앞으로:
// 1. 뒤로 돌아온 목록은 서버에서 한 번 다시 받는다(RSC 요청 1 — 0이면 낡은 캐시 그대로 · 2 이상이면 두 번 받음)
// 2. 앞으로 간 상세도 한 번 받는다
// 3. 돌아온 화면이 목록이다(목록 링크가 다시 보임)
// 바꾼 값이 새로 보이는지(바꿈 → 다른 화면 → 뒤로 → 새 값)는 서버 번호가 바뀌는 견본에서 check:parts back-forward-refresh UC-103-01이 잰다
// — 견본 화면의 값을 바꾸는 흐름(승인 · 저장 뒤 목록)은 앱 흐름이라 결정 97 ③으로 뺐다
import { countRsc } from "../../tests/behavior-lib.mjs"

export const name = "돌아온 화면 다시 받기(C-030)"

const SHELLS = [
  {
    shell: "웹",
    list: "/screens/products",
    link: 'main a[href^="/screens/products/p"]',
  },
  {
    shell: "어드민",
    list: "/screens/admin/orders",
    link: 'main a[href^="/screens/admin/orders/"]',
  },
]

export async function run({ browser, base }) {
  const failures = []
  for (const s of SHELLS) {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 },
    })
    try {
      const rsc = countRsc(page)
      const res = await page.goto(base + s.list, { waitUntil: "load" })
      if (!res || res.status() >= 400)
        throw new Error(`${s.list} 응답 ${res?.status()}`)
      await page.waitForFunction(() =>
        Object.keys(document.querySelector("main") ?? {}).some((k) =>
          k.startsWith("__react")
        )
      )
      const link = page.locator(s.link).first()
      const href = await link.getAttribute("href")
      if (!href) throw new Error(`${s.shell} ${s.list} — 상세 링크가 없다`)
      await link.click()
      await page.waitForURL((u) => u.pathname === href.split("?")[0])
      await page.waitForTimeout(1200)
      rsc.reset()
      await page.goBack()
      await page.waitForURL((u) => u.pathname === s.list)
      await page.waitForTimeout(1500)
      if (rsc.n !== 1)
        failures.push(
          `${s.shell} — 뒤로 돌아온 목록의 서버 받기 ${rsc.n}번(1번이어야) ${rsc.list.join(" ")}`
        )
      if (!(await page.locator(s.link).count()))
        failures.push(`${s.shell} — 뒤로 돌아온 화면에 목록이 없다`)
      rsc.reset()
      await page.goForward()
      await page.waitForURL((u) => u.pathname === href.split("?")[0])
      await page.waitForTimeout(1500)
      if (rsc.n !== 1)
        failures.push(
          `${s.shell} — 앞으로 간 상세의 서버 받기 ${rsc.n}번(1번이어야) ${rsc.list.join(" ")}`
        )
    } finally {
      await page.close()
    }
  }
  if (failures.length) throw new Error(failures.join(" / "))
}
