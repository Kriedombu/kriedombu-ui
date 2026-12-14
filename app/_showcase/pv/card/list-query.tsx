"use client"
import { List, ListRow, SearchField, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <SearchField
        label="문서 검색"
        value="회의록"
        resultText="2건 찾았습니다"
      />
      <List label="검색 결과">
        <ListRow title="주간 회의록" href="/docs/41" meta="12월 12일" />
        <ListRow title="분기 계획 회의록" href="/docs/38" meta="12월 3일" />
      </List>
    </Stack>
  )
}
