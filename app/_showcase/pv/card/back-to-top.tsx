"use client"
import { BackToTop, ListRow, Stack } from "kriedombu-ui"

// 실제 BackToTop — 한 화면 넘게 내렸을 때만 오른쪽 아래에 고정으로 나타난다.
// 찍기 도구가 export const scroll = "end"를 보고 문서 끝까지 내린 뒤 찍는다(목록 끝 + 떠 있는 버튼).
export const frame = "card"
export const scroll = "end"

const notes = [
  "주간 회의록",
  "디자인 검토 메모",
  "분기 계획 초안",
  "릴리스 노트",
  "고객 인터뷰 정리",
  "온보딩 안내",
  "장애 회고",
  "채용 계획",
  "예산 검토",
  "팀 규칙",
]

export default function Preview() {
  return (
    <Stack gap="item">
      {notes.map((t, i) => (
        <ListRow key={t} title={t} meta={`12월 ${12 - i}일`} />
      ))}
      <BackToTop />
    </Stack>
  )
}
