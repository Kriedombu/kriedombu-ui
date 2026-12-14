import { OverviewPage } from "kriedombu-ui"

import GuidePage from "../../../(kui)/guide/page"

export { metadata } from "../../../(kui)/guide/page"

/** 공개 미리보기의 가이드(결정 204) — 같은 가이드 본문을 쇼케이스 셸(헤더 · 푸터) 안에 그린다.
 * 일반 빌드의 /guide 가 이 페이지(next.config rewrites). 검토 빌드 · 개발 서버의 /guide 는 (kui) 데모 셸 그대로(가이드 테스트 보존).
 * 너비 · container kui 는 데모 셸(.demo-page) 대신 OverviewPage(page 1200)가 준다 — 가이드 안 @min-[760px]/kui 질의가 같은 기준으로 돈다 */
export default function ShowcaseGuidePage() {
  return (
    <OverviewPage width="page">
      <GuidePage />
    </OverviewPage>
  )
}
