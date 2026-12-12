// 컴포넌트 목록 첫 화면(/) — 액션플랜-디자인시스템 D2 「컴포넌트 목록을 층(원자 · 분자 · 유기체 · 템플릿 · 페이지)으로 묶어 컴포넌트 한 쪽씩 「좋음 / 다시」」
//  단계 다섯이 다 있음 · 모든 페이지가 한 단계에만(빠진 것 0 · 두 단계 0) · 단계 헤더(이름 · 뜻 · 수) · W2 판정 표시 = docs/W2-컴포넌트판정.json · 링크가 다 열림 · 사용법 세 줄
//  기대값은 레지스트리 글에서 읽는다(scripts/lib/paths.mjs — check:layers와 같은 길). 정적 검사는 check:layers
import { judgements, layers, parts, screens } from "../../scripts/lib/paths.mjs"

const LAYERS = layers()
const J = judgements()
const ROWS = [
  ...parts().map((p) => ({
    slug: p.slug,
    href: `/parts/${p.slug}`,
    layer: p.layer,
    screen: false,
  })),
  ...screens().map((s) => ({
    slug: s.slug,
    href: s.path,
    layer: s.layer,
    screen: true,
  })),
]
const statusOf = (slug) => J[slug]?.status ?? "판정 안 됨"

/** 화면에 그려진 단계 그룹 — [{ layer, h2, meaning, count, rows: [{ slug, href, screen, status, label }] }] */
const read = (t) =>
  t.page.locator("section[data-layer]").evaluateAll((secs) =>
    secs.map((s) => ({
      layer: s.getAttribute("data-layer"),
      h2: s.querySelector("h2")?.textContent.trim(),
      meaning: s.querySelector('[data-testid="layer-meaning"]')?.textContent,
      count: s.querySelector('[data-testid="layer-count"]')?.textContent,
      rows: [...s.querySelectorAll("li[data-slug]")].map((li) => {
        const a = li.querySelector("a[href]")
        return {
          slug: li.getAttribute("data-slug"),
          href: a?.getAttribute("href"),
          screen: a?.getAttribute("data-screen"),
          links: li.querySelectorAll("a[href]").length,
          status: li
            .querySelector("[data-judgement]")
            ?.getAttribute("data-judgement"),
          label: li.querySelector("[data-judgement]")?.textContent.trim(),
        }
      }),
    }))
  )

