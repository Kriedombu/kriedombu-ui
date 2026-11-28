// 화면4의 완료 — 4A 완료 꼴(68 page · 셸 안 최소 420 · 위 작은 글). 주문 번호로 정적 견본 값을 다시 읽으므로 새로고침해도 같은 완료이고 다시 주문하지 않는다.
// 강제 경고(?state=warn — 검토 모드)면 완료 + 경고
import type { Metadata } from "next"
import { Alert, ButtonLink, ErrorState } from "kriedombu-ui"

import { screenCopy } from "@/lib/screens/screen-copy"
import type { PlacedOrder } from "@/lib/screens/types"

import { FocusTitle } from "../../../../_sample/focus-title"
import { one, readState, type SearchParams } from "../../../../_sample/states"
import { getJson } from "../../../../_sample/server-api"

const c = screenCopy.checkout
export const metadata: Metadata = { title: c.doneTitle }

export default async function DonePage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const sp = await searchParams
  const id = one(sp.id) ?? ""
  const r = await getJson<PlacedOrder>(
    `/orders/${encodeURIComponent(id)}`,
    readState(sp)
  )
  if (!r.ok)
    return (
      <>
        <FocusTitle />
        <ErrorState
          variant="page"
          inShell
          title={screenCopy.notice.kinds["404"].title}
          description={screenCopy.notice.kinds["404"].text}
          actions={
            <ButtonLink href="/screens/products">{c.doneList}</ButtonLink>
          }
        />
      </>
    )
  return (
    <ErrorState
      variant="page"
      inShell
      overline={c.doneNo(r.data.id)}
      title={c.doneTitle}
      description={c.doneText}
      actions={
        <>
          <ButtonLink variant="outline" href="/screens/products">
            {c.doneList}
          </ButtonLink>
          <ButtonLink href="/screens/products">{c.doneHome}</ButtonLink>
        </>
      }
    >
      {r.data.warning && (
        <Alert
          tone="warning"
          title={r.data.warning.title}
          description={r.data.warning.detail}
        />
      )}
      <FocusTitle />
    </ErrorState>
  )
}
