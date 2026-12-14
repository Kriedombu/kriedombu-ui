"use client"
import { SectionHead, Stack, StatusTabs } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <SectionHead title="문서" level={2} />
      <StatusTabs
        label="문서 상태"
        items={[
          { label: "전체", href: "/documents", isCurrent: true, count: 42 },
          { label: "작성 중", href: "/documents?st=draft", count: 9 },
          { label: "검토 대기", href: "/documents?st=review", count: 5 },
          { label: "승인", href: "/documents?st=done", count: 26 },
          { label: "반려", href: "/documents?st=back", count: 2 },
        ]}
      />
    </Stack>
  )
}
