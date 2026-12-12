// 없는 주소의 화면(Next not-found.tsx · 결정 198 ④ E3) — 셸 없는 템플릿 PlainFrame + ErrorState page 404(글은 패키지 글 404 · 샘플 화면 문구를 import하지 않음 — 데모를 지운 앱도 서야 함 · check:derive)
// 안내 한 페이지라 들어오면 제목에 포커스(05 정한 것 34 · focusTitle)
// 규칙 4.5 「없는 화면 · 권한 없음 · 조회 실패는 ErrorState」 — 직접 그리지 않는다
import type { Metadata } from "next"
import { ButtonLink, ErrorState, ko, PlainFrame } from "kriedombu-ui"

export const metadata: Metadata = { title: ko.errorState["404"].title }

export default function NotFound() {
  return (
    <PlainFrame data-demo="not-found">
      <ErrorState
        variant="page"
        code={404}
        focusTitle
        actions={<ButtonLink href="/">{ko.errorState.home}</ButtonLink>}
      />
    </PlainFrame>
  )
}
