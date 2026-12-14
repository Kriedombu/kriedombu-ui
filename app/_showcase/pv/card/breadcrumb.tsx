"use client"
import { Breadcrumb, SectionHead, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <Breadcrumb
        items={[
          { label: "홈", href: "/" },
          { label: "문서", href: "/docs" },
          { label: "디자인 가이드", href: "/docs/guide" },
          { label: "색상" },
        ]}
      />
      <SectionHead
        title="색상"
        description="화면의 모든 색은 토큰에서 고릅니다."
      />
    </Stack>
  )
}
