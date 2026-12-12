"use client"

// 그리다 던진 오류의 화면(Next error.tsx — 루트 세그먼트 · 결정 198 ④ E3). 루트 레이아웃(테마 · 라우터 · 토스트)은 그대로 두고
// 그 아래(셸 · 페이지)를 셸 없는 템플릿 PlainFrame + ErrorState page 500으로 바꾼다. 오류 글 · 스택 · digest는 보이지 않는다(ErrorState 원칙)
// 다시 시도 = Next retry(세그먼트를 다시 받아 그림) · 홈으로 = 첫 화면 · 그려지면 제목에 포커스(focusTitle — 누른 버튼이 사라져 포커스가 body로 떨어짐 · E4). 보고(기록)는 앱이 맡음 — 여기 useEffect에서 앱의 기록 도구로(E6)
import { useEffect } from "react"
import { ButtonLink, ErrorState, PlainFrame, useCopy } from "kriedombu-ui"

export default function Error({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  const copy = useCopy().errorState
  useEffect(() => {
    // 앱의 오류 기록 도구 위치 — 데모는 콘솔에만
    console.error(error)
  }, [error])
  return (
    <PlainFrame data-demo="error">
      {/* error.tsx는 metadata를 낼 수 없다 — 바뀐 화면의 문서 제목(React <title>) */}
      <title>{copy["500"].title}</title>
      <ErrorState
        variant="page"
        code={500}
        focusTitle
        onRetry={retry}
        actions={
          // 보조(왼쪽 · 테두리) — 주요 액션 다시 시도는 오른쪽(규칙 12)
          <ButtonLink href="/" variant="outline">
            {copy.home}
          </ButtonLink>
        }
      />
    </PlainFrame>
  )
}
