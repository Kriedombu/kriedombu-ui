import type { Metadata } from "next"
import { PageHead } from "kriedombu-ui"

export const metadata: Metadata = { title: "검색 결과" }

type Props = { searchParams: Promise<{ q?: string | string[] }> }

/** 검색 결과(설계 7-3) — 골격. 색인 · 종류 칩 · 결과 줄은 6단계에서 */
export default async function SearchPage({ searchParams }: Props) {
  const raw = (await searchParams).q
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? ""
  return (
    <div className="sc-docs" data-wide="">
      <div />
      <div className="sc-main">
        <PageHead
          title="검색 결과"
          size="display"
          {...(q && { description: `「${q}」` })}
        />
      </div>
    </div>
  )
}