export default {
  slug: "parts-index",
  path: "/",
  tests: {
    "결정 104 ② 앱 공용 표시 — 레지스트리 entry가 있는 행(101 · 103 · 104 · 105)만 「앱 공용 · 진입점」 태그 · 그 컴포넌트 페이지 헤더에 진입점 한 줄":
      async (t) => {
        const want = Object.fromEntries(
          parts()
            .filter((p) => p.entry)
            .map((p) => [p.slug, p.entry])
        )
        t.eq(
          Object.keys(want).sort(),
          ["attempt-key", "back-forward-refresh", "list-query", "save-form"],
          "레지스트리 — 넷"
        )
        await t.open()
        t.eq(
          await t.page.evaluate(() =>
            Object.fromEntries(
              [...document.querySelectorAll("li[data-slug] [data-entry]")].map(
                (e) => [
                  e.closest("li").dataset.slug,
                  [e.dataset.entry, e.textContent.trim()],
                ]
              )
            )
          ),
          Object.fromEntries(
            Object.entries(want).map(([k, v]) => [k, [v, `앱 공용 · ${v}`]])
          ),
          "태그"
        )
        for (const [slug, entry] of Object.entries(want)) {
          // 하이드레이션 전 읽기: 서버가 그린 글 · 값만 읽는다(클릭 · 표시 없음)
          await t.page.goto(`${t.base}/parts/${slug}`)
          t.ok(
            (await t.$("@part-entry").textContent()).includes(entry),
            `${slug} 페이지 헤더`
          )
        }
        // 하이드레이션 전 읽기: 서버가 그린 글 · 값만 읽는다(클릭 · 표시 없음)
        await t.page.goto(`${t.base}/parts/button`)
        t.eq(
          await t.page.locator('[data-testid="part-entry"]').count(),
          0,
          "다른 페이지에는 없음"
        )
      },
    "D2 단계 다섯 — 순서 · 단계 헤더(이름 · 한 줄 뜻 · 수 · 판정 안 됨 수)":
      async (t) => {
        await t.open()
        const secs = await read(t)
        t.eq(
          secs.map((s) => s.layer),
          LAYERS.map((l) => l.name),
          "단계 그룹 순서"
        )
        for (const [i, l] of LAYERS.entries()) {
          const s = secs[i]
          const mine = ROWS.filter((r) => r.layer === l.name)
          const left = mine.filter((r) => statusOf(r.slug) === "판정 안 됨")
          t.eq(s.h2, `${i + 1}. ${l.name} (${l.en})`, `${l.name} 헤더`)
          t.eq(s.meaning, l.meaning, `${l.name} 뜻`)
          t.eq(
            s.count,
            `${mine.length}개 · 판정 안 됨 ${left.length}개`,
            `${l.name} 수`
          )
          t.ok(mine.length > 0, `${l.name}에 페이지가 없다`)
        }
      },
    "D2 모든 페이지가 한 단계에만 — 빠진 것 0 · 두 단계 0 · 레지스트리의 단계와 같음":
      async (t) => {
        await t.open()
        const secs = await read(t)
        const seen = new Map()
        for (const s of secs)
          for (const r of s.rows)
            seen.set(r.slug, [...(seen.get(r.slug) ?? []), s.layer])
        const missing = ROWS.filter((r) => !seen.has(r.slug)).map((r) => r.slug)
        const twice = [...seen]
          .filter(([, ls]) => ls.length > 1)
          .map(([s]) => s)
        const extra = [...seen.keys()].filter(
          (s) => !ROWS.some((r) => r.slug === s)
        )
        t.eq(missing, [], "빠진 페이지")
        t.eq(twice, [], "두 번 나온 페이지")
        t.eq(extra, [], "레지스트리에 없는 페이지")
        const wrong = ROWS.filter((r) => seen.get(r.slug)?.[0] !== r.layer).map(
          (r) => `${r.slug}: ${seen.get(r.slug)?.[0]} ≠ ${r.layer}`
        )
        t.eq(wrong, [], "단계가 레지스트리와 다름")
        // 공통 테스트 · 굵은 글 · 카드 너비 · 강조색 검사가 모으는 링크 — 컴포넌트는 /parts/<slug> 하나씩 · 화면은 data-screen
        const all = secs.flatMap((s) => s.rows)
        t.eq(
          all.filter((r) => r.links !== 1).map((r) => r.slug),
          [],
          "행마다 링크 하나"
        )
        for (const r of ROWS) {
          const got = all.find((x) => x.slug === r.slug)
          t.eq(got.href, r.href, `${r.slug} 주소`)
          t.eq(got.screen, r.screen ? r.slug : null, `${r.slug} data-screen`)
        }
        const partLinks = await t.page
          .locator('a[href^="/parts/"]')
          .evaluateAll((a) => a.map((x) => x.getAttribute("href")))
        t.eq(
          partLinks.length,
          new Set(partLinks).size,
          "컴포넌트 링크가 두 번 나옴"
        )
      },
    "D2 W2 판정 표시 = docs/W2-컴포넌트판정.json — 행마다 상태 · 전체 수":
      async (t) => {
        await t.open()
        const secs = await read(t)
        const all = secs.flatMap((s) => s.rows)
        const diff = all
          .filter(
            (r) => r.status !== statusOf(r.slug) || r.label !== statusOf(r.slug)
          )
          .map((r) => `${r.slug}: ${r.status}/${r.label} ≠ ${statusOf(r.slug)}`)
        t.eq(diff, [], "판정 표시")
        const good = Object.entries(J).filter(([, j]) => j.status === "좋음")
        t.ok(good.length > 0, "좋음이 하나도 없다 — 데이터 파일을 읽었나")
        for (const [slug] of good)
          t.eq(all.find((r) => r.slug === slug)?.status, "좋음", `${slug} 좋음`)
        const open = ROWS.filter(
          (r) => statusOf(r.slug) === "판정 안 됨"
        ).length
        t.eq(
          (await t.$("@total").textContent()).trim(),
          `모두 ${ROWS.length}개 · 판정 안 됨 ${open}개`,
          "전체 수"
        )
      },
    "D2 링크가 다 열림 — 행의 주소마다 400 미만": async (t) => {
      await t.open()
      const hrefs = await t.page
        .locator("li[data-slug] a[href]")
        .evaluateAll((a) => a.map((x) => x.getAttribute("href")))
      t.eq(hrefs.length, ROWS.length, "링크 수")
      const bad = []
      for (const h of hrefs) {
        const r = await t.page.context().request.get(t.base + h)
        if (r.status() >= 400) bad.push(`${h} → ${r.status()}`)
      }
      t.eq(bad, [], "열리지 않는 링크")
      // 눌러서도 열린다 — 첫 행(원자의 첫 컴포넌트)
      const first = t.page.locator("li[data-slug] a[href]").first()
      const to = await first.getAttribute("href")
      await first.click()
      await t.page.waitForURL((u) => u.pathname === to.split("?")[0])
      t.ok(
        (await t.page.locator("h1").first().textContent()).length > 0,
        "연 페이지에 제목이 없다"
      )
    },
    "D2 사용법 세 줄 — 단계 순서 · 「컴포넌트이름 좋음」 · 「컴포넌트이름 다시 — 이유」":
      async (t) => {
        await t.open()
        const lines = await t.page
          .locator('[data-testid="how-to"] > li')
          .allTextContents()
        t.eq(lines.length, 3, "사용법 줄 수")
        t.ok(
          lines[0].includes(LAYERS.map((l) => l.name).join(" → ")),
          `단계 순서: ${lines[0]}`
        )
        t.ok(lines[1].includes("「컴포넌트 이름 좋음」"), `좋음: ${lines[1]}`)
        t.ok(
          lines[2].includes("「컴포넌트 이름 다시 — 이유」"),
          `다시: ${lines[2]}`
        )
        // 첫 화면 맨 위 — h1 바로 다음
        t.eq(
          await t.page.evaluate(
            () =>
              document.querySelector("h1").nextElementSibling?.dataset.testid
          ),
          "how-to",
          "사용법 영역"
        )
      },
  },
}
