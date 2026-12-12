// 샘플 화면과 템플릿의 등록표 — 첫 화면 목차 · 검토 바 · 공통 테스트(check-common의 [data-screen] 링크)가 여기서 읽는다
// layer는 Atomic Design 단계(app/(kui)/parts/layers.ts) — 샘플 화면 = 페이지 · 화면 템플릿 = 템플릿
// slug는 테스트 파일(tests/screens/<slug>.mjs)의 이름과 같다. 화면을 더하는 쪽은 이 표에 한 행
import type { LayerName } from "../../(kui)/parts/layers"

export type ScreenEntry = {
  /** 명세 70의 섹션 이름 */
  no: string
  slug: string
  title: string
  /** 처음 여는 주소(상태 없음) */
  path: string
  /** 이 화면에서만 들어가는 다음 주소(제출 뒤 화면 등) — 잔재 검사 5가 샘플 화면 파일마다 레지스트리 항목을 찾을 때 함께 본다 */
  steps?: string[]
  /** 예제 페이지(D10 ⑤) — 템플릿마다 실제 내용을 넣은 한 페이지 · 파일은 examples/<slug>.tsx(패키지에 포함됨) · 레지스트리 examples/examples.json */
  group: "샘플 화면" | "화면 템플릿" | "예제 페이지"
  layer: LayerName
}

export const SCREENS: ScreenEntry[] = [
  {
    no: "화면1",
    slug: "screen-1",
    title: "목록(상품 · 웹)",
    path: "/screens/products",
    group: "샘플 화면",
    layer: "페이지",
  },
  {
    no: "화면2",
    slug: "screen-2",
    title: "목록(어드민 표)",
    path: "/screens/admin/orders",
    group: "샘플 화면",
    layer: "페이지",
  },
  {
    no: "화면3",
    slug: "screen-3",
    title: "상세(상품 · 웹)",
    path: "/screens/products/p0001",
    group: "샘플 화면",
    layer: "페이지",
  },
  {
    no: "화면4",
    slug: "screen-4",
    title: "폼(주문서 · 웹)",
    path: "/screens/checkout",
    steps: ["/screens/checkout/done"],
    group: "샘플 화면",
    layer: "페이지",
  },
  {
    no: "화면5 · 5r",
    slug: "screen-5",
    title: "설정",
    path: "/screens/admin/settings",
    group: "샘플 화면",
    layer: "페이지",
  },
  {
    no: "화면6 · 6r",
    slug: "screen-6",
    title: "로그인",
    path: "/screens/login",
    group: "샘플 화면",
    layer: "페이지",
  },
  {
    no: "오류 화면",
    slug: "screen-fail",
    title: "오류 화면(error · global-error · not-found)",
    path: "/screens/fail",
    group: "샘플 화면",
    layer: "페이지",
  },
  {
    no: "화면7",
    slug: "screen-7",
    title: "대시보드",
    path: "/screens/admin",
    group: "샘플 화면",
    layer: "페이지",
  },
  {
    no: "상세r",
    slug: "detail-r",
    title: "어드민 상세",
    path: "/screens/admin/orders/OR-3006",
    group: "샘플 화면",
    layer: "페이지",
  },
  {
    no: "등록r",
    slug: "create-r",
    title: "어드민 등록",
    path: "/screens/admin/products/new",
    group: "샘플 화면",
    layer: "페이지",
  },
  {
    no: "1B",
    slug: "frame-1b",
    title: "문서 + 패널",
    path: "/screens/admin/review/1",
    group: "화면 템플릿",
    layer: "템플릿",
  },
  {
    no: "2A",
    slug: "frame-2a",
    title: "휴대폰 — 이어짐과 이동 버튼",
    path: "/screens/admin/review/1?frame=2a",
    group: "화면 템플릿",
    layer: "템플릿",
  },
  {
    no: "3A",
    slug: "frame-3a",
    title: "목록 옆 상세 패널",
    path: "/screens/admin/applications",
    group: "화면 템플릿",
    layer: "템플릿",
  },
  {
    no: "4A",
    slug: "frame-4a",
    title: "안내 한 장",
    path: "/screens/notice?kind=404",
    group: "화면 템플릿",
    layer: "템플릿",
  },
  {
    no: "5A",
    slug: "frame-5a",
    title: "이어지는 표",
    path: "/screens/admin/reports",
    group: "화면 템플릿",
    layer: "템플릿",
  },
  {
    no: "예제1",
    slug: "example-list-page",
    title: "예제 페이지 ListPage(상품 목록)",
    path: "/examples/list-page",
    group: "예제 페이지",
    layer: "페이지",
  },
  {
    no: "예제2",
    slug: "example-form-page",
    title: "예제 페이지 FormPage(주문서)",
    path: "/examples/form-page",
    group: "예제 페이지",
    layer: "페이지",
  },
  {
    no: "예제3",
    slug: "example-detail-page",
    title: "예제 페이지 DetailPage(주문 상세)",
    path: "/examples/detail-page",
    group: "예제 페이지",
    layer: "페이지",
  },
  {
    no: "예제4",
    slug: "example-overview-page",
    title: "예제 페이지 OverviewPage(대시보드)",
    path: "/examples/overview-page",
    group: "예제 페이지",
    layer: "페이지",
  },
  {
    no: "예제5",
    slug: "example-list-detail-page",
    title: "예제 페이지 ListDetailPage(신청서 검토)",
    path: "/examples/list-detail-page",
    group: "예제 페이지",
    layer: "페이지",
  },
  {
    no: "예제6",
    slug: "example-document-page",
    title: "예제 페이지 DocumentPage(계약서 검토)",
    path: "/examples/document-page",
    group: "예제 페이지",
    layer: "페이지",
  },
  {
    no: "예제7",
    slug: "example-focus-page",
    title: "예제 페이지 FocusPage(로그인)",
    path: "/examples/focus-page",
    group: "예제 페이지",
    layer: "페이지",
  },
]
