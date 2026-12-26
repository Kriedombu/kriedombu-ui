// 39 DataTable의 열 · 정렬 — 서버 · 클라이언트 둘 다 import한다
import type { ReactNode } from "react"

export type SortDirection = "ascending" | "descending"
export type TableSort = { column: string; direction: SortDirection }

export type Column<T> = {
  id: string
  /** 헤더 글. 빈 글이면 srLabel을 숨은 글로 */
  label: string
  srLabel?: string
  /** 셀 내용 — 서버에서 호출한다 */
  cell: (row: T) => ReactNode
  isSortable?: boolean
  /** 수 · 금액 — 오른쪽 + 고른 너비 숫자 + 줄바꿈 없음 */
  isNumeric?: boolean
  /** 행 헤더(하나 — 없으면 첫 열) */
  isRowHeader?: boolean
  /** 짧은 값(번호 · 날짜 · 수단) — 줄바꿈 없음 */
  isNowrap?: boolean
  /** 그 열에 나올 수 있는 배지 전부 — 열 너비가 바뀌지 않게(0.1) */
  fit?: ReactNode[]
  /** 부모 640 아래에서 오른쪽 끝에 붙음 */
  pin?: "end"
  /** 리스트에서 뺌 */
  hideInList?: boolean
  /** 리스트에서 이름 없이 아래 한 줄 */
  bareInList?: boolean
  /** 열 너비(CSS 길이) */
  width?: string
  /** 표의 부모 너비가 이 값 아래면 표에서 뺌 — 덜 중요한 열(AntD Table column responsive · PatternFly 단계). 없으면 늘 보임.
   *  480은 목록 · 상세 템플릿 목록 칸처럼 좁은 칸용(쓰는 앱 요청).
   *  행 머리 열 · 고정 열(pin)은 숨기지 않는다. 숨긴 값은 상세에도 있어야 한다. 리스트(narrow list)에는 그대로 */
  hideBelow?: 480 | 640 | 800 | 1024
}

/** 클라이언트로 전달하는 열 — 함수가 없다 */
export type ViewColumn = Omit<Column<unknown>, "cell">

export type ViewRow = {
  id: string
  /** 체크 이름의 출처(05 30-5) */
  name?: string
  cells: ReactNode[]
  menu?: ReactNode
  item?: ReactNode
}

/** 정렬 헤더를 누르면 갈 방향 — react-aria와 같다(같은 열이면 뒤집고, 새 열이면 오름) */
export const nextSort = (
  sort: TableSort | undefined,
  column: string
): TableSort => ({
  column,
  direction:
    sort?.column === column && sort.direction === "ascending"
      ? "descending"
      : "ascending",
})
