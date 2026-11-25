import { PageCrumbs } from "@/components/kit/page-crumbs"
import { Container } from "@/components/site/container"

// 견본 페이지 틀 — 템플릿 전용(잎으로 파생할 때 app/(site)/(sample)째 지운다)
// 제목 · 한 줄 설명 · 출처(backlog) + 견본 칸(KitSection)들. 상태는 주소(?state=…)로 연다 — 접근성 게이트가 그 경로를 잰다
// 현재 위치는 PageCrumbs(HeroUI Breadcrumbs — 클라이언트 이동은 견본 레이아웃의 AriaRouter가 잇는다)

export type SearchParams = Promise<
  Record<string, string | string[] | undefined>
>

/** 주소 값 하나(같은 이름이 여럿이면 첫째) */
export function one(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v)?.trim() || undefined
}

export function KitPage({
  title,
  lead,
  source,
  children,
}: {
  title: string
  lead: React.ReactNode
  source: string
  children: React.ReactNode
}) {
  return (
    <Container className="flex flex-col gap-10 py-10 md:py-14">
      <header className="flex max-w-3xl flex-col gap-3">
        <PageCrumbs items={[{ title: "부품 견본", href: "/kit" }, { title }]} />
        <h1 className="font-heading text-2xl font-bold md:text-3xl">{title}</h1>
        <p className="text-muted">{lead}</p>
        <p className="text-sm text-muted">출처: {source}</p>
      </header>
      {children}
    </Container>
  )
}

export function KitSection({
  title,
  note,
  children,
}: {
  title: string
  note?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="flex min-w-0 flex-col gap-4 border-t border-separator pt-8">
      <div className="flex max-w-3xl flex-col gap-1">
        <h2 className="font-heading text-xl font-bold">{title}</h2>
        {note && <p className="text-sm text-muted">{note}</p>}
      </div>
      {children}
    </section>
  )
}
