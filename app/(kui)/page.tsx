import Link from "next/link"

import { SCREENS } from "../(sample)/_sample/registry"
import { PARTS } from "./parts/registry"

/** 부품 견본과 견본 화면의 목차 — 등록표에서 저절로 는다. 공통 시험이 이 링크로 쪽을 모은다(부품 /parts/ · 화면 [data-screen]) */
export default function Page() {
  const groups = [...new Set(PARTS.map((p) => p.group))]
  const screenGroups = [...new Set(SCREENS.map((s) => s.group))]
  return (
    <>
      <h1 className="text-xl font-bold">디자인 시스템 부품 견본</h1>
      {screenGroups.map((g) => (
        <section key={g} className="demo-section">
          <h2>{g}</h2>
          <ul className="demo-row">
            {SCREENS.filter((s) => s.group === g).map((s) => (
              <li key={s.slug}>
                <Link href={s.path} data-screen={s.slug} className="underline">
                  {s.no} — {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {groups.map((g) => (
        <section key={g} className="demo-section">
          <h2>{g}</h2>
          <ul className="demo-row">
            {PARTS.filter((p) => p.group === g).map((p) => (
              <li key={p.slug}>
                <Link href={`/parts/${p.slug}`} className="underline">
                  {p.no} {p.name} — {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
