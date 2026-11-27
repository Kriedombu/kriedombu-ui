// 화면5 · 화면5r 설정(명세 70 화면5 · 판정 7A · 1D 2B) — 83 → 53 EditableSection 카드(담당자 · 회사 · 비밀번호) + 48 판(알림 34 스위치)
// 카드 두 열은 부모 760부터(94 Columns section · 사이 --card-p — 05 「설정 구역 카드 사이」), 위 맞춤. 한 번에 한 구역만 고친다
import type { Metadata } from "next"
import { Columns, PageHead, Skeleton } from "kriedombu-ui"

import { screenCopy } from "@/lib/screens/screen-copy"
import type { Settings } from "@/lib/screens/types"

import {
  ErrorFill,
  ForbiddenFill,
  GuestFill,
  LoadingFill,
} from "../../../_sample/fills"
import { PageBody } from "../../../_sample/page-body"
import { readState, type SearchParams } from "../../../_sample/states"
import { getJson } from "../../../_sample/server-api"
import { SettingsView } from "./settings-view"

const c = screenCopy.settings
export const metadata: Metadata = { title: c.title }

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const state = readState(await searchParams)
  const head = <PageHead title={c.title} description={c.description} />
  if (state === "loading")
    return (
      <PageBody size="full">
        {head}
        <LoadingFill label={c.loading}>
          <Columns kind="section">
            <Skeleton shape="box" />
            <Skeleton shape="box" />
            <Skeleton shape="box" />
            <Skeleton shape="box" />
          </Columns>
        </LoadingFill>
      </PageBody>
    )
  const r = await getJson<Settings>("/admin/settings", state)
  if (!r.ok) {
    if (r.status === 401) return <GuestFill next="/screens/admin/settings" />
    if (r.status === 403) return <ForbiddenFill home="/screens/admin" />
    return (
      <PageBody size="full">
        {head}
        <ErrorFill title={c.errorTitle} />
      </PageBody>
    )
  }
  return (
    <PageBody size="full">
      {head}
      <SettingsView data={r.data} state={state} />
    </PageBody>
  )
}
