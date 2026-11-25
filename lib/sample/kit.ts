// 부품 견본 — 템플릿 전용(잎으로 파생할 때 지운다 · 잔재 검사 잎 모드가 막는다)
// 견본 페이지 목록(/kit)과 견본 데이터. 부품(components/kit · components/site)은 이 파일을 읽지 않는다 — 견본을 지워도 부품은 남는다
// 견본 데이터에는 도메인이 없다: 「항목 · 분류 · 위치 · 신청」 같은 일반 낱말만 쓴다

export type KitSample = {
  slug: string
  title: string
  summary: string
  /** 출처 — backlog 번호 · 역반영 패킷 번호 */
  source: string
}

export const kitSamples: KitSample[] = [
  {
    slug: "nav",
    title: "메뉴",
    summary:
      "넓으면 가로 메뉴, 좁으면 서랍. 지금 있는 곳은 하나만 표시하고, 서랍 안 링크를 누르면 서랍이 닫힌다",
    source: "backlog 10 · B2",
  },
  {
    slug: "type",
    title: "제목 글꼴 슬롯",
    summary:
      "제목은 font-heading — 기본은 본문과 같은 Pretendard. 세리프는 변수로만 두고 프리셋이 고른다",
    source: "backlog 26 · B13",
  },
  {
    slug: "search",
    title: "머리글 검색",
    summary:
      "넓으면 머리글 안의 넓은 칸, 좁으면 돋보기 → 위 서랍. GET 폼이라 자바스크립트 없이도 결과 주소로 간다",
    source: "backlog 11 · B3",
  },
  {
    slug: "placeholder",
    title: "자리표시 그림",
    summary:
      "표지형(이름 글자를 얹은 색 칸 · 폭을 따라 커지는 글자)과 사진형(줄무늬). 색은 토큰 — 프리셋이 덮는다",
    source: "backlog 15 · B9",
  },
  {
    slug: "feedback",
    title: "HeroUI 부품 먼저",
    summary:
      "EmptyState · Toast · Breadcrumbs · Spinner · Meter · Pagination — 한국어 이름으로 덮어 쓰고, 직접 짤 때는 이유를 적는다",
    source: "backlog 20 · B24",
  },
  {
    slug: "card",
    title: "카드",
    summary:
      "제목 링크 하나로 카드 전체를 누른다(after:inset-0) · 행동 칸은 그 위(z-10) · 제목 수준 prop · HeroUI Card",
    source: "backlog 16 · B7 · B15",
  },
  {
    slug: "list",
    title: "목록 — 주소에 남는 상태",
    summary:
      "검색어 · 칩 · 선택 · 라디오 · 체크 · 정렬 · 페이지가 모두 주소에. 적용된 필터 · 링크 페이지 번호 · 필터 서랍(아래 · 오른쪽 · 결과 보기)",
    source: "backlog 17 · B4 · backlog 18 · B5",
  },
  {
    slug: "table",
    title: "표 → 좁으면 줄 목록",
    summary:
      "넓으면 HeroUI Table, 좁으면 줄마다 한 칸(머리 열이 제목 · 「이름 · 값」 · 단추는 칸 아래)",
    source: "backlog 19 · B14",
  },
  {
    slug: "file-field",
    title: "파일 선택 칸",
    summary:
      "점선 칸 + 감춘 진짜 파일 입력(폼과 함께 간다) — 선택 전 · 선택 후 · 오류(형식 · 크기 · 필수를 한국어로)",
    source: "backlog 23 · B10",
  },
  {
    slug: "undo-list",
    title: "삭제 + 실행 취소",
    summary:
      "줄마다 삭제, 목록 위 알림 줄에 실행 취소(다음 삭제까지 남는다) — 원래 자리로 · 포커스가 길을 잃지 않게",
    source: "backlog 24 · B11",
  },
  {
    slug: "save-share",
    title: "저장 · 공유 · 로그인 안내",
    summary:
      "저장 토글(이름은 그대로 · 아이콘과 칸 색) · 주소 복사 공유(알림) · 손님이면 로그인 안내(돌아올 경로)",
    source: "backlog 25 · B12",
  },
  {
    slug: "rail",
    title: "슬라이드",
    summary:
      "스크롤 스냅 + 이전 · 다음 + 점 — 자동 넘김 없음 · 움직임 줄이기면 바로 · 끝에서 단추는 aria-disabled",
    source: "backlog 27 · B37",
  },
]

// ── 견본 데이터 — 항목 24개. 목록 · 카드 · 표 · 넘김 줄 견본이 같이 쓴다 ──

export type SampleStatus = "open" | "soon" | "closed"

export type SampleItem = {
  id: string
  title: string
  summary: string
  /** 분류 id — sampleCategories */
  category: string
  /** 위치 id — samplePlaces */
  place: string
  status: SampleStatus
  /** 날짜(ISO) */
  date: string
  /** 신청 수 / 정원 */
  applied: number
  capacity: number
}

export const sampleCategories = [
  { id: "a", name: "분류 가" },
  { id: "b", name: "분류 나" },
  { id: "c", name: "분류 다" },
]

export const samplePlaces = [
  { id: "seoul", name: "서울" },
  { id: "busan", name: "부산" },
  { id: "daejeon", name: "대전" },
  { id: "online", name: "온라인" },
]

export const sampleStatusLabel: Record<SampleStatus, string> = {
  open: "신청 가능",
  soon: "신청 예정",
  closed: "마감",
}

// 제목 길이를 섞는다 — 한 줄 · 두 줄 · 말줄임 · 숫자와 영문
const TITLES = [
  "짧은 제목",
  "부제가 붙은 제목 · 둘째 마디",
  "제목이 길어 카드에서 두 줄을 넘어갈 때 말줄임을 보는 자리",
  "숫자 2026과 영문 Title이 섞인 제목",
]

const STATUSES: SampleStatus[] = ["open", "open", "soon", "closed"]

export const sampleItems: SampleItem[] = Array.from({ length: 24 }, (_, i) => {
  const day = new Date(Date.UTC(2026, 9, 1 + i * 3))
  return {
    id: `item-${String(i + 1).padStart(2, "0")}`,
    title: `항목 ${i + 1} — ${TITLES[i % TITLES.length]}`,
    summary:
      i % 5 === 2
        ? "항목 설명 자리. 설명이 길면 목록에서는 두 줄까지만 보이고 나머지는 말줄임으로 접힌다. 상세 화면에서 전부 보인다."
        : "항목 설명 자리. 두세 문장이 들어간다.",
    category: sampleCategories[i % 3].id,
    // 위치는 한 칸씩 돌고 상태는 네 개마다 바뀐다 — 위치 × 상태의 모든 짝이 나온다(거르기를 겹쳐도 결과가 빈 경우만 나오지 않게)
    place: samplePlaces[i % 4].id,
    status: STATUSES[Math.floor(i / 4) % 4],
    date: day.toISOString().slice(0, 10),
    applied: (i * 37) % 31,
    capacity: 30,
  }
})

const dateFormat = new Intl.DateTimeFormat("ko-KR", {
  month: "long",
  day: "numeric",
  weekday: "short",
  timeZone: "Asia/Seoul",
})

/** 「10월 12일 (월)」 */
export function formatSampleDate(iso: string) {
  return dateFormat.format(new Date(`${iso}T00:00:00+09:00`))
}

export const placeName = (id: string) =>
  samplePlaces.find((p) => p.id === id)?.name ?? id
export const categoryName = (id: string) =>
  sampleCategories.find((c) => c.id === id)?.name ?? id
