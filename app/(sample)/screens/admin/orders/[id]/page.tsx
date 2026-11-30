// 상세r 어드민 상세(명세 70 상세r · 판정 「4번은 둘다 가능하긴한데 기본은 A로」) — 83(뒤로 · 제목 · 배지 · 보조 줄 · 오른쪽 단추) →
// 본문 48 판들(44 · 42 card) + 옆칸 54 AsidePanel(요약 + 활동). 두 열은 부모 800부터 1fr + 320. 배치 선택 ?layout=tabs(한 열 + 77 탭)
// 뒤로는 온 목록의 조건을 되살린다(101 listBack). 상태: 로딩(머리 · 구역 둘 · 옆칸 하나) · 오류(65 + 뒤로) · 권한 없음 · 성공 · 거절
import type { Metadata } from "next"
import { Alert, BackButton, ErrorState, Skeleton, Split } from "kriedombu-ui"
import { listBack } from "kriedombu-ui/app"

import { screenCopy } from "@/lib/screens/screen-copy"
import type { OrderDetail } from "@/lib/screens/types"

import {
  ForbiddenFill,
  GuestFill,
  LoadingFill,
} from "../../../../_sample/fills"
import { PageBody } from "../../../../_sample/page-body"
import { one, readState, type SearchParams } from "../../../../_sample/states"
import { getJson } from "../../../../_sample/server-api"
import { OrderDetailView } from "./order-detail"

const c = screenCopy.order
const LIST = "/screens/admin/orders"

type Props = { params: Promise<{ id: string }>; searchParams: SearchParams }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: decodeURIComponent((await params).id) }
}

export default async function OrderPage({ params, searchParams }: Props) {
  const { id } = await params
  const sp = await searchParams
  const state = readState(sp)
  const back = listBack(sp.from, LIST)
  if (state === "loading")
    return (
      <PageBody size="full">
        <LoadingFill label={c.loading}>
          <div className="flex flex-col gap-(--kui-sec)">
            <Skeleton width="40%" />
            <Split layout="aside" asideWidth={320}>
              <div className="flex flex-col gap-(--kui-sec)">
                <Skeleton shape="box" />
                <Skeleton shape="box" />
              </div>
              <Skeleton shape="box" />
            </Split>
          </div>
        </LoadingFill>
      </PageBody>
    )
  const r = await getJson<OrderDetail>(
    `/admin/orders/${encodeURIComponent(id)}`,
    state
  )
  if (!r.ok) {
    if (r.status === 401) return <GuestFill next={`${LIST}/${id}`} />
    if (r.status === 403) return <ForbiddenFill home="/screens/admin" />
    if (r.status === 404)
      return (
        <ErrorState
          variant="page"
          inShell
          title={screenCopy.notice.kinds["404"].title}
          description={screenCopy.notice.kinds["404"].text}
          actions={<BackButton variant="outline" href={back} label={c.back} />}
        />
      )
    // 오류 — 65 알림 + 뒤로(명세 상세r 상태)
    return (
      <PageBody size="full">
        <div>
          <BackButton href={back} label={c.back} />
        </div>
        <h1 className="sr-only">{c.errorTitle}</h1>
        <Alert
          tone="danger"
          live="alert"
          title={c.errorTitle}
          description={r.problem.detail}
        />
      </PageBody>
    )
  }
  return (
    <PageBody size="full">
      <OrderDetailView
        order={r.data}
        back={back}
        state={state}
        layout={one(sp.layout) === "tabs" ? "tabs" : "two"}
      />
    </PageBody>
  )
}
