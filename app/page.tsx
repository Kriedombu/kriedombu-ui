import { ScrollTop } from "kriedombu-ui/next"

import { REVIEW_MODE } from "./_review/mode"
import { ReviewIndex } from "./(kui)/review-index"
import { Home } from "./_showcase/home"
import { Showcase } from "./_showcase/shell"

/** / — 검토 빌드 · 개발 서버는 판정 목차(공통 · 굵은 글 · 카드 너비 · 강조색 검사가 그 링크로 페이지를 모음), 공개 빌드는 문서 사이트 홈.
 * 빌드 때 값(REVIEW_MODE)으로 고른다 — 공개 빌드의 rewrite(/ → /showcase)는 지웠다(설계 1-3 · 결정 206의 캐시 꼬임) */
export default function Root() {
  if (REVIEW_MODE)
    return (
      <main id="main" tabIndex={-1} className="demo-page">
        <ScrollTop />
        <ReviewIndex />
      </main>
    )
  return (
    <Showcase>
      <Home />
    </Showcase>
  )
}
