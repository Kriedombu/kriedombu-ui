// 1B 문서 + 패널(명세 70 1B · 판정 1B) · 2A 휴대폰(그 좁은 꼴 — 부모 768 아래 · 05 40-14)
// 위 줄(뒤로 링크 · 제목 한 줄 말줄임 · 120) → 94 SplitPane(왼쪽 문서 · 오른쪽 대화 + 점수 + 글 쓰는 줄). 전체 높이 틀 안에서 칸마다 따로 스크롤
// ?frame=2a는 같은 틀을 폰 폭 칸(480)에 담아 큰 화면에서도 2A를 본다(검토용)
import type { Metadata } from "next"
import { cookies } from "next/headers"
import { Skeleton } from "kriedombu-ui"

import { screenCopy } from "@/lib/screens/screen-copy"
import type { Review } from "@/lib/screens/types"

import {
  ErrorFill,
  ForbiddenFill,
  GuestFill,
  LoadingFill,
} from "../../../../_sample/fills"
import { NoticeOne } from "../../../../_sample/notice-one"
import { PageBody } from "../../../../_sample/page-body"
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
      <PageBody size="full">
        <h1 className="sr-only">{c.loading}</h1>
        <LoadingFill label={c.loading}>
          <Skeleton width="50%" />
          <Skeleton lines={10} />
        </LoadingFill>
      </PageBody>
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
        <NoticeOne
          inShell
          title={screenCopy.notice.kinds["404"].title}
          description={screenCopy.notice.kinds["404"].text}
        />
      )
    return (
      <PageBody size="full">
        <h1 className="sr-only">{c.errorTitle}</h1>
        <ErrorFill title={c.errorTitle} />
      </PageBody>
    )
  }
  const saved = Number((await cookies()).get("kui-ratio")?.value)
  const ratio = saved > 0 && saved < 1 ? saved : 0.5
  return (
    <ReviewFrame review={r.data} state={state} phone={phone} ratio={ratio} />
  )
}
