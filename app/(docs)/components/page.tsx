import type { Metadata } from "next"

import { PageHead } from "kriedombu-ui"

import { ComponentList, type ListGroup } from "../../_showcase/component-list"
import { DocsPage } from "../../_showcase/docs"
import { manifestOf, manifestsOf } from "../../_showcase/manifest"
import {
  COMPONENTS,
  COMPONENT_GROUPS,
  GROUP_NOTE,
  componentHref,
  firstName,
} from "../../_showcase/site"

export const metadata: Metadata = { title: "컴포넌트" }

/** 목록에 넘길 값 — 레지스트리 · 매니페스트는 서버에서만 읽고(fs) 브라우저에는 다 만든 글만 */
const GROUPS: ListGroup[] = COMPONENT_GROUPS.map((g, i) => ({
  id: `group-${i}`,
  name: g.name,
  note: GROUP_NOTE[g.name] ?? "",
  items: g.items.map((p) => {
    const summary = manifestOf(p)?.summary ?? ""
    const names = p.name.split(" · ").map((n) => n.replace(/\*$/, ""))
    const heroui = manifestsOf(p).flatMap((m) => m.replaces?.heroui ?? [])
    return {
      slug: p.slug,
      href: componentHref(p.slug),
      name: firstName(p),
      ko: p.title,
      layer: p.layer,
      summary,
      hay: [...names, p.title, summary, ...heroui].join(" ").toLowerCase(),
    }
  }),
}))

/** 컴포넌트 목록(설계 4절) — 찾기 · 단계 필터 · 기능 그룹 15 · 카드(미리보기 그림 · 이름 · 한글 이름 · 단계 · 한 줄 설명).
 *  넓으면 세로 카드 3열, 639 이하는 가로 카드 한 열(설계 4-4 — 125개를 큰 카드 한 열로 늘어놓지 않음) */
export default function ComponentsPage() {
  return (
    <DocsPage area="components" current="/components" wide>
      <ComponentList
        groups={GROUPS}
        head={
          <PageHead
            title="컴포넌트"
            size="display"
            description={`웹과 어드민이 함께 쓰는 ${COMPONENTS.length}개를 기능별 ${COMPONENT_GROUPS.length}개 묶음으로 나눴습니다. 미리보기는 실제 컴포넌트를 렌더한 그림이고 기본 테마 · 보통 밀도입니다.`}
          />
        }
      />
    </DocsPage>
  )
}
