// 등록r 어드민 등록(명세 70 등록r · 판정 「6번도 둘다 가능한데 A를 기본으로」 · 3A 오류 요약) — 서버가 사진 묶음을 받아 전달한다
// 배치 선택 ?layout=one(한 열 560 + 버튼은 맨 아래 — 보조 왼쪽 · 주 오른쪽 · 05 70-5)
import type { Metadata } from "next"
import { FormPage, Skeleton } from "kriedombu-ui"

import { screenCopy } from "@/lib/screens/screen-copy"
import type { ProductDraft } from "@/lib/screens/types"

import { ErrorFill, ForbiddenFill, GuestFill } from "../../../../_sample/fills"
import { one, readState, type SearchParams } from "../../../../_sample/states"
import { getJson } from "../../../../_sample/server-api"
import { CreateForm } from "./create-form"

const c = screenCopy.create
export const metadata: Metadata = { title: c.title }

export default async function CreatePage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const sp = await searchParams
  const state = readState(sp)
  if (state === "loading")
    return (
      <FormPage
        width="full"
        header={{ title: c.title, description: c.description }}
        loading={{ label: c.loading, "data-testid": "loading" }}
        aside={<Skeleton shape="box" />}
      >
        <Skeleton shape="box" />
      </FormPage>
    )
  const r = await getJson<ProductDraft>("/admin/products/draft", state)
  if (!r.ok) {
    if (r.status === 401)
      return <GuestFill next="/screens/admin/products/new" />
    if (r.status === 403) return <ForbiddenFill home="/screens/admin" />
    return (
      <FormPage width="full" header={{ title: c.title }}>
        <ErrorFill title={c.errorTitle} />
      </FormPage>
    )
  }
  return (
    <CreateForm
      draft={r.data}
      state={state}
      layout={one(sp.layout) === "one" ? "one" : "two"}
    />
  )
}
