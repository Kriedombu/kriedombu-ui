// 견본 화면의 글 한 벌 — 합니다체 · 물결 없음 · 쓰는 말(필터 · 선택 · 페이지 · 삭제 · 실행 취소 · 변경 · 홈으로 · 검색)
// 화면(app/(sample))과 목(lib/mock)이 함께 읽는다. 부품 안의 글은 패키지 문구(kriedombu-ui copy)가 맡는다(C-039)

/** 길이 시험의 글 — 한글 60자 · 영문 한 낱말 60자 */
export const KO60 =
  "온누리농산물영농조합법인경기남부지점온라인구매담당자전용이중골택배박스대형묶음상품이름이아주길게이어지는경우를시험하는글자"
export const EN60 =
  "Pneumonoultramicroscopicsilicovolcanoconiosisabcdefghijklmno"

export const won = (n: number) => `${n.toLocaleString("ko-KR")}원`
export const count = (n: number, unit = "건") =>
  `${n.toLocaleString("ko-KR")}${unit}`

export const copy = {
  site: {
    web: "크리돔부 자재몰",
    admin: "크리돔부 관리",
    index: "견본 화면",
  },
  states: {
    empty: "빈",
    loading: "로딩",
    error: "오류",
    reject: "거절",
    success: "성공",
    warn: "성공 + 경고",
    guest: "손님",
    forbidden: "권한 없음",
    many: "많음",
    long: "긴 문자열",
  },
  users: {
    member: "김민지(거래처 담당)",
    admin: "박서준(관리자)",
    viewer: "이도윤(보기 전용)",
  },
  review: {
    label: "견본 화면 검토",
  },
  problem: {
    network: {
      title: "연결이 끊겼습니다",
      detail: "연결이 잠시 끊겼습니다. 잠시 뒤 다시 시도해 주십시오.",
    },
    server: {
      title: "서버에 문제가 생겼습니다",
      detail: "서버에서 오류가 났습니다. 잠시 뒤 다시 시도해 주십시오.",
    },
    unexpected: {
      title: "요청을 처리하지 못했습니다",
      detail: "새로고침한 뒤 다시 시도해 주십시오.",
    },
    keyReused: {
      title: "같은 요청 번호를 다른 내용에 썼습니다",
      detail: "새로고침한 뒤 다시 시도해 주십시오.",
    },
    missingKey: {
      title: "요청 번호가 없습니다",
      detail: "새로고침한 뒤 다시 시도해 주십시오.",
    },
    badBody: {
      title: "요청을 읽지 못했습니다",
      detail: "입력한 내용을 확인한 뒤 다시 시도해 주십시오.",
    },
    changed: {
      title: "다른 사람이 먼저 변경했습니다",
      detail: "새로고침해 바뀐 내용을 확인한 뒤 다시 시도해 주십시오.",
    },
    forbidden: {
      title: "권한이 없습니다",
      detail:
        "이 화면은 관리자만 볼 수 있습니다. 권한이 필요하면 관리자에게 문의해 주십시오.",
    },
    guest: {
      title: "로그인이 필요합니다",
      detail: "로그인한 뒤 다시 시도해 주십시오.",
    },
    notFound: {
      title: "없는 항목입니다",
      detail:
        "삭제되었거나 주소가 바뀌었습니다. 목록에서 다시 선택해 주십시오.",
    },
    invalid: {
      title: "입력한 내용을 확인해 주십시오",
      detail: "표시된 칸을 고친 뒤 다시 시도해 주십시오.",
    },
  },
  /** 화면이 없는 상태를 채우는 기본 꼴(05 60·70-22 · 23) */
  fill: {
    loading: "불러오는 중입니다",
    errorTitle: "화면을 불러오지 못했습니다",
    errorText:
      "잠시 뒤 다시 시도해 주십시오. 계속 안 되면 고객센터에 문의해 주십시오.",
    retry: "다시 시도",
    forbiddenTitle: "이 화면을 볼 권한이 없습니다",
    forbiddenText: "권한이 필요하면 관리자에게 문의해 주십시오.",
    guestTitle: "로그인이 필요합니다",
    guestText: "로그인하면 이 화면을 볼 수 있습니다.",
    login: "로그인",
    home: "홈으로",
    back: "뒤로",
  },
  shell: {
    skip: "본문으로 건너뛰기",
    webNav: [
      { href: "/screens/products", label: "상품" },
      { href: "/screens/checkout", label: "주문서" },
      { href: "/screens/login", label: "로그인" },
    ],
    webDrawerTitle: "크리돔부 자재몰",
    cart: "장바구니",
    quote: "견적함",
    footerName: "크리돔부 자재몰",
    footerInfo: "견본 사업자 정보입니다. 실제 회사가 아닙니다.",
    footerLinks: [
      { href: "/screens/frames/notice?kind=terms", label: "이용약관" },
      {
        href: "/screens/frames/notice?kind=privacy",
        label: "개인정보처리방침",
      },
    ],
    adminGroups: {
      main: "주문과 거래",
      ops: "운영",
    },
    adminNav: {
      home: "대시보드",
      orders: "주문",
      orderList: "주문 목록",
      products: "상품",
      productNew: "상품 등록",
      applications: "신청서",
      review: "문서 검토",
      reports: "보고",
      settings: "설정",
    },
    crumbHome: "홈",
  },
} as const
