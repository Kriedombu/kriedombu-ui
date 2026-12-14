"use client"
import { Banner } from "kriedombu-ui"

export default function Preview() {
  return (
    <Banner
      eyebrow="새 기능"
      title="보고서 자동 요약 시작"
      description="1월 5일부터 적용합니다."
      actions={[
        { label: "자세히 보기", href: "#summary" },
        { label: "설정 열기", href: "#settings" },
      ]}
    />
  )
}
