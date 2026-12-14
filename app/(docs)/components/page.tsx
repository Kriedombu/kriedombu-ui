import type { Metadata } from "next"
import Link from "next/link"

import { PageHead, SectionHead } from "kriedombu-ui"

import { DocsPage } from "../../_showcase/docs"
import {
  COMPONENTS,
  COMPONENT_GROUPS,
  componentHref,
  firstName,
} from "../../_showcase/site"

export const metadata: Metadata = { title: "컴포넌트" }

/** 컴포넌트 목록(설계 4절) — 골격. 미리보기 카드 · 찾기 · 단계 필터는 3단계에서 */
export default function ComponentsPage() {
  return (
    <DocsPage area="components" current="/components" wide>
      <PageHead
        title="컴포넌트"
        size="display"
        description={`웹과 어드민이 함께 쓰는 ${COMPONENTS.length}개를 기능별 ${COMPONENT_GROUPS.length}개 묶음으로 나눴습니다.`}
      />
      {COMPONENT_GROUPS.map((g) => (
        <section key={g.name} aria-label={g.name}>
          <SectionHead title={g.name} />
          <ul>
            {g.items.map((p) => (
              <li key={p.slug}>
                <Link href={componentHref(p.slug)}>{firstName(p)}</Link>
                {` — ${p.title}`}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </DocsPage>
  )
}
