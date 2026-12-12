// 견본 화면과 틀의 등록표 — 첫 화면 목차 · 검토 막대 · 공통 시험(check-common의 [data-screen] 링크)이 여기서 읽는다
// layer는 Atomic Design 층(app/(kui)/parts/layers.ts) — 견본 화면 = 페이지 · 화면 틀 = 템플릿
// slug는 시험 파일(tests/screens/<slug>.mjs)의 이름과 같다. 화면을 더하는 쪽은 이 표에 한 줄
import type { LayerName } from "../../(kui)/parts/layers"

export type ScreenEntry = {
  /** 명세 70의 절 이름 */
  no: string
  slug: string
  title: string
  /** 처음 여는 주소(상태 없음) */
  path: string
  /** 이 화면에서만 들어가는 다음 주소(제출 뒤 화면 등) — 잔재 검사 5가 견본 화면 파일마다 대장 줄을 찾을 때 함께 본다 */
  steps?: string[]
  /** 황금 페이지(D10 ⑤) — 틀마다 실제 내용을 넣은 한 장 · 파일은 golden/<slug>.tsx(패키지에 실림) · 대장 golden/golden.json */
  group: "견본 화면" | "화면 틀" | "황금 페이지"
  layer: LayerName
}

export const SCREENS: ScreenEntry[] = [
  {
    no: "화면1",
    slug: "screen-1",
    title: "목록(상품 · 웹)",
    path: "/screens/products",
    group: "견본 화면",
    layer: "페이지",
  },
  {
    no: "화면2",
    slug: "screen-2",
    title: "목록(어드민 표)",
    path: "/screens/admin/orders",
    group: "견본 화면",
    layer: "페이지",
  },
  {
    no: "화면3",
    slug: "screen-3",
    title: "상세(상품 · 웹)",
    path: "/screens/products/p0001",
    group: "견본 화면",
    layer: "페이지",
  },
  {
    no: "화면4",
    slug: "screen-4",
    title: "폼(주문서 · 웹)",
    path: "/screens/checkout",
    steps: ["/screens/checkout/done"],
    group: "견본 화면",
    layer: "페이지",
  },
  {
    no: "화면5 · 5r",
    slug: "screen-5",
    title: "설정",
    path: "/screens/admin/settings",
    group: "견본 화면",
    layer: "페이지",
  },
  {
    no: "화면6 · 6r",
    slug: "screen-6",
    title: "로그인",
    path: "/screens/login",
    group: "견본 화면",
    layer: "페이지",
  },
  {
    no: "오류 화면",
    slug: "screen-fail",
    title: "오류 화면(error · global-error · not-found)",
    path: "/screens/fail",
    group: "견본 화면",
    layer: "페이지",
  },
  {
    no: "화면7",
    slug: "screen-7",
    title: "대시보드",
    path: "/screens/admin",
    group: "견본 화면",
    layer: "페이지",
  },
  {
    no: "상세r",
    slug: "detail-r",
    title: "어드민 상세",
    path: "/screens/admin/orders/OR-3006",
    group: "견본 화면",
    layer: "페이지",
  },
  {
    no: "등록r",
    slug: "create-r",
    title: "어드민 등록",
    path: "/screens/admin/products/new",
    group: "견본 화면",
    layer: "페이지",
  },
  {
    no: "1B",
    slug: "frame-1b",
    title: "문서 + 패널",
    path: "/screens/admin/review/1",
    group: "화면 틀",
    layer: "템플릿",
  },
  {
    no: "2A",
    slug: "frame-2a",
    title: "휴대폰 — 이어짐과 이동 단추",
    path: "/screens/admin/review/1?frame=2a",
    group: "화면 틀",
    layer: "템플릿",
  },
  {
    no: "3A",
    slug: "frame-3a",
    title: "목록 옆 상세 패널",
    path: "/screens/admin/applications",
    group: "화면 틀",
    layer: "템플릿",
  },
  {
    no: "4A",
    slug: "frame-4a",
    title: "안내 한 장",
    path: "/screens/notice?kind=404",
    group: "화면 틀",
    layer: "템플릿",
  },
  {
    no: "5A",
    slug: "frame-5a",
    title: "이어지는 표",
    path: "/screens/admin/reports",
    group: "화면 틀",
    layer: "템플릿",
  },
  {
    no: "황금1",
    slug: "golden-list-page",
    title: "황금 페이지 ListPage(상품 목록)",
    path: "/golden/list-page",
    group: "황금 페이지",
    layer: "페이지",
  },
  {
    no: "황금2",
    slug: "golden-form-page",
    title: "황금 페이지 FormPage(주문서)",
    path: "/golden/form-page",
    group: "황금 페이지",
    layer: "페이지",
  },
  {
    no: "황금3",
    slug: "golden-detail-page",
    title: "황금 페이지 DetailPage(주문 상세)",
    path: "/golden/detail-page",
    group: "황금 페이지",
    layer: "페이지",
  },
  {
    no: "황금4",
    slug: "golden-overview-page",
    title: "황금 페이지 OverviewPage(대시보드)",
    path: "/golden/overview-page",
    group: "황금 페이지",
    layer: "페이지",
  },
  {
    no: "황금5",
    slug: "golden-list-detail-page",
    title: "황금 페이지 ListDetailPage(신청서 검토)",
    path: "/golden/list-detail-page",
    group: "황금 페이지",
    layer: "페이지",
  },
  {
    no: "황금6",
    slug: "golden-document-page",
    title: "황금 페이지 DocumentPage(계약서 검토)",
    path: "/golden/document-page",
    group: "황금 페이지",
    layer: "페이지",
  },
  {
    no: "황금7",
    slug: "golden-focus-page",
    title: "황금 페이지 FocusPage(로그인)",
    path: "/golden/focus-page",
    group: "황금 페이지",
    layer: "페이지",
  },
]
