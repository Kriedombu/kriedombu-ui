// 3A 목록 옆 상세 패널(명세 70 3A · 판정 1B 2A 3A 4A 5A · 05 60·70-29) — 위 줄(제목 · 건수) → 왼쪽 39 표(지금 줄 하나) + 오른쪽 패널 400
// 고른 줄은 주소 ?id=. 첫 모습은 패널에 67 line, 빈 목록이면 패널 없음. 부모 800 아래는 상세가 화면 전체(서랍 아님)
import type { Metadata } from "next"
import { PageHead, Skeleton } from "kriedombu-ui"

import { screenCopy } from "@/lib/screens/screen-copy"
import type { ApplicationPage } from "@/lib/screens/types"

import {
  ErrorFill,
  ForbiddenFill,
  GuestFill,
  LoadingFill,
} from "../../../_sample/fills"
import { PageBody } from "../../../_sample/page-body"
import { one, readState, type SearchParams } from "../../../_sample/states"
import { getJson } from "../../../_sample/server-api"
import { ApplicationsView } from "./applications-view"

const c = screenCopy.applications
export const metadata: Metadata = { title: c.title }

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const sp = await searchParams
  const state = readState(sp)
  if (state === "loading")
    return (
      <PageBody size="full">
        <PageHead title={c.title} />
        <LoadingFill label={c.loading}>
          <Skeleton lines={8} />
        </LoadingFill>
      </PageBody>
    )
  const r = await getJson<ApplicationPage>("/admin/applications", state)
  if (!r.ok) {
    if (r.status === 401)
      return <GuestFill next="/screens/admin/applications" />
    if (r.status === 403) return <ForbiddenFill home="/screens/admin" />
    return (
      <PageBody size="full">
        <PageHead title={c.title} />
        <ErrorFill title={c.errorTitle} />
      </PageBody>
    )
  }
  const asked = one(sp.id)
  // 강제한 명령 결과는 첫 줄의 패널에서 보인다
  const id =
    asked && r.data.items.some((a) => a.id === asked)
      ? asked
      : r.data.outcome
        ? r.data.items[0]?.id
        : undefined
  return <ApplicationsView data={r.data} currentId={id ?? null} state={state} />
}
