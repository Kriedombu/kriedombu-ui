import type { Metadata } from "next"
import { Suspense } from "react"

import { searchIndex } from "../../_showcase/search-index"
import { SearchResults } from "../../_showcase/search-results"

export const metadata: Metadata = { title: "검색 결과" }

/** 검색 결과 — 색인(컴포넌트 · 템플릿 · 글 문서의 페이지와 절)은 빌드 때 만들고, 주소의 ?q=는 브라우저에서 읽어 맞춘다 */
export default function SearchPage() {
  return (
    <div className="sc-docs" data-wide="" data-solo="">
      <div className="sc-main">
        <Suspense fallback={null}>
          <SearchResults index={searchIndex()} />
        </Suspense>
      </div>
    </div>
  )
}
