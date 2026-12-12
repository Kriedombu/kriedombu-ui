// 상세r 어드민 상세(명세 70 상세r · 판정 「4번은 둘다 가능하긴한데 기본은 A로」) — 83(제목 · 배지 · 보조 줄 · 오른쪽 버튼) →
// 본문 48 패널들(44 · 42 card) + 사이드 영역 54 AsidePanel(요약 + 활동). 두 열은 부모 800부터 1fr + 320. 배치 선택 ?layout=tabs(한 열 + 77 탭)
// 상위 이동은 상단 바 현재 위치 하나(결정 147) — 「주문 목록」 항목이 온 목록의 조건을 복원한다(101 listBack → SetCrumb parentHref).
// 상태: 로딩(헤더 · 섹션 둘 · 사이드 영역 하나) · 오류(65 + 얼럿 안 되돌아가기 액션) · 권한 없음 · 성공 · 거절
import type { Metadata } from "next"
import {
  Alert,
  AlertActions,
  BackButton,
  DetailPage,
  ErrorState,
  Skeleton,
} from "kriedombu-ui"
import { listBack } from "kriedombu-ui/app"

import { screenCopy } from "@/lib/screens/screen-copy"
import type { OrderDetail } from "@/lib/screens/types"

import { ForbiddenFill, GuestFill } from "../../../../_sample/fills"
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
      // 불러오는 중 — 헤더가 없으니 템플릿이 제목 위치 스켈레톤(40%)를 본문 위에 그린다
      <DetailPage
        width="full"
        loading={{ label: c.loading, "data-testid": "loading" }}
        aside={<Skeleton shape="box" />}
      >
        <Skeleton shape="box" />
        <Skeleton shape="box" />
      </DetailPage>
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
    // 오류 — 65 얼럿 + 되돌아가기(명세 상세r 상태). 헤더 위 상위 링크가 아니라 얼럿 안 복구 액션(상위 이동은 상단 바 하나 — 결정 147)
    return (
      <DetailPage width="full" header={{ title: c.errorTitle, isHidden: true }}>
        <Alert
          tone="danger"
          live="alert"
          title={c.errorTitle}
          description={r.problem.detail}
        >
          <AlertActions>
            <BackButton variant="outline" href={back} label={c.back} />
          </AlertActions>
        </Alert>
      </DetailPage>
    )
  }
  return (
    <OrderDetailView
      order={r.data}
      back={back}
      state={state}
      layout={one(sp.layout) === "tabs" ? "tabs" : "two"}
    />
  )
}
