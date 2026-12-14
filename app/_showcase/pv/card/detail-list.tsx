"use client"
import { DetailList } from "kriedombu-ui"

export default function Preview() {
  return (
    <DetailList
      items={[
        { label: "프로젝트", value: "디자인 시스템 개편" },
        { label: "담당 팀", value: "플랫폼팀" },
        { label: "시작일", value: "2026.10.06" },
        { label: "검토자", value: null },
      ]}
    />
  )
}
