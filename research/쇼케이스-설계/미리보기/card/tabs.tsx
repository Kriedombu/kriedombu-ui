"use client"
import { DetailList, Tabs } from "kriedombu-ui"

export default function Preview() {
  return (
    <Tabs
      label="프로젝트 정보"
      defaultSelectedKey="overview"
      items={[
        {
          id: "overview",
          label: "개요",
          content: (
            <DetailList
              items={[
                { label: "상태", value: "진행 중" },
                { label: "마감", value: "12월 20일" },
                { label: "담당", value: "기획팀" },
              ]}
            />
          ),
        },
        { id: "members", label: "멤버 4", content: "멤버 4명이 함께합니다." },
        { id: "activity", label: "활동", content: "최근 활동이 없습니다." },
      ]}
    />
  )
}
