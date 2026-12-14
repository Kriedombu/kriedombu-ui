import Link from "next/link"

import { PageHead } from "kriedombu-ui"

import { AREAS } from "./site"

/** 문서 사이트 홈(설계 3절) — 골격. 주석 그림 · 구성 카드 · 원칙 · 활용 사례는 7단계에서 채운다 */
export function Home() {
  return (
    <div className="sc-home">
      <PageHead
        title="kriedombu-ui"
        size="display"
        description="웹과 어드민이 함께 쓰는 React 디자인 시스템입니다."
      />
      <ul>
        {AREAS.map((a) => (
          <li key={a.key}>
            <Link href={a.href}>{a.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
