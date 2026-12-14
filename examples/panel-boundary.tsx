"use client"

// 예제 페이지 · 패널 에러 바운더리 — 패널 하나가 그리다 실패하면 그 패널 안만 ErrorState block(왼쪽 + 점선 · 다시 시도)으로 바꾼다.
// 대시보드 전체가 오류 전체 페이지(error.tsx)가 되지 않게. 패키지는 경계 컴포넌트를 두지 않는다 — Next catchError(next/error)가
// 다시 시도(retry — 그 패널을 다시 받아 그림) · 다른 주소로 옮기면 저절로 풀림 · notFound() · redirect()를 가로채지 않음을 맡는다.
// 경계 안에 Suspense를 둔다 — 패널 안 서버 컴포넌트가 던질 때 Suspense가 없으면 화면은 같아도 응답이 500, 있으면 200(check:examples-app ⑧이 잼).
// 쓰는 쪽(overview-page.tsx)과 같은 폴더에 둔다. 패널 제목이 h2라 오류 제목은 h3(level). 오류 값은 화면에 보이지 않고 앱의 기록 위치로(getting-started 섹션 6)
import { Suspense, useEffect, type ReactNode } from "react"
import { catchError, type ErrorInfo } from "next/error"
import { ErrorState } from "kriedombu-ui"

type Level = { level?: 2 | 3 | 4 }

function PanelError({ level = 3 }: Level, { error, retry }: ErrorInfo) {
  // 기록 위치 — 앱의 오류 기록 서비스로 바꾼다(getting-started 섹션 6)
  useEffect(() => {
    console.error(error)
  }, [error])
  return (
    <ErrorState
      variant="block"
      level={level}
      title="이 패널을 불러오지 못했습니다"
      onRetry={retry}
    />
  )
}

const Catch = catchError(PanelError)

/** 패널 안을 감싼다. loading은 패널이 불러오는 동안 그릴 것(앱이 시간을 측정해 고름 — 1초 안은 없음 · 4초 넘으면 Skeleton) */
export default function PanelBoundary({
  level,
  loading = null,
  children,
}: Level & { loading?: ReactNode; children: ReactNode }) {
  return (
    <Catch level={level}>
      <Suspense fallback={loading}>{children}</Suspense>
    </Catch>
  )
}
