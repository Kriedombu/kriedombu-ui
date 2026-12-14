"use client"
import { List, ListRow, Tag } from "kriedombu-ui"

export default function Preview() {
  return (
    <List label="최근 문서" variant="card">
      <ListRow
        href="#doc-1"
        title="3분기 운영 보고서"
        meta="12.12"
        isUnread
        badge={<Tag>새 글</Tag>}
      />
      <ListRow href="#doc-2" title="디자인 검토 회의록" meta="12.10" />
      <ListRow href="#doc-3" title="팀 업무 분장표" meta="12.08" />
    </List>
  )
}
