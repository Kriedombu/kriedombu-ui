// 컴포넌트마다 사용법 블록(액션플랜-디자인시스템 D4 「컴포넌트마다 사용법(언제 · 사용하지 않을 때 · 속성 · 짧은 코드)」) — 모든 컴포넌트 페이지 헤더
//  ① 블록이 있다(빠짐 0) · 단계 = 레지스트리 행의 layer · 언제 · 사용하지 않을 때 · 속성 · 이유 · 코드 = 데이터(app/(kui)/parts/usage.ts)
//  ② 블록 안에 포커스 가는 것 · 누르는 것은 코드 블록(121)의 복사 버튼 하나 · 코드 블록의 언어 = 데이터(lang · 없으면 tsx) ·
//     h1 바로 뒤(앱 공용 줄이 있으면 그 뒤) · 컴포넌트 데모(Scope)보다 위. 컴포넌트 테스트는 캔버스 보기(블록 없음)에서 돌아 이 버튼이 끼지 않는다(아래 캔버스 보기 테스트)
//  ③ axe 0(블록) — 라이트 · 기기 다크(colorScheme dark → ThemeScript가 루트를 다크로)
//  ④ 너비 360에서 블록 · 코드가 가로로 넘치지 않음
// 정적 검사(계약 대조 · import 이름)는 pnpm check:usage — 여기는 그려진 것
import { axe } from "../axe.mjs"
import { parts } from "../../scripts/lib/paths.mjs"
import { USAGE, usageLang } from "../../app/(kui)/parts/usage.ts"

const P = parts()
// 그룹 = 레지스트리 파일(_registry/<묶음>.ts) — 행의 group이 비어 있는 그룹이 있어 파일 이름으로 나눈다
const groupOf = (p) => p.file.split("/").pop().replace(/\.ts$/, "")
const groups = [...new Set(P.map(groupOf))]

const go = async (t, slug) => {
  // 하이드레이션 전 읽기: 서버가 그린 글 · 값만 읽는다(클릭 · 표시 없음)
  await t.page.goto(`${t.base}/parts/${slug}`, { waitUntil: "load" })
  await t.page.evaluate(() => document.fonts.ready)
}

/** 그려진 블록 — 칸마다 글 · 속성 행 · 코드 · 포커스 가는 것 수 · 위치 */
const read = (t) =>
  t.page.evaluate(() => {
    const b = document.querySelector('[data-testid="usage"]')
    if (!b) return null
    const txt = (s) => b.querySelector(`[data-usage="${s}"]`)?.textContent
    const h1 = document.querySelector("h1")
    let prev = b.previousElementSibling
    if (prev?.dataset.testid === "part-entry")
      prev = prev.previousElementSibling
    return {
      count: document.querySelectorAll('[data-testid="usage"]').length,
      layer: txt("layer"),
      when: txt("when"),
      avoid: txt("avoid"),
      code: b.querySelector('[data-usage="code"] [data-slot="code-block-code"]')
        ?.textContent,
      lang: b.querySelector('[data-usage="code"] [data-slot="code-block-lang"]')
        ?.textContent,
      copy: b.querySelectorAll('[data-usage="code"] [data-slot="copy-button"]')
        .length,
      note: txt("props-note") ?? null,
      props: [...b.querySelectorAll("[data-prop]")].map((li) => [
        li.dataset.prop,
        li.textContent,
      ]),
      focusables: b.querySelectorAll(
        "a[href], button, input, select, textarea, [tabindex], summary"
      ).length,
      afterH1: prev === h1,
      aboveDemo:
        !document.querySelector('[data-slot="scope"]') ||
        Boolean(
          b.compareDocumentPosition(
            document.querySelector('[data-slot="scope"]')
          ) & Node.DOCUMENT_POSITION_FOLLOWING
        ),
    }
  })

