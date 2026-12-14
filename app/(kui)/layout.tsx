import { ScrollTop } from "kriedombu-ui/next"

import { REVIEW_MODE } from "../_review/mode"
import { ShowcaseFrame } from "../_showcase/frame"

/** 데모 셸 — 경로가 바뀌면 맨 위에서 시작한다(107 ScrollTop · 05 60·70-34 앱이 고름).
 * 공개 빌드(검토 모드 아님 — 공개 미리보기)에서는 쇼케이스 셸(헤더 · 푸터) 안에 같은 데모 영역(.demo-page — 너비 1200 · 컨테이너 kui)을 둔다(결정 207).
 * 검토 빌드 · 개발 서버는 그대로 — 컴포넌트 테스트 · 그림 기준이 그 모양에서 돈다. rewrites로 나누지 않는 것은 상세가 쿼리로 바뀌기 때문(결정 206 — rewrite 캐시) */
export default function KuiLayout({ children }: { children: React.ReactNode }) {
  if (!REVIEW_MODE)
    return (
      <ShowcaseFrame>
        <div className="demo-page">
          <ScrollTop />
          {children}
        </div>
      </ShowcaseFrame>
    )
  return (
    <main id="main" tabIndex={-1} className="demo-page">
      <ScrollTop />
      {children}
    </main>
  )
}
