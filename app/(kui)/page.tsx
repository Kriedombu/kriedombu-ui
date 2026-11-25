import Link from "next/link"

import { PARTS } from "./parts/registry"

/** 부품 견본의 목차 — 등록표에서 저절로 는다 */
export default function Page() {
  const groups = [...new Set(PARTS.map((p) => p.group))]
  return (
    <>
      <h1 className="text-xl font-bold">디자인 시스템 부품 견본</h1>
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
