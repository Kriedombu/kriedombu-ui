import type { Metadata } from "next"
import Link from "next/link"
import { EmptyState } from "@heroui/react"

import { SearchForm } from "@/components/kit/search-form"
import { SearchDrawer } from "@/components/site/header-search"
import { reviewState } from "@/components/review/mode"
import { kitSamples } from "@/lib/sample/kit"

import { KitPage, KitSection, type SearchParams, one } from "../_parts/kit-page"

export const metadata: Metadata = { title: "머리글 검색 — 부품 견본" }

// 상태 스위치는 검토 모드에서만(일반 빌드는 무시 — backlog 14)
const STATES = [{ id: "open", label: "검색 서랍 연 상태" }] as const

// 견본 — 머리글 검색(backlog 11 · B3). 이 화면이 템플릿 머리글 검색의 결과 화면이다(부품 견본을 찾는다)
// ?q=검색어 · ?state=open이면 아래 서랍 견본을 연 채로(접근성 게이트가 연 서랍을 잰다)
export default async function SearchSamplePage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const sp = await searchParams
  const q = one(sp.q)
  const open = reviewState(STATES, sp.state) === "open"
  const hits = q
    ? kitSamples.filter((s) =>
        `${s.title} ${s.summary}`.toLowerCase().includes(q.toLowerCase())
      )
    : []

  return (
    <KitPage
      title="머리글 검색"
      lead="넓은 폭(1024px부터)은 머리글 안의 넓은 칸, 좁은 폭은 돋보기 단추 → 위에서 내려오는 서랍. 둘 다 GET 폼이라 자바스크립트 없이도 결과 주소(?q=)로 간다."
      source="backlog 11 · B3"
    >
      <KitSection
        title="결과"
        note="머리글 검색이 이 화면으로 온다 — 부품 견본의 이름 · 설명에서 찾는다."
      >
        <SearchForm
          action="/kit/search"
          label="부품 견본 검색"
          placeholder="예: 메뉴"
          defaultValue={q}
          className="max-w-xl"
        />
        {q ? (
          <div className="flex flex-col gap-3" aria-live="polite">
            <p className="font-semibold">
              ‘{q}’ 검색 결과 {hits.length}개
            </p>
            {hits.length ? (
              <ul className="flex flex-col divide-y divide-separator">
                {hits.map((s) => (
                  <li key={s.slug} className="flex flex-col gap-1 py-3">
                    <Link
                      href={`/kit/${s.slug}`}
                      className="font-semibold text-link underline underline-offset-4"
                    >
                      {s.title}
                    </Link>
                    <span className="text-sm text-muted">{s.summary}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState className="rounded-(--card-radius) border border-dashed border-border p-6">
                맞는 견본이 없어요. 다른 낱말로 찾아 보세요.
              </EmptyState>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted">
            검색어를 입력하면 여기에 결과가 나온다.
          </p>
        )}
      </KitSection>

      <KitSection
        title="아이콘 → 위 서랍"
        note="머리글의 좁은 폭 모양. 보내면 서랍이 닫히고 결과 화면으로 옮긴다(머리글은 레이아웃이라 닫지 않으면 열린 채 남는다)."
      >
        <div className="flex items-center gap-3">
          <SearchDrawer
            action="/kit/search"
            placeholder="검색어를 입력하세요"
            defaultOpen={open}
            classNames={{ trigger: "border border-separator" }}
          />
          <span className="text-sm text-muted">
            누르면 위에서 검색 서랍이 내려온다 ·{" "}
            <Link
              href="/kit/search?state=open"
              className="text-link underline underline-offset-4"
            >
              연 서랍 보기
            </Link>
          </span>
        </div>
      </KitSection>
    </KitPage>
  )
}
