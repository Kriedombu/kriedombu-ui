// 1B 문서 + 패널(명세 70 1B · 판정 1B) · 2A 휴대폰(그 좁은 형태 — 부모 768 아래 · 05 40-14)
// 위 줄(뒤로 링크 · 제목 한 줄 말줄임 · 120) → 94 SplitPane(왼쪽 문서 · 오른쪽 대화 + 점수 + 글 쓰는 줄). 전체 높이 템플릿 안에서 영역마다 따로 스크롤
// ?frame=2a는 같은 템플릿을 폰 너비 영역(480)에 담아 큰 화면에서도 2A를 본다(검토용)
import type { Metadata } from "next"
import { cookies } from "next/headers"
import { DetailPage, ErrorState, Skeleton } from "kriedombu-ui"

import { screenCopy } from "@/lib/screens/screen-copy"
import type { Review } from "@/lib/screens/types"

import { ErrorFill, ForbiddenFill, GuestFill } from "../../../../_sample/fills"
import { one, readState, type SearchParams } from "../../../../_sample/states"
import { getJson } from "../../../../_sample/server-api"
import { ReviewFrame } from "./review-frame"

const c = screenCopy.review
type Props = { params: Promise<{ id: string }>; searchParams: SearchParams }

export const metadata: Metadata = { title: c.doc }

export default async function ReviewPage({ params, searchParams }: Props) {
  const { id } = await params
  const sp = await searchParams
  const state = readState(sp)
  const phone = one(sp.frame) === "2a"
  if (state === "loading")
    return (
      // 불러오는 중 · 오류 — 상세 템플릿 한 열(D10 ④). 다 받으면 문서 템플릿(DocumentPage)
      <DetailPage
        width="full"
        header={{ title: c.loading, isHidden: true }}
        loading={{ label: c.loading, "data-testid": "loading" }}
      >
        <div className="grid gap-(--kui-k)">
          <Skeleton width="50%" />
          <Skeleton lines={10} />
        </div>
      </DetailPage>
    )
  const r = await getJson<Review>(
    `/admin/reviews/${encodeURIComponent(id)}`,
    state
  )
  if (!r.ok) {
    if (r.status === 401)
      return <GuestFill next={`/screens/admin/review/${id}`} />
    if (r.status === 403) return <ForbiddenFill home="/screens/admin" />
    if (r.status === 404)
      return (
        <ErrorState
          variant="page"
          inShell
          title={screenCopy.notice.kinds["404"].title}
          description={screenCopy.notice.kinds["404"].text}
        />
      )
    return (
      <DetailPage width="full" header={{ title: c.errorTitle, isHidden: true }}>
        <ErrorFill title={c.errorTitle} />
      </DetailPage>
    )
  }
  const saved = Number((await cookies()).get("kui-ratio")?.value)
  const ratio = saved > 0 && saved < 1 ? saved : 0.5
  return (
    <ReviewFrame review={r.data} state={state} phone={phone} ratio={ratio} />
  )
}