const tests = {}
for (const g of groups) {
  const mine = P.filter((p) => groupOf(p) === g)
  tests[
    `D4 사용법 블록 — ${g}(${mine.length}) · 데이터 · 단계 · 코드 언어 · 포커스는 복사 버튼 하나 · 위치 · axe`
  ] = async (t) => {
    for (const p of mine) {
      await go(t, p.slug)
      const u = USAGE[p.slug]
      t.ok(u, `${p.slug} 사용법 데이터`)
      const b = await read(t)
      t.ok(b, `${p.slug} 블록이 없다`)
      t.eq(b.count, 1, `${p.slug} 블록 수`)
      t.eq(b.layer, p.layer, `${p.slug} 단계`)
      t.eq(b.when, u.when, `${p.slug} 언제`)
      t.eq(b.avoid, u.avoid, `${p.slug} 사용하지 않을 때`)
      t.eq(b.code, u.code, `${p.slug} 코드`)
      t.eq(b.lang, usageLang(u), `${p.slug} 코드 언어`)
      t.eq(b.copy, 1, `${p.slug} 코드 복사 버튼`)
      t.eq(b.note, u.propsNote ?? null, `${p.slug} 속성 이유`)
      t.eq(
        b.props.map(([k]) => k),
        u.props.map((x) => `${x.of}.${x.name}`),
        `${p.slug} 속성`
      )
      for (const [k, text] of b.props) {
        const x = u.props.find((y) => `${y.of}.${y.name}` === k)
        t.ok(
          text.includes(x.name) && text.includes(x.note),
          `${p.slug} 속성 ${k} 글`
        )
      }
      t.eq(b.focusables, 1, `${p.slug} 블록 안 포커스 가는 것(복사 버튼 하나)`)
      t.ok(b.afterH1, `${p.slug} 블록이 h1(· 앱 공용 줄) 바로 뒤가 아니다`)
      t.ok(b.aboveDemo, `${p.slug} 블록이 데모보다 아래`)
      t.eq(await axe(t.page, '[data-testid="usage"]'), "", `${p.slug} axe`)
    }
  }
  tests[`D4 사용법 블록 — ${g} · 너비 360 넘침 0 · 기기 다크 axe`] =
    Object.assign(
      async (t) => {
        for (const p of mine) {
          await go(t, p.slug)
          await t.page.waitForFunction(
            () => document.documentElement.dataset.theme === "dark"
          )
          const o = await t.page.evaluate(() => {
            const b = document.querySelector('[data-testid="usage"]')
            const c = b.querySelector('[data-usage="code"] pre')
            const r = b.getBoundingClientRect()
            return {
              right: r.right,
              vw: document.documentElement.clientWidth,
              b: b.scrollWidth - b.clientWidth,
              c: c.scrollWidth - c.clientWidth,
            }
          })
          t.ok(
            o.right <= o.vw + 0.5,
            `${p.slug} 블록 오른쪽 ${o.right} > ${o.vw}`
          )
          t.eq([o.b, o.c], [0, 0], `${p.slug} 블록 · 코드 가로 넘침`)
          t.eq(
            await axe(t.page, '[data-testid="usage"]'),
            "",
            `${p.slug} 다크 axe`
          )
        }
      },
      {
        context: { viewport: { width: 360, height: 800 }, colorScheme: "dark" },
      }
    )
}

// 캔버스 보기(canvas — 컴포넌트 테스트가 도는 보기)에는 블록이 없고 데모가 h1(· 앱 공용 줄) 바로 뒤 — 문서 블록이 컴포넌트 테스트의 위치를 밀지 않게 막는다
tests[
  "D4 캔버스 보기(x-kui-view: canvas) — 블록 0 · 데모가 h1 바로 뒤(컴포넌트 테스트의 위치 그대로)"
] = Object.assign(
  async (t) => {
    for (const p of P) {
      await go(t, p.slug)
      t.eq(
        await t.page.evaluate(() => {
          let prev = document.querySelector(
            '[data-slot="scope"]'
          )?.previousElementSibling
          if (prev?.dataset.testid === "part-entry")
            prev = prev.previousElementSibling
          return [
            document.querySelectorAll('[data-testid="usage"]').length,
            prev?.tagName,
          ]
        }),
        [0, "H1"],
        `${p.slug} 캔버스 보기`
      )
    }
  },
  { context: { extraHTTPHeaders: { "x-kui-view": "canvas" } } }
)

// 블록은 문서 보기(docs)에서 검사한다 — 컴포넌트 테스트 보기의 요청 헤더(x-kui-view: canvas · scripts/check-parts.mjs)를 비움
export default {
  slug: "parts-usage",
  path: "/",
  context: { extraHTTPHeaders: {} },
  tests,
}
